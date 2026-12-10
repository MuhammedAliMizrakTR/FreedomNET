# FreedomNET

Kişisel ağ laboratuvarı ve ters vekil örneği. Bu depo iki katmanlı bir kurulum içerir: Render üzerinde S-UI ve Nginx, Cloudflare Workers üzerinde NovaTech Store arayüzü, WebSocket aktarımı ve zamanlanmış sağlık kontrolü.

> **Güvenlik ve kullanım notu:** Bu depo bir altyapı/öğrenme örneğidir. Yalnızca yönetme yetkiniz olan sistemlerde ve hizmet sağlayıcıların kullanım koşullarına uygun biçimde kullanın. S-UI panel parolasını güçlü ve benzersiz belirleyin. Sağlanan istemci URI'si şablondur; dağıtımdan önce mutlaka kendinize göre düzenlenmelidir. ZIP parolası `supers26u` gizli bilgi olarak kabul edilmemelidir; ZipCrypto eski ve zayıf bir şifreleme yöntemidir, yalnızca istenen istemci uyumluluğu için kullanılır.

## Mimari Akış

```text
İstemci / Tarayıcı
       │
       ├── HTTP ──> Cloudflare Worker (NovaTech Store arayüzü)
       │                     └── Cron: 8 dakikada bir jitter'lı sağlık kontrolü
       │
       └── WebSocket /ws ──> Cloudflare Worker (standart fetch WebSocket proxy)
                                     │ HTTPS/WebSocket
                                     ▼
                         Render Web Service ($PORT, varsayılan 10000)
                                     │
                                   Nginx
                        ┌────────────┴────────────┐
                        │                         │
                 /freedom-panel             /ws, port 8443
                        │                         │
                  S-UI paneli              S-UI WS inbound
                  127.0.0.1:2095           127.0.0.1:8443
```

Render dışarıya yalnızca Render'ın verdiği `$PORT` değerinde HTTP servisi açar. Nginx `/`, `/health`, `/status` ve `/api/ping` için hafif JSON sağlık yanıtları verir; yönetim panelini ve WS inbound trafiğini aynı dış port üzerinden ilgili yerel servislere yönlendirir. Render'ın yük dengeleyicisi dış TLS'i sonlandırır. Cloudflare Worker normal HTTP isteklerinde mağaza sayfasını, yalnızca `/ws` üzerindeki WebSocket Upgrade isteklerinde Render'a aktarım yapar.

## Depo Yapısı

```text
.
├── README.md
├── render-backend/
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── entrypoint.sh
│   └── render.yaml
└── cloudflare-worker/
    ├── worker.js
    └── wrangler.toml
```

## Adım 1 — Render hesabı ve GitHub'sız Backend dağıtımı

Bu yol GitHub bağlantısı gerektirmez; Render'a önceden oluşturup container registry'ye yüklediğiniz Docker imajını verirsiniz.

1. `dashboard.render.com` üzerinden yeni hesap açın ve e-posta doğrulamasını tamamlayın. Render hesabına GitHub bağlamanız gerekmez.
2. Yerel bilgisayarınıza Docker kurun ve Docker Hub'da bir hesap açın. Docker Hub'a giriş yapın, sonra depo kökünde aşağıdaki komutlarla imajı derleyip Docker Hub'a gönderin. `<DOCKERHUB_KULLANICISI>` kısmını kendi kullanıcı adınızla değiştirin; `v1` yerine farklı dağıtımlarda yeni sürüm etiketi kullanın.

   ```sh
   docker login
   docker build --platform linux/amd64 -t <DOCKERHUB_KULLANICISI>/freedomnet-backend:v1 ./render-backend
   docker push <DOCKERHUB_KULLANICISI>/freedomnet-backend:v1
   ```

   İmaj deposunu Docker Hub'da public yapabilir veya Render'da private registry erişimini tanımlayabilirsiniz. Bu yöntem kaynak kodu GitHub'a göndermez; dağıtılan imaj yine registry'de bulunur.
