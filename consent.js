/* Pelvan · consent strip + Microsoft Clarity (runs only after "Accept"). */
(() => {
  const ID = 'zpkanly1ob';
  const KEY = 'pelvan-consent';
  const inFrame = window.parent !== window;
  const get = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  const put = v => { try { localStorage.setItem(KEY, v); } catch (e) {} };
  const en = () => (document.documentElement.lang || 'tr').slice(0, 2) === 'en';

  /* tracking helper used by the pages; inside the project viewer frame it hands events to the main page */
  let loaded = false;
  window.ptrack = (name, tags) => {
    if (inFrame) { try { parent.postMessage({ pelvanTrack: [name, tags || {}] }, location.origin); } catch (e) {} return; }
    if (!loaded || !window.clarity) return;
    try {
      Object.entries(tags || {}).forEach(([k, v]) => window.clarity('set', k, String(v)));
      window.clarity('event', name);
    } catch (e) {}
  };
  if (inFrame) return; /* the frame never loads Clarity or shows the strip itself */

  addEventListener('message', e => {
    if (e.origin !== location.origin || !e.data || !e.data.pelvanTrack) return;
    window.ptrack(e.data.pelvanTrack[0], e.data.pelvanTrack[1]);
  });

  function loadClarity() {
    if (loaded) return; loaded = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', ID);
    window.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
    window.clarity('set', 'dil', en() ? 'en' : 'tr');
  }

  /* clicks worth knowing about, on every page */
  document.addEventListener('click', e => {
    const a = e.target.closest('a,button'); if (!a) return;
    const h = a.getAttribute('href') || '';
    if (h.startsWith('mailto:')) window.ptrack('eposta_tiklandi');
    else if (h.includes('instagram.com')) window.ptrack('instagram_tiklandi');
    else if (h.includes('linkedin.com')) window.ptrack('linkedin_tiklandi');
    else if (h.includes('hasan-tunali-apt')) window.ptrack('satilik_daireler_tiklandi');
    else if (h.includes('projeler.html') && !a.dataset.p) window.ptrack('projeler_sayfasi_tiklandi');
  }, true);

  /* ---------- the strip ---------- */
  const MS = 'https://www.microsoft.com/privacy/privacystatement';
  const T = {
    tr: {
      text: 'Sitemizi ve projelerimizin sunumunu geliştirmek için Microsoft Clarity kullanıyoruz. İzin verirseniz bize çok yardımcı olur.',
      more: 'Ayrıntılar', ok: 'Kabul et', no: 'Reddet', pref: 'Çerez tercihleri',
      detail: 'Pelvan Yapı & Mimarlık olarak, sitemizin nasıl kullanıldığını anlamak ve projelerimizi daha iyi sunabilmek için Microsoft Clarity’den yararlanıyoruz. Clarity, davranış ölçümleri, ısı haritaları ve oturum tekrarları oluşturmak için birinci ve üçüncü taraf çerezler kullanır. Bu çerezler yalnızca onay verdiğinizde çalışır; reddetmeniz sitenin kullanımını hiçbir şekilde etkilemez. Microsoft’un verileri nasıl topladığı ve kullandığına ilişkin tüm ayrıntılar <a href="' + MS + '" target="_blank" rel="noopener">Microsoft Gizlilik Bildirimi</a>’nde yer almaktadır. Tercihinizi dilediğiniz zaman sayfanın altındaki “Çerez tercihleri” bağlantısından değiştirebilirsiniz.'
    },
    en: {
      text: 'We use Microsoft Clarity to improve our site and the way we present our projects. Your permission would help us a great deal.',
      more: 'Details', ok: 'Accept', no: 'Decline', pref: 'Cookie preferences',
      detail: 'At Pelvan Yapı & Mimarlık we use Microsoft Clarity to understand how our site is used and to present our projects better. Clarity uses first and third-party cookies to produce behavioural metrics, heatmaps and session replays. These cookies run only if you give your consent; declining does not affect your use of the site in any way. Full details of how Microsoft collects and uses data are in the <a href="' + MS + '" target="_blank" rel="noopener">Microsoft Privacy Statement</a>. You can change your choice at any time from the “Cookie preferences” link at the foot of the page.'
    }
  };
  const css = `
.pc{position:fixed;left:20px;bottom:20px;z-index:96;width:min(520px,calc(100vw - 40px));box-sizing:border-box;padding:20px 22px;border-radius:18px;
  background:rgba(14,13,11,.94);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(233,225,210,.16);
  color:#e9e1d2;font:300 14px/1.55 "Outfit",system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.35);
  opacity:0;transform:translateY(16px);transition:opacity .5s ease,transform .5s ease}
.pc.on{opacity:1;transform:none}
.pc p{margin:0}
.pc .d{display:none;margin-top:10px;font-size:12.5px;color:rgba(233,225,210,.72)}
.pc.open .d{display:block}
.pc .d a{color:#e9e1d2;text-underline-offset:3px}
.pc .row{display:flex;gap:10px;align-items:center;margin-top:16px;flex-wrap:wrap}
.pc button{min-height:42px;padding:0 22px;border-radius:999px;font:400 13px "Outfit",system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;
  border:1px solid rgba(233,225,210,.6);background:transparent;color:#e9e1d2;transition:background .3s,color .3s,border-color .3s}
.pc button.y{background:#a88a5c;border-color:#a88a5c;color:#0e0d0b}
.pc button:hover{background:#e9e1d2;border-color:#e9e1d2;color:#0e0d0b}
.pc button.m{border:0;padding:0 4px;min-height:42px;text-transform:none;letter-spacing:0;text-decoration:underline;text-underline-offset:3px;color:rgba(233,225,210,.7);margin-left:auto}
.pc button.m:hover{background:none;color:#e9e1d2}
.pc button:focus-visible{outline:2px solid #a88a5c;outline-offset:3px}
.pc-pref{background:none;border:0;padding:0;margin:18px 0 0;color:rgba(233,225,210,.5);font:300 12px "Outfit",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.pc-pref:hover{color:#e9e1d2}
@media(max-width:600px){.pc{left:12px;right:12px;bottom:12px;width:auto;padding:16px 16px 14px;font-size:13.5px}
  .pc .row button.y,.pc .row button.n{flex:1 1 0}.pc button.m{flex-basis:100%;margin:0;text-align:left;min-height:32px}}
@media (prefers-reduced-motion:reduce){.pc{transition:none}}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  let box = null;
  function render() {
    if (!box) return;
    const t = en() ? T.en : T.tr;
    box.setAttribute('aria-label', t.pref);
    box.querySelector('.t').textContent = t.text;
    box.querySelector('.d').innerHTML = t.detail;
    box.querySelector('.y').textContent = t.ok;
    box.querySelector('.n').textContent = t.no;
    box.querySelector('.m').textContent = t.more;
  }
  function show() {
    if (box) return;
    box = document.createElement('div');
    box.className = 'pc'; box.setAttribute('role', 'dialog');
    box.innerHTML = '<p class="t"></p><p class="d"></p><div class="row"><button type="button" class="y"></button><button type="button" class="n"></button><button type="button" class="m"></button></div>';
    document.body.appendChild(box); render();
    requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('on')));
    box.querySelector('.y').onclick = () => { put('yes'); close(); loadClarity(); };
    box.querySelector('.n').onclick = () => { const was = get() === 'yes'; put('no'); close(); if (was) location.reload(); };
    box.querySelector('.m').onclick = () => box.classList.toggle('open');
  }
  function close() { if (!box) return; const b = box; box = null; b.classList.remove('on'); setTimeout(() => b.remove(), 500); }

  /* "Cookie preferences" link at the foot of each page */
  function addPrefLink() {
    const host = document.querySelector('footer') || document.querySelector('.contact');
    if (!host || host.querySelector('.pc-pref')) return;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'pc-pref';
    b.textContent = en() ? T.en.pref : T.tr.pref;
    b.onclick = show;
    (host.querySelector('.wrap') || host).appendChild(b);
  }
  new MutationObserver(() => { render(); const p = document.querySelector('.pc-pref'); if (p) p.textContent = en() ? T.en.pref : T.tr.pref; })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  /* wait for the language screen to close, then ask once */
  const gateOpen = () => { const g = document.getElementById('gate'); return g && !g.classList.contains('off') && !document.documentElement.classList.contains('seen') && getComputedStyle(g).display !== 'none'; };
  function start() {
    addPrefLink();
    const c = get();
    if (c === 'yes') { loadClarity(); return; }
    if (c === 'no') return;
    const tick = () => { if (gateOpen()) return setTimeout(tick, 400); setTimeout(show, 900); };
    tick();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
