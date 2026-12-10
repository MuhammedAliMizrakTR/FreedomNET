# FreedomNET

Kişisel ağ laboratuvarı ve ters vekil örneği. Bu depo iki katmanlı bir kurulum içerir: Render üzerinde S-UI ve Nginx, Cloudflare Workers üzerinde NovaTech Store arayüzü, WebSocket aktarımı ve zamanlanmış sağlık kontrolü.

> **Güvenlik ve kullanım notu:** Bu depo bir altyapı/öğrenme örneğidir. Yalnızca yönetme yetkiniz olan sistemlerde ve hizmet sağlayıcıların kullanım koşullarına uygun biçimde kullanın. S-UI panel parolasını güçlü ve benzersiz belirleyin. Trojan parolasını rastgele üretip S-UI inbound ve Cloudflare `TROJAN_PASSWORD` secret'ında aynı tutun. `/sub` aboneliği parolayı içeren bağlantıyı verir; abonelik URL'sini parola gibi gizli tutun. ZIP parolası `supers26u` gizli bilgi sayılmaz; ZipCrypto eski ve zayıf şifrelemedir.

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

Render dışarıya yalnızca Render'ın verdiği `$PORT` değerinde HTTP servisi açar. Nginx `/`, `/health`, `/status` ve `/api/ping` için hafif JSON sağlık yanıtları verir; yönetim panelini ve WS inbound trafiğini aynı dış port üzerinden ilgili yerel servislere yönlendirir. Render'ın yük dengeleyicisi dış TLS'i sonlandırır. Cloudflare Worker normal HTTP isteklerinde mağaza sayfasını, `/sub` isteğinde Base64 kodlu V2Ray/Trojan aboneliğini, yalnızca `/ws` üzerindeki WebSocket Upgrade isteklerinde Render'a aktarım yapar.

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
2. Güçlü, rastgele Trojan parolasını kendi makinenizde üretin ve güvenli bir parola yöneticisine kaydedin:

   ```sh
   openssl rand -hex 24
   ```

   Bu 48 karakterlik değeri S-UI inbound'a ve sonraki adımda Cloudflare `TROJAN_PASSWORD` secret'ına **aynı şekilde** gireceksiniz. `supers26u` yalnızca ZIP dosyasını açma parolasıdır; Trojan parolası değildir.
3. S-UI'de bir **Trojan** inbound oluşturun. Dinleme portu `8443`, ağ/transport protokolü `ws`, WebSocket yolu `/ws` olsun ve parola alanına ürettiğiniz rastgele değeri girin. Inbound'ın Render konteyneri içinde `127.0.0.1:8443` üzerinde erişilebilir olduğundan emin olun.
4. Inbound TLS ayarını **none / kapalı** yapın. TLS, istemci ile Cloudflare kenarı ve Cloudflare-Render HTTPS bağlantısı üzerinde sonlandırılır. S-UI inbound üzerinde dahili TLS açmayın.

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
3. Render backend'i hazır olduktan sonra iki Worker secret'ını Wrangler ile ekleyin:

   ```sh
   npx wrangler secret put RENDER_BACKEND_URL
   npx wrangler secret put TROJAN_PASSWORD
   ```

   İlk komut sorunca yalnızca Render origin'ini, örneğin `https://freedomnet-node.onrender.com` girin; `/ws` eklemeyin. İkinci komut sorunca Adım 2'de rastgele ürettiğiniz ve S-UI Trojan inbound'a girdiğiniz **aynı** parolayı yapıştırın. Secret'lar `wrangler.toml` veya Git içine yazılmaz. Secret ekledikten sonra `npx wrangler deploy` çalıştırıp Worker sürümünü güncel tutun.
4. Worker URL'sini tarayıcıda açıp mağazayı kontrol edin. Her 8 dakikada Worker Cron'u 0–30 saniye jitter uygular, dört sağlık yolundan birini ve 16 User-Agent'tan birini seçip Render'a istek yollar. Cron soğuk başlangıç gecikmesini veya servisin sürekli açık kalmasını garanti etmez.

`GET https://<worker-adresi>.workers.dev/sub` adresi, S-UI'de tanımladığınız rastgele parolayı ve Worker'ın gerçek `workers.dev` host'unu içeren **Base64 kodlu standart Trojan/V2Ray URI aboneliği** döndürür. Abonelik uygulamasına bu URL'yi ekleyin. `/sub` herkese açık bir endpoint'tir; adresi/parolayı güvenli tutun. Trojan parolasını değiştirirseniz S-UI inbound ile `TROJAN_PASSWORD` secret'ını birlikte güncelleyin.

### Worker yerel doğrulama

Aynı `cloudflare-worker` klasöründe `npx wrangler dev` ile yerel önizleme, `npx wrangler deploy` ile dağıtım yapabilirsiniz. Worker'ın normal HTTP yanıtı mağazadır; yalnızca `/ws` yolunda WebSocket Upgrade isteği Render'a iletilir. `workers.dev` adresi özel alan adı olmadan HTTPS ve TLS host olarak kullanılır.