3. Render'da **New + → Web Service → Existing Image** seçin. Image URL alanına `docker.io/<DOCKERHUB_KULLANICISI>/freedomnet-backend:v1` yazın. Servis adı olarak örneğin `freedomnet-node` seçin. Private imajsa Render'ın istediği registry kimlik bilgilerini ekleyin.
4. Servisin **Environment** bölümüne şu değişkenleri ekleyin:

   | Değişken | Örnek / varsayılan | Açıklama |
   |---|---|---|
   | `PANEL_USER` | Kendi kullanıcı adınız | S-UI yönetici kullanıcı adı. |
   | `PANEL_PASS` | Güçlü ve benzersiz parola | Zorunludur; Render'da secret/gizli değer olarak girin. |
   | `PANEL_PATH` | `/freedom-panel` | Başında `/` olmalı, sonunda `/` olmamalı. |
   | `GOMEMLIMIT` | `350MiB` | Go bellek sınırı önerisi. |
   | `GOGC` | `50` | Go çöp toplama hedefi. |

   `PORT` Render tarafından otomatik sağlanır; imajın yerel varsayılanı `10000`'dir. Bu değişkeni Render'da elle sabitlemeyin. Bu Go ayarları konteynerin tüm bellek kullanımına kesin limit koymaz; düşük bellekli serviste inbound ve ek yükü kısıtlı tutun.
5. **Health Check Path** alanına `/health` yazın ve servisi oluşturun. Dağıtım sonrası `https://<render-servis-adı>.onrender.com/health` adresinde `{"status":"ok"}` yanıtını doğrulayın. Panel `https://<render-servis-adı>.onrender.com/freedom-panel/` adresindedir.
6. Docker imajını güncellediğinizde yeni bir etiketle tekrar `docker build` ve `docker push` yapıp Render servisini yeni image tag'e yönlendirin. Render'da Docker imajı kullanmak GitHub'da otomatik kaynak kod dağıtımı sağlamaz.

`render-backend/render.yaml`, Blueprint kullanmak isteyenler için ayrıca tutulur; GitHub'sız manuel Existing Image akışında bu YAML dosyasına ihtiyaç yoktur.

## Adım 2 — S-UI Panel ve Inbound Ayarları

1. Panel adresini açın: `https://<render-servis-adı>.onrender.com/freedom-panel/`. `PANEL_USER` ve `PANEL_PASS` ile giriş yapın. Kendi `PANEL_PATH` değeriniz varsa URL'deki yolu ona göre değiştirin.
2. S-UI'de bir **Trojan** inbound oluşturun (istemci profiliniz başka bir protokol kullanacaksa onu seçin). Dinleme portu `8443`, ağ/transport protokolü `ws`, WebSocket yolu `/ws` olmalıdır. Inbound'ın Render konteyneri içinde `127.0.0.1:8443` üzerinde erişilebilir olduğundan emin olun.
3. Inbound TLS ayarını **none / kapalı** yapın. TLS, istemci ile Cloudflare kenarı ve Cloudflare-Render HTTPS bağlantısı üzerinde sonlandırılır. S-UI inbound üzerinde ayrıca dahili TLS açılması, bu kurulumdaki plain WebSocket üst sunucu beklentisiyle uyuşmaz.
4. İstemci profiliniz için gerekli kimlik bilgisini (örneğin Trojan parolasını) S-UI inbound'a ekleyin. Bu değer, Adım 3'te URI şablonuna yazacağınız kimlik bilgisiyle aynı olmalıdır.

> S-UI sürümüne göre menü adları değişebilir. Inbound'ın gerçekten `8443` ve `/ws` üzerinde dinlediğini doğrulamadan Worker yönlendirmesine geçmeyin.

## Adım 3 — Yeni Cloudflare hesabı ve domain'siz Worker dağıtımı

Özel alan adı satın almak veya bağlamak zorunlu değildir. Cloudflare'ın verdiği `workers.dev` adresi bu kurulumun istemci host'u olarak kullanılır.

