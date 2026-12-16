# FreedomNET

Kişisel ağ laboratuvarı ve ters vekil örneği. Bu depo iki katmanlı bir kurulum içerir: Render üzerinde S-UI ve Nginx, Cloudflare Workers üzerinde NovaTech Store arayüzü, WebSocket aktarımı ve zamanlanmış sağlık kontrolü.

> **Güvenlik ve kullanım notu:** Bu depo bir altyapı/öğrenme örneğidir. Yalnızca yönetme yetkiniz olan sistemlerde ve hizmet sağlayıcıların kullanım koşullarına uygun biçimde kullanın. S-UI panel parolasını güçlü ve benzersiz belirleyin. Trojan parolası Worker'da ilk abonelik isteğinde güvenli rastgele üretilip Cloudflare KV'de kalıcı tutulur. `/sub` abonelik bağlantısını, `/sub/password` parolanın kendisini verir; bunlar herkese açık olduğundan bu kurulum özel kullanıcı erişimi sağlamaz. ZIP parolası `supers26u` gizli bilgi sayılmaz; ZipCrypto eski ve zayıf şifrelemedir.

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
2. S-UI'de bir **Trojan** inbound oluşturun. Dinleme portu `8443`, ağ/transport protokolü `ws`, WebSocket yolu `/ws` olsun. Parola alanına geçici bir değer girin; Worker'ın güçlü rastgele parolasını Adım 3'te ürettikten sonra bu inbound'a geri dönüp değiştireceksiniz. Inbound'ın Render konteyneri içinde `127.0.0.1:8443` üzerinde erişilebilir olduğundan emin olun.
3. Inbound TLS ayarını **none / kapalı** yapın. TLS, istemci ile Cloudflare kenarı ve Cloudflare-Render HTTPS bağlantısı üzerinde sonlandırılır. S-UI inbound üzerinde dahili TLS açmayın. ZIP açma parolası `supers26u` Trojan parolası değildir.

> S-UI sürümüne göre menü adları değişebilir. Inbound'ın gerçekten `8443` ve `/ws` üzerinde dinlediğini doğrulamadan Worker yönlendirmesine geçmeyin.

## Adım 3 — Cloudflare Worker ve rastgele parola (telefonla Dashboard)

Özel alan adı zorunlu değildir; Cloudflare'ın verdiği `workers.dev` adresi kullanılır.

1. Cloudflare Dashboard'da **Workers & Pages → KV** (bazı ekranlarda **Storage & databases → Workers KV**) bölümünde bir KV namespace oluşturun; örneğin `freedomnet-secrets` adını verin.
2. Worker'ı açıp **Settings → Bindings → Add binding → KV namespace** seçin. **Variable name / Binding name** alanına tam olarak `TROJAN_STORE` yazın ve az önce oluşturduğunuz namespace'i seçip kaydedin.
3. Worker'da **Edit code / Quick edit** ekranını açın. `cloudflare-worker/worker.js` içeriğini yükleyip **Deploy** edin. Kod `crypto.getRandomValues()` ile 32 rastgele bayt (64 hex karakter) üretir ve ilk `/sub` isteğinde KV'ye kaydeder; sonraki abonelik istekleri aynı parolayı kullanır. KV binding yoksa `/sub` 503 döndürür.
4. Worker sayfanızın **Triggers → Cron Triggers** bölümüne girip `*/8 * * * *` Cron Trigger'ını bir kez ekleyin. `scheduled()` işleyicisi JavaScript'te bulunur, fakat Cron zamanlaması Cloudflare Dashboard/dağıtım ayarıdır; Dashboard'a yalnızca JS yapıştırmak zamanlamayı kendiliğinden kaydetmez. Wrangler ile dağıtımda ise `wrangler.toml` içindeki cron tanımı otomatik uygulanır.
5. Worker URL'sini açın ve `https://<worker-adresi>.workers.dev/sub/password` adresine **bir kez** gidin. Görünen 64 hex karakter Worker'ın ürettiği kalıcı paroladır. Kopyalayıp Adım 2'deki S-UI Trojan inbound parolasının üzerine yazın. `/sub` Base64 aboneliği döndürür. `/sub`, `/sub/password` ve `/sub/raw` herkese açık olduğundan bağlantı bilgilerini başkalarıyla paylaşmak onlara da erişim verir.
6. Render hazır olunca Worker'ın **Settings → Variables and Secrets** bölümüne `RENDER_BACKEND_URL` adında **Secret** ekleyin; değer yalnızca `https://<render-servis-adı>.onrender.com` olsun, `/ws` eklemeyin. Bunu şimdi eklemek zorunda değilsiniz. Render URL'si gelene kadar mağaza açılır, ancak WS bağlantısı çalışmaz ve Cron sağlık isteği atlayabilir.
7. Cron her 8 dakikada çalışır; kod 0–30 saniye jitter uygular, dört sağlık yolundan birini ve 16 User-Agent'tan birini seçer. Cron Render'ın sürekli açık kalmasını garanti etmez.