## Adım 4 — Aboneliği içe aktarma (MikuBox / v2rayNG / v2rayN)

1. Worker `workers.dev` adresinden NovaTech Store'u açın ve üçüncü ürün olan **Samsung Galaxy S26 Ultra** kartına veya **Hemen Al / İndir** düğmesine basın. Tarayıcı sunucuya indirme isteği atmadan `S26_Ultra_Ozel_Paket.zip` dosyasını üretir.
2. ZIP'i **`supers26u`** parolasıyla açın. İçinde `subscription.txt` (tek satırlık abonelik URL'si) ve açıklama içeren `config.txt` bulunur. Bu ZIP parolası, Trojan bağlantı parolasından farklıdır.
3. MikuBox, v2rayNG veya Windows'ta v2rayN içinde **Subscription / Abonelik ekle** ekranını açıp `subscription.txt` içindeki `https://<worker-adresi>.workers.dev/sub` URL'sini ekleyin ve güncelleyin. Uygulama Base64 kodlu V2Ray/Trojan aboneliklerini desteklemelidir; güncelleme sonrası FreedomNET/Trojan profili listelenir.
4. İstemciye ZIP dosyasını değil, abonelik URL'sini ekleyin. URL üzerinden yapılan yenilemeler aynı URI'yi sunar; host/SNI Worker'ın `workers.dev` adresi, WS yolu `/ws` olur. Clash kullanıyorsanız istemcinin V2Ray URI abonelik formatını desteklediğini kontrol edin; desteklemiyorsa abonelik çıktısını Clash YAML formatına çeviren ayrı bir dönüştürücü gerekir.
5. Samsung kartı yalnızca ZIP içindeki abonelik adresini sağlar; mağaza ödeme sistemi veya gerçek ürün lisanslaması içermez.

## Servisleri kaldırma

### Cloudflare

1. **Workers & Pages → freedomnet-store → Triggers** altında Cron Trigger'ı kaldırın (Worker'ı silince de kaybolur, ancak önce elle kapatmak cron çağrılarını durdurur).
2. **Settings → Domains & Routes** içinde Worker'a bağlı route veya Custom Domain varsa kaldırın. Bu kurulumun `workers.dev` host'u özel DNS zone değildir ve Worker silinince erişilemez olur.
3. **Settings → Variables and Secrets** bölümünden `RENDER_BACKEND_URL` ve `TROJAN_PASSWORD` secret'larını kaldırın.
4. **Settings → General → Delete Worker** seçeneğiyle Worker'ı silin. Bu işlem Cloudflare hesabınızı kapatmaz.

### Render

1. Render Dashboard'da `freedomnet-node` servisini açın.
2. **Settings → Delete Web Service** seçeneğini kullanıp onaylayın. Docker Hub imajı ve GitHub hesabı/deposu (varsa) bu işlemle silinmez.

Bu yapılandırmada S-UI veritabanı kalıcı diske bağlanmadığı için Render servisini silmek panel verilerini ve inbound ayarlarını kaybettirir. Ayrıca Docker Hub'daki imajı ayrıca silmeniz gerekir; kullanılmıyorsa bunu Docker Hub'da yapın. Cloudflare veya Render hesabını tamamen kapatma işlemi servis silmekten ayrıdır.

## Uygulama Ayrıntıları ve Sınırlamalar

- `render-backend/Dockerfile`, Alpine tabanlı `alireza0/s-ui` imajını kullanır ve yalnızca Nginx ile `envsubst` paketlerini ekler. S-UI paneli `127.0.0.1:2095` portunda kalır; Render'a doğrudan açılmaz.
- `render-backend/entrypoint.sh`, `PORT` ve `PANEL_PATH` değerlerini Nginx şablonuna işler, S-UI panel ayarlarını CLI ile uygular ve Nginx ile S-UI süreçlerinden biri durursa konteyneri sonlandırır.
- `cloudflare-worker/worker.js`, bağımlılıksız ve gömülü HTML/CSS/JS kullanır. `/sub`, Worker host'u ve `TROJAN_PASSWORD` secret'ıyla Base64 V2Ray/Trojan aboneliği üretir. ZIP, `config.txt` ve `subscription.txt` dosyalarını tarayıcıda saf JavaScript CRC32/PKWARE ZipCrypto ile oluşturur. ZipCrypto güncel güvenli arşiv şifrelemesi değildir; önemli sırları bu arşive koymayın.
- Worker WebSocket yönlendirmesi ham TCP soket API'si kullanmaz; gelen WebSocket Upgrade isteğini standart `fetch()` ile `RENDER_BACKEND_URL`'deki `/ws` yoluna iletir. Cloudflare ve Render yapılandırmanızın WebSocket Upgrade trafiğine izin verdiğini doğrulayın.
- Kullanıcı-agent sağlık kontrolü yalnızca uyumluluk/HTTP trafiği simülasyonudur; tarayıcı taklidi yapmanın sağlık kontrolü için zorunlu olmadığını ve Render/Cloudflare uyandırma garantisi vermediğini unutmayın.
