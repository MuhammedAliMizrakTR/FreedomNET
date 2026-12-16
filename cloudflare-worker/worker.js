const PAGE = String.raw`<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#090c13">
  <title>NovaTech Store — Yeni nesil teknoloji</title>
  <style>
    :root{color-scheme:dark;--bg:#090c13;--panel:#111722;--panel2:#151e2b;--line:#252f40;--muted:#9ba8ba;--text:#f4f7fc;--cyan:#65e4dd;--violet:#8d7bff;--pink:#ff7eaa}
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;background:radial-gradient(ellipse at 82% -15%,#1b3150 0,transparent 38%),radial-gradient(ellipse at 10% 32%,#15172c 0,transparent 34%),var(--bg);color:var(--text);font:15px/1.55 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;min-height:100vh}
    .wrap{width:min(1180px,calc(100% - 40px));margin:auto}.topbar{height:76px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ffffff12}.brand{display:flex;align-items:center;gap:11px;color:var(--text);text-decoration:none;font-weight:800;letter-spacing:-.04em;font-size:21px}.brand-mark{width:35px;height:35px;border-radius:12px;background:linear-gradient(135deg,var(--cyan),#667dff);display:grid;place-items:center;color:#091018;font-size:19px;box-shadow:0 7px 28px #65e4dd30}.nav{display:flex;align-items:center;gap:26px;color:#b3bed0;font-size:13px}.nav span:last-child{border:1px solid var(--line);border-radius:99px;padding:8px 12px;color:#d6deea}
    .hero{padding:68px 0 46px;display:grid;grid-template-columns:1.3fr .7fr;align-items:center;gap:28px}.eyebrow{text-transform:uppercase;letter-spacing:.17em;color:var(--cyan);font-size:11px;font-weight:800}.hero h1{font-size:clamp(40px,6vw,70px);line-height:.99;letter-spacing:-.065em;margin:18px 0 19px;max-width:680px}.hero h1 em{font-style:normal;background:linear-gradient(90deg,var(--cyan),#a2a4ff 78%);background-clip:text;color:transparent}.hero p{max-width:540px;margin:0;color:#a9b4c5;font-size:16px}.hero-art{min-height:230px;display:grid;place-items:center;position:relative}.orb{width:210px;height:210px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#d8fffa 0,#68e4dc 8%,#717fff 38%,#b051aa 66%,#19182d 71%);filter:drop-shadow(0 0 50px #7c6eff55);position:relative}.orb:before,.orb:after{content:"";position:absolute;border:1px solid #a0e4ff66;border-radius:50%;inset:-20px 40px;transform:rotate(45deg)}.orb:after{inset:26px -38px;transform:rotate(-40deg);border-color:#ff8fe477}.orbit-label{position:absolute;right:2%;bottom:4%;border:1px solid #ffffff20;background:#111722b8;backdrop-filter:blur(12px);padding:12px 16px;border-radius:14px;font-size:12px;color:#d3deed}
    .section-head{display:flex;justify-content:space-between;align-items:end;margin:12px 0 22px}.section-head h2{font-size:25px;letter-spacing:-.04em;margin:4px 0}.section-head p{margin:0;color:var(--muted);font-size:13px}.products{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;padding-bottom:66px}.card{min-width:0;overflow:hidden;background:linear-gradient(160deg,#151d29,#0f141e);border:1px solid var(--line);border-radius:19px;transition:border-color .2s,transform .2s,box-shadow .2s}.card:hover{border-color:#65718b;transform:translateY(-3px);box-shadow:0 18px 50px #0005}.card.featured{border-color:#466f79;background:linear-gradient(160deg,#14242c,#10151f);cursor:pointer}.product-visual{height:190px;margin:12px;border-radius:13px;display:grid;place-items:center;position:relative;overflow:hidden;background:radial-gradient(ellipse at 50% 82%,#223449,#111722 67%)}.product-visual:after{content:"";position:absolute;width:80%;height:1px;bottom:24px;background:linear-gradient(90deg,transparent,#81d9d6aa,transparent)}.product-visual .emoji{font-size:76px;filter:drop-shadow(0 18px 12px #0008);z-index:1}.visual-laptop{background:radial-gradient(ellipse at 50% 85%,#344a69,#131a27 69%)}.visual-audio{background:radial-gradient(ellipse at 50% 85%,#463340,#17151f 69%)}.visual-phone{background:radial-gradient(ellipse at 50% 85%,#245054,#101a21 69%)}.visual-monitor{background:radial-gradient(ellipse at 50% 85%,#433653,#171622 69%)}.tag{position:absolute;top:12px;left:12px;border:1px solid #ffffff19;background:#090c13a8;padding:5px 8px;border-radius:99px;font-size:10px;color:#d8e2ed;z-index:2}.tag.hot{background:#65e4dd18;color:#8af2e5;border-color:#65e4dd49}.product-info{padding:0 16px 16px}.category{font-size:10px;text-transform:uppercase;letter-spacing:.13em;color:#8493a8;font-weight:700}.product-info h3{font-size:15px;min-height:45px;line-height:1.4;margin:7px 0 10px;letter-spacing:-.02em}.price-row{display:flex;align-items:baseline;gap:6px;margin:0 0 14px}.price{font-size:19px;font-weight:800;letter-spacing:-.04em}.old-price{color:#778498;text-decoration:line-through;font-size:12px}.free-note{font-size:10px;color:#8be7d7}.action{width:100%;min-height:42px;border-radius:10px;border:1px solid #303b4d;background:#1a2230;color:#7e8a9d;font-weight:700;font:inherit;font-size:12px;cursor:not-allowed}.action.buy{background:linear-gradient(100deg,#65e4dd,#93f0c7);color:#071317;border:0;cursor:pointer;font-weight:800;box-shadow:0 7px 22px #65e4dd20;transition:filter .2s,transform .2s}.action.buy:hover{filter:brightness(1.08);transform:translateY(-1px)}.offer{margin:0 0 65px;padding:22px 24px;border-radius:17px;border:1px solid #65e4dd30;background:linear-gradient(100deg,#65e4dd0c,#8d7bff0b);display:flex;align-items:center;justify-content:space-between;gap:20px}.offer strong{font-size:14px}.offer p{font-size:12px;color:var(--muted);margin:4px 0 0}.offer-badge{white-space:nowrap;border:1px solid #65e4dd47;color:#9af0e5;background:#65e4dd0c;padding:8px 12px;border-radius:99px;font-size:11px;font-weight:800}.footer{border-top:1px solid #ffffff12;padding:22px 0 30px;color:#718095;font-size:11px;display:flex;justify-content:space-between;gap:10px}.toast{position:fixed;left:50%;bottom:24px;transform:translate(-50%,16px);opacity:0;pointer-events:none;padding:12px 16px;border:1px solid #65e4dd55;background:#111b22;color:#dffff8;border-radius:12px;box-shadow:0 12px 35px #0008;transition:.25s;z-index:5;font-size:13px}.toast.show{opacity:1;transform:translate(-50%,0)}
    @media(max-width:900px){.products{grid-template-columns:repeat(2,minmax(0,1fr))}.hero{grid-template-columns:1fr .55fr}.hero-art{transform:scale(.8)}}@media(max-width:600px){.wrap{width:min(100% - 28px,480px)}.topbar{height:64px}.nav{gap:0}.nav span:not(:last-child){display:none}.hero{padding:50px 0 35px;display:block}.hero-art{display:none}.hero h1{font-size:48px}.hero p{font-size:14px}.section-head{align-items:start;display:block}.section-head p{margin-top:5px}.products{gap:10px;padding-bottom:45px}.product-visual{height:145px;margin:8px}.product-visual .emoji{font-size:60px}.product-info{padding:0 11px 11px}.product-info h3{font-size:13px;min-height:54px}.price{font-size:17px}.action{font-size:11px;min-height:40px}.offer{margin-bottom:44px;align-items:flex-start;padding:17px}.offer-badge{font-size:9px;padding:7px 9px}.footer{flex-direction:column}}
  </style>
</head>
<body>
  <header class="wrap topbar">
    <a class="brand" href="/" aria-label="NovaTech Store ana sayfa"><span class="brand-mark">N</span><span>NovaTech <span style="color:#8b9bb1;font-weight:500">Store</span></span></a>
    <nav class="nav" aria-label="Ana menü"><span>Yeni Nesil Teknoloji</span><span>Güvenli alışveriş</span></nav>
  </header>
  <main class="wrap">
    <section class="hero">
      <div><div class="eyebrow">Teknolojide yeni bir başlangıç</div><h1>Gelecek, <em>şimdi</em> elinizde.</h1><p>Özenle seçilmiş yeni nesil cihazlarla tanışın. NovaTech lansmanına özel fırsatları kaçırmayın.</p></div>
      <div class="hero-art" aria-hidden="true"><div class="orb"></div><div class="orbit-label">✦ Yeni sezon · 2026</div></div>
    </section>
    <section aria-labelledby="products-title">
      <div class="section-head"><div><div class="eyebrow">Editörün seçimi</div><h2 id="products-title">Öne çıkan ürünler</h2></div><p>Seçkin teknoloji, tek yerde.</p></div>
      <div class="products">
        <article class="card"><div class="product-visual visual-laptop"><span class="tag">PRO SERİSİ</span><span class="emoji" aria-hidden="true">💻</span></div><div class="product-info"><div class="category">Yaratıcılık · Performans</div><h3>MacBook Pro 14&quot; M4</h3><div class="price-row"><span class="price">₺74.999</span></div><button class="action" type="button" disabled>Stokta Yok</button></div></article>
        <article class="card"><div class="product-visual visual-audio"><span class="tag">GÜRÜLTÜ ENGELLEME</span><span class="emoji" aria-hidden="true">🎧</span></div><div class="product-info"><div class="category">Ses · Kablosuz</div><h3>Sony WH-1000XM5 Kulaklık</h3><div class="price-row"><span class="price">₺12.499</span></div><button class="action" type="button" disabled>Stokta Yok</button></div></article>
        <article class="card featured" id="samsung-card"><div class="product-visual visual-phone"><span class="tag hot">LANSMAN FIRSATI</span><span class="emoji" aria-hidden="true">📱</span></div><div class="product-info"><div class="category">Yeni nesil · Amiral gemisi</div><h3>Samsung Galaxy S26 Ultra</h3><div class="price-row"><span class="price">₺0,00</span><span class="old-price">₺89.999</span></div><div class="free-note">Ücretsiz Lansman Kampanyası</div><button class="action buy" id="download-button" type="button">Hemen Al / İndir</button></div></article>
        <article class="card"><div class="product-visual visual-monitor"><span class="tag">OLED · 240 HZ</span><span class="emoji" aria-hidden="true">🖥️</span></div><div class="product-info"><div class="category">Oyuncu ekipmanı · Görüntü</div><h3>ASUS ROG Swift OLED Monitör</h3><div class="price-row"><span class="price">₺38.999</span></div><button class="action" type="button" disabled>Stokta Yok</button></div></article>
      </div>
    </section>
    <aside class="offer"><div><strong>Samsung Galaxy S26 Ultra · Ücretsiz lansman paketi</strong><p>Şifreli ZIP içinde MikuBox, v2rayNG ve v2rayN için abonelik adresi bulunur.</p></div><span class="offer-badge">ZIP ŞİFRESİ: supers26u</span></aside>
  </main>
  <footer class="wrap footer"><span>© 2026 NovaTech Store</span><span>Teknolojiye güvenle bağlanın.</span></footer>
  <div class="toast" id="toast" role="status" aria-live="polite">Paket hazırlanıyor…</div>
<script>
(function(){
  'use strict';
  var crcTable = new Uint32Array(256);
  for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1);crcTable[n]=c>>>0;}
  function crc32(bytes){var c=0xFFFFFFFF;for(var i=0;i<bytes.length;i++)c=crcTable[(c^bytes[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
  function ZipCrypto(password){this.k0=0x12345678;this.k1=0x23456789;this.k2=0x34567890;for(var p=0;p<password.length;p++)this.update(password.charCodeAt(p)&255);}
  ZipCrypto.prototype.update=function(byte){this.k0=(crcTable[(this.k0^byte)&255]^(this.k0>>>8))>>>0;this.k1=(Math.imul((this.k1+(this.k0&255))>>>0,134775813)+1)>>>0;this.k2=(crcTable[(this.k2^(this.k1>>>24))&255]^(this.k2>>>8))>>>0;};
  ZipCrypto.prototype.encryptByte=function(plain){var t=(this.k2|2)>>>0;var stream=((Math.imul(t,(t^1)>>>0)>>>8)&255);var encrypted=plain^stream;this.update(plain);return encrypted;};
  function u16(v){return [v&255,(v>>>8)&255];}
  function u32(v){return [v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255];}
  function join(parts){var size=0;for(var i=0;i<parts.length;i++)size+=parts[i].length;var out=new Uint8Array(size),offset=0;for(var j=0;j<parts.length;j++){out.set(parts[j],offset);offset+=parts[j].length;}return out;}
  function dosStamp(date){var year=Math.max(1980,date.getFullYear());return {time:(date.getHours()<<11)|(date.getMinutes()<<5)|(date.getSeconds()>>1),date:((year-1980)<<9)|((date.getMonth()+1)<<5)|date.getDate()};}
  function encryptedPayload(data,crc){var cryptoKeys=new ZipCrypto('supers26u'),header=new Uint8Array(12);crypto.getRandomValues(header.subarray(0,11));header[11]=(crc>>>24)&255;var out=new Uint8Array(12+data.length);for(var i=0;i<header.length;i++)out[i]=cryptoKeys.encryptByte(header[i]);for(var j=0;j<data.length;j++)out[12+j]=cryptoKeys.encryptByte(data[j]);return out;}
  function makeZip(entries){
    var encoder=new TextEncoder(),stamp=dosStamp(new Date()),locals=[],centrals=[],offset=0;
    for(var i=0;i<entries.length;i++){
      var name=encoder.encode(entries[i].name),data=encoder.encode(entries[i].text),crc=crc32(data),payload=encryptedPayload(data,crc),flags=1,method=0;
      var local=join([u32(0x04034B50),u16(20),u16(flags),u16(method),u16(stamp.time),u16(stamp.date),u32(crc),u32(payload.length),u32(data.length),u16(name.length),u16(0),name,payload]);
      var central=join([u32(0x02014B50),u16(20),u16(20),u16(flags),u16(method),u16(stamp.time),u16(stamp.date),u32(crc),u32(payload.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]);
      locals.push(local);centrals.push(central);offset+=local.length;
    }
    var localData=join(locals),centralData=join(centrals),end=join([u32(0x06054B50),u16(0),u16(0),u16(entries.length),u16(entries.length),u32(centralData.length),u32(localData.length),u16(0)]);
    return new Blob([localData,centralData,end],{type:'application/zip'});
  }
  var card=document.getElementById('samsung-card'),button=document.getElementById('download-button'),toast=document.getElementById('toast'),busy=false;
  function downloadPackage(){if(busy)return;busy=true;toast.classList.add('show');try{var subscriptionURL=window.location.origin+'/sub';var configText='FreedomNET abonelik profili\n\nAbonelik adresi: '+subscriptionURL+'\n\nMikuBox / v2rayNG / v2rayN uygulamasinda abonelik URLsi olarak ekleyin.\n';var blob=makeZip([{name:'config.txt',text:configText},{name:'subscription.txt',text:subscriptionURL+'\n'}]);var objectUrl=URL.createObjectURL(blob),a=document.createElement('a');a.href=objectUrl;a.download='S26_Ultra_Ozel_Paket.zip';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(objectUrl);},1000);toast.textContent='Paket indirildi · ZIP parolası: supers26u';}catch(error){toast.textContent='Paket oluşturulamadı. Güncel bir tarayıcıda yeniden deneyin.';console.error(error);}setTimeout(function(){toast.classList.remove('show');toast.textContent='Paket hazırlanıyor…';busy=false;},2800);}
  button.addEventListener('click',function(event){event.stopPropagation();downloadPackage();});
  card.addEventListener('click',downloadPackage);
})();
</script>
</body>
</html>`;

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Safari/605.1.15',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 OPR/125.0.0.0',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1',
  'Mozilla/5.0 (Linux; Android 16; Pixel 10 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 16; SM-S938B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36',
  'Mozilla/5.0 (Linux; Android 16; Pixel Tablet) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Linux; Android 16; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36 EdgA/143.0.0.0',
  'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:145.0) Gecko/20100101 Firefox/145.0'
];