### Wrangler ile dağıtım (isteğe bağlı)

Wrangler kullanacaksanız önce `npx wrangler kv namespace create freedomnet-secrets` komutuyla namespace oluşturun ve komutun döndürdüğü ID'yi `cloudflare-worker/wrangler.toml` içine şu binding olarak ekleyin:

```toml
[[kv_namespaces]]
binding = "TROJAN_STORE"
id = "BURAYA_NAMESPACE_ID"
```

Ardından `npx wrangler deploy` Cron'u `wrangler.toml` içinden otomatik kaydeder. Sadece telefondan Dashboard editörüyle ilerliyorsanız TOML kullanılmaz: KV binding'i Dashboard'da ekleyin ve Cron'u Triggers sayfasından bir kez elle kaydedin. Worker'ın normal HTTP yanıtı mağazadır; `/ws` Upgrade Render'a proxy edilir. `workers.dev` özel domain olmadan HTTPS/TLS host sağlar.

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
3. **Settings → Variables and Secrets** bölümünden `RENDER_BACKEND_URL` secret'ını kaldırın.
4. Worker binding'inden `TROJAN_STORE` KV namespace bağını kaldırın. Namespace'i başka yerde kullanmıyorsanız KV bölümünden ayrıca silebilirsiniz.
5. **Settings → General → Delete Worker** seçeneğiyle Worker'ı silin. Bu işlem Cloudflare hesabınızı kapatmaz.

### Render

1. Render Dashboard'da `freedomnet-node` servisini açın.
2. **Settings → Delete Web Service** seçeneğini kullanıp onaylayın. Docker Hub imajı ve GitHub hesabı/deposu (varsa) bu işlemle silinmez.

Bu yapılandırmada S-UI veritabanı kalıcı diske bağlanmadığı için Render servisini silmek panel verilerini ve inbound ayarlarını kaybettirir. Ayrıca Docker Hub'daki imajı ayrıca silmeniz gerekir; kullanılmıyorsa bunu Docker Hub'da yapın. Cloudflare veya Render hesabını tamamen kapatma işlemi servis silmekten ayrıdır.

## Uygulama Ayrıntıları ve Sınırlamalar

- `render-backend/Dockerfile`, Alpine tabanlı `alireza0/s-ui` imajını kullanır ve yalnızca Nginx ile `envsubst` paketlerini ekler. S-UI paneli `127.0.0.1:2095` portunda kalır; Render'a doğrudan açılmaz.
- `render-backend/entrypoint.sh`, `PORT` ve `PANEL_PATH` değerlerini Nginx şablonuna işler, S-UI panel ayarlarını CLI ile uygular ve Nginx ile S-UI süreçlerinden biri durursa konteyneri sonlandırır.
- `cloudflare-worker/worker.js`, bağımlılıksız ve gömülü HTML/CSS/JS kullanır. `TROJAN_STORE` KV binding'i üzerinden ilk abonelik isteğinde güçlü rastgele parola üretip kalıcı tutar; `/sub` Base64, `/sub/raw` URI metni verir. ZIP, `config.txt` ve `subscription.txt` dosyalarını tarayıcıda saf JavaScript CRC32/PKWARE ZipCrypto ile oluşturur. ZipCrypto güncel güvenli arşiv şifrelemesi değildir.
- Worker WebSocket yönlendirmesi ham TCP soket API'si kullanmaz; gelen WebSocket Upgrade isteğini standart `fetch()` ile `RENDER_BACKEND_URL`'deki `/ws` yoluna iletir. Cloudflare ve Render yapılandırmanızın WebSocket Upgrade trafiğine izin verdiğini doğrulayın.
- Kullanıcı-agent sağlık kontrolü yalnızca uyumluluk/HTTP trafiği simülasyonudur; tarayıcı taklidi yapmanın sağlık kontrolü için zorunlu olmadığını ve Render/Cloudflare uyandırma garantisi vermediğini unutmayın.