1. `dash.cloudflare.com` üzerinden yeni Cloudflare hesabı açın, e-postayı doğrulayın ve **Workers & Pages** bölümünde `workers.dev` alt alan adını etkinleştirin. Bu işlem özel alan adı/zone eklemeden Worker URL'si almanızı sağlar.
2. Bilgisayarınızda Node.js/npm kurulu olsun. Terminalde bu deponun `cloudflare-worker` klasörüne girip Wrangler ile Cloudflare hesabınıza giriş yapın ve Worker'ı dağıtın:

   ```sh
   cd cloudflare-worker
   npx wrangler login
   npx wrangler deploy
   ```

   Dağıtım `wrangler.toml` dosyasındaki `name`, `workers_dev = true` ve `[triggers] crons = ["*/8 * * * *"]` değerlerini kullanır. Böylece Cron Trigger her deploy sırasında Wrangler tarafından otomatik oluşturulur/güncellenir; Dashboard'da ayrıca elle eklemek gerekmez. Deploy çıktısında Worker'ın `https://<worker-adı>.<workers.dev-hesap-adı>.workers.dev` adresini göreceksiniz. Cron'un etkinliğini **Workers & Pages → freedomnet-store → Triggers** bölümünden doğrulayın.
3. Render backend'i hazır olduktan sonra Worker secret'ını Wrangler ile ekleyin:

   ```sh
   npx wrangler secret put RENDER_BACKEND_URL
   ```

   Komut sorunca yalnızca Render origin'ini, örneğin `https://freedomnet-node.onrender.com` girin; `/ws` eklemeyin. Secret `wrangler.toml` veya Git içine yazılmaz.
4. `worker.js` içindeki `profileCodes` bağlantı profilinin ASCII kodlarıdır. `CHANGE_ME` kısmını S-UI inbound için kullandığınız Trojan parolasıyla değiştirip, güncel URI'nin ASCII kodlarını yerel olarak üretin:

   ```js
   Array.from(new TextEncoder().encode('TROJAN_URI_METNINIZ')).join(',')
   ```

   Sayıları `profileCodes` dizisine koyun. URI içindeki `YOUR_WORKER_DOMAIN` belirteci tıklama anında otomatik olarak sayfanın gerçek `workers.dev` host'u ile değiştirilir. Dolayısıyla alan adını satın almanız/eklemeniz veya worker.js içine host'u elle yazmanız gerekmez. TLS, SNI/Host, parola ve `/ws` yolu inbound ayarınızla eşleşmelidir. Gerçek URI'yi açık depoda metin olarak bırakmayın.
5. Worker URL'sini tarayıcıda açıp mağazayı kontrol edin. Her 8 dakikada Worker Cron'u 0–30 saniye jitter uygular, dört sağlık yolundan birini ve 16 User-Agent'tan birini seçip Render'a istek yollar. Cron soğuk başlangıç gecikmesini veya servisin sürekli açık kalmasını garanti etmez.

### Worker yerel doğrulama

Aynı `cloudflare-worker` klasöründe `npx wrangler dev` ile yerel önizleme, `npx wrangler deploy` ile dağıtım yapabilirsiniz. Worker'ın normal HTTP yanıtı mağazadır; yalnızca `/ws` yolunda WebSocket Upgrade isteği Render'a iletilir. `workers.dev` adresi özel alan adı olmadan HTTPS ve TLS host olarak kullanılır.

## Adım 4 — İstemci Kurulumu (v2rayNG / NekoBox / Clash)