const HEALTH_PATHS = ['/', '/health', '/status', '/api/ping'];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function getOrCreateTrojanPassword(env) {
  if (!env.TROJAN_STORE) throw new Error('TROJAN_STORE KV binding is not configured');
  const key = 'freedomnet:trojan-password:v1';
  let password = await env.TROJAN_STORE.get(key);
  if (password) return password;

  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const generated = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  await env.TROJAN_STORE.put(key, generated);
  // Read back the persisted value so subsequent subscription responses use the same credential.
  password = await env.TROJAN_STORE.get(key);
  return password || generated;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/sub' || url.pathname === '/sub/raw' || url.pathname === '/sub/password') {
      if (request.method !== 'GET') return new Response('Method not allowed', { status: 405, headers: { 'Allow': 'GET' } });
      let password;
      try {
        password = await getOrCreateTrojanPassword(env);
      } catch (error) {
        console.error('Trojan password initialization failed:', String(error));
        return new Response('Cloudflare KV binding TROJAN_STORE tanımlı değil veya erişilemiyor.', { status: 503 });
      }
      const host = url.hostname;
      const profile = `trojan://${encodeURIComponent(password)}@${host}:443?security=tls&type=ws&host=${encodeURIComponent(host)}&sni=${encodeURIComponent(host)}&path=%2Fws#FreedomNET`;
      const body = url.pathname === '/sub/raw' ? profile : (url.pathname === '/sub/password' ? password : btoa(profile));
      return new Response(body, {
        status: 200,
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          'cache-control': 'no-store, no-cache, must-revalidate',
          'x-content-type-options': 'nosniff',
          'x-robots-tag': 'noindex, nofollow'
        }
      });
    }
    if (url.pathname === '/ws' && (request.headers.get('Upgrade') || '').toLowerCase() === 'websocket') {
      if (!env.RENDER_BACKEND_URL) return new Response('RENDER_BACKEND_URL tanımlı değil.', { status: 503 });
      try {
        const backend = new URL(env.RENDER_BACKEND_URL);
        if (backend.protocol !== 'https:' && backend.protocol !== 'http:') {
          return new Response('RENDER_BACKEND_URL http(s) olmalıdır.', { status: 500 });
        }
        const upstream = new URL('/ws', backend);
        upstream.search = url.search;
        const headers = new Headers(request.headers);
        headers.set('Upgrade', 'websocket');
        headers.delete('Host');
        return await fetch(new Request(upstream.toString(), {
          method: 'GET',
          headers,
          redirect: 'manual'
        }));
      } catch (error) {
        return new Response('WebSocket üst sunucu bağlantısı kurulamadı.', { status: 502 });
      }
    }
    return new Response(PAGE, {
      status: 200,
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=60',
        'x-content-type-options': 'nosniff',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob:; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
      }
    });
  },

  async scheduled(event, env, ctx) {
    ctx.waitUntil((async () => {
      if (!env.RENDER_BACKEND_URL) {
        console.error('Cron health-check atlandı: RENDER_BACKEND_URL tanımlı değil.');
        return;
      }
      const jitter = Math.floor(Math.random() * 30001);
      await sleep(jitter);
      const base = env.RENDER_BACKEND_URL.replace(/\/+$/, '');
      const path = HEALTH_PATHS[Math.floor(Math.random() * HEALTH_PATHS.length)];
      const userAgent = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
      try {
        const response = await fetch(base + path, {
          method: 'GET',
          headers: {
            'User-Agent': userAgent,
            'Accept': 'application/json,text/plain,*/*',
            'Accept-Language': 'tr-TR,tr;q=0.9,en-US;q=0.8'
          },
          signal: AbortSignal.timeout(15000)
        });
        if (!response.ok) console.warn('Render health-check HTTP durumu:', response.status, path);
        else console.log('Render health-check başarılı:', path, 'jitter(ms):', jitter);
        await response.body?.cancel();
      } catch (error) {
        console.error('Render health-check başarısız:', String(error));
      }
    })());
  }
};