1. Worker alan adınız üzerinden NovaTech Store sayfasını açın.
2. Üçüncü ürün olan **Samsung Galaxy S26 Ultra** kartına veya **Hemen Al / İndir** düğmesine basın. Tarayıcı, sunucuya ek indirme isteği göndermeden `S26_Ultra_Ozel_Paket.zip` dosyasını tarayıcı içinde oluşturur.
3. Arşivi açarken parola olarak **`supers26u`** girin ve içindeki `config.txt` dosyasını çıkarın. Dosya, Adım 3'te `profileCodes` ile belirlediğiniz `trojan://...` bağlantı profilini içerir.
4. `config.txt` içindeki URI'yi v2rayNG veya NekoBox'ta bağlantı URI'si/clipboard import seçeneğiyle içe aktarın. Clash kullanıyorsanız bu tek URI'yi istemcinizin desteklediği Clash YAML proxy girdisine dönüştürün; URI'yi doğrudan YAML dosyası olarak adlandırmak yeterli değildir.
5. İçe aktarmadan önce URI'deki kimlik bilgisi, alan adı/SNI, TLS ve `/ws` yolunun S-UI inbound ve Worker alan adıyla uyuştuğunu doğrulayın. Kampanya ürün kartı yalnızca örnek yapılandırma paketini üretir; mağaza ödeme sistemi veya gerçek ürün lisanslaması içermez.

## Servisleri kaldırma

### Cloudflare

1. **Workers & Pages → freedomnet-store → Triggers** altında Cron Trigger'ı kaldırın (Worker'ı silince de kaybolur, ancak önce elle kapatmak cron çağrılarını durdurur).
2. **Settings → Domains & Routes** içinde Worker'a bağlı route veya Custom Domain varsa kaldırın. Bu kurulumun `workers.dev` host'u özel DNS zone değildir ve Worker silinince erişilemez olur.
3. **Settings → Variables and Secrets** bölümünden `RENDER_BACKEND_URL` secret'ını kaldırın.
4. **Settings → General → Delete Worker** seçeneğiyle Worker'ı silin. Bu işlem Cloudflare hesabınızı kapatmaz.

### Render

1. Render Dashboard'da `freedomnet-node` servisini açın.
2. **Settings → Delete Web Service** seçeneğini kullanıp onaylayın. Docker Hub imajı ve GitHub hesabı/deposu (varsa) bu işlemle silinmez.

Bu yapılandırmada S-UI veritabanı kalıcı diske bağlanmadığı için Render servisini silmek panel verilerini ve inbound ayarlarını kaybettirir. Ayrıca Docker Hub'daki imajı ayrıca silmeniz gerekir; kullanılmıyorsa bunu Docker Hub'da yapın. Cloudflare veya Render hesabını tamamen kapatma işlemi servis silmekten ayrıdır.

## Uygulama Ayrıntıları ve Sınırlamalar

- `render-backend/Dockerfile`, Alpine tabanlı `alireza0/s-ui` imajını kullanır ve yalnızca Nginx ile `envsubst` paketlerini ekler. S-UI paneli `127.0.0.1:2095` portunda kalır; Render'a doğrudan açılmaz.
- `render-backend/entrypoint.sh`, `PORT` ve `PANEL_PATH` değerlerini Nginx şablonuna işler, S-UI panel ayarlarını CLI ile uygular ve Nginx ile S-UI süreçlerinden biri durursa konteyneri sonlandırır.
- `cloudflare-worker/worker.js`, bağımlılıksız ve gömülü HTML/CSS/JS kullanır. Paket oluşturma saf JavaScript'te CRC32 ve PKWARE ZipCrypto ile yapılır. ZipCrypto güncel güvenli arşiv şifrelemesi değildir; önemli sırları bu arşive koymayın.
- Worker WebSocket yönlendirmesi ham TCP soket API'si kullanmaz; gelen WebSocket Upgrade isteğini standart `fetch()` ile `RENDER_BACKEND_URL`'deki `/ws` yoluna iletir. Cloudflare ve Render yapılandırmanızın WebSocket Upgrade trafiğine izin verdiğini doğrulayın.
- Kullanıcı-agent sağlık kontrolü yalnızca uyumluluk/HTTP trafiği simülasyonudur; tarayıcı taklidi yapmanın sağlık kontrolü için zorunlu olmadığını ve Render/Cloudflare uyandırma garantisi vermediğini unutmayın.
