'use strict';

/* اطلاعات بانکی: عیناً از فایل ارسالی؛ بدون هیچ تغییری */
const BANKS = [
  { name: 'بانک صادرات', logo: 'ibl-bsi',
    card: '6037697573489457', account: '0109271770008', sheba: 'IR210190000000109271770008' },
  { name: 'بانک پارسیان', logo: 'ibl-parsian',
    card: '6221061216941809', account: '47000869961601', sheba: 'IR160540208347000869961601' },
  { name: 'بانک تجارت', logo: 'ibl-tejarat',
    card: '5859831189187734', account: '0239328563191', sheba: 'IR850180000000239328563191' },
  { name: 'بانک کشاورزی', logo: 'ibl-bki',
    card: '6037701657352586', account: '560319507', sheba: 'IR190160000000000560319507' }
];
const OWNER = 'به نام بهمن مهدی نیا';
const FIELDS = [
  { key: 'card', label: 'شماره کارت', toast: 'شماره کارت کپی شد', group: true },
  { key: 'account', label: 'شماره حساب', toast: 'شماره حساب کپی شد', group: false },
  { key: 'sheba', label: 'شماره شبا', toast: 'شماره شبا کپی شد', group: true }
];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const fmt = v => v.match(/.{1,4}/g).join(' ');

/* ---------- ساخت کارت‌ها ---------- */
function render() {
  $('#banks').innerHTML = BANKS.map(b => `
    <article class="bank">
      <div class="bank-head">
        <div class="logo-wrap"><i class="ibl128 ${b.logo}" role="img" aria-label="لوگوی ${b.name}"></i></div>
        <div><h2>${b.name}</h2><small>${OWNER}</small></div>
      </div>
      ${FIELDS.map(f => `
        <div class="row">
          <div class="meta">
            <span class="label">${f.label}</span>
            <span class="value">${f.group ? fmt(b[f.key]) : b[f.key]}</span>
          </div>
          <button class="copy" type="button" data-copy="${b[f.key]}" data-msg="${f.toast}"
                  aria-label="کپی ${f.label} ${b.name}">
            <span class="lbl">کپی</span><span class="ok">✓ شد</span>
          </button>
        </div>`).join('')}
    </article>`).join('');
}

/* ---------- کپی: روش اصلی + جایگزین ---------- */
function legacyCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px;'; /* ۱۶ پیکسل: جلوگیری از بزرگ‌نمایی در iOS */
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}
async function copyText(raw) {
  const text = String(raw).replace(/\s+/g, '').trim(); /* حذف هر فاصلهٔ اضافی */
  if (navigator.clipboard && window.isSecureContext) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* ادامه با روش جایگزین */ }
  }
  return legacyCopy(text);
}

/* ---------- پیام ---------- */
let toastTimer;
function toast(msg, err) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.toggle('err', !!err);
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- انیمیشن «پول پر می‌کشد و می‌رود» ---------- */
const FLY_MS = 2600;      /* مدت پرواز هر ایموجی */
const FLY_STAGGER = 280;  /* فاصلهٔ شروع ایموجی‌ها */
const FLY_COUNT = 3;
const FLY_TOTAL = FLY_MS + FLY_STAGGER * (FLY_COUNT - 1);

function moneyFlow(btn) {
  const a = btn.getBoundingClientRect();
  const cx = a.left + a.width / 2, cy = a.top + a.height / 2;

  /* ۱) کسر قرمز؛ آرام و خوانا بالا می‌رود */
  const m = document.createElement('div');
  m.className = 'minus'; m.textContent = '− ریال';
  document.body.appendChild(m);
  m.animate([
    { transform: `translate(${cx - 24}px,${cy - 10}px)`, opacity: 0 },
    { transform: `translate(${cx - 24}px,${cy - 26}px)`, opacity: 1, offset: .2 },
    { transform: `translate(${cx - 24}px,${cy - 60}px)`, opacity: 1, offset: .6 },
    { transform: `translate(${cx - 24}px,${cy - 80}px)`, opacity: 0 }
  ], { duration: 1500, easing: 'ease-out' }).onfinish = () => m.remove();

  /* ۲) ایموجی پول بال‌دار: از دکمه بلند می‌شود، بال می‌زند و کم‌کم در صفحه گم می‌شود */
  const drifts = [-46, 8, 52];
  for (let i = 0; i < FLY_COUNT; i++) {
    const fly = document.createElement('div');
    fly.className = 'fly';
    fly.innerHTML = '<span class="wings">💸</span>';
    document.body.appendChild(fly);
    const x = cx - 18, y = cy - 18, d = drifts[i];
    fly.animate([
      { transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 0 },
      { transform: `translate(${x + d * .2}px,${y - 40}px) scale(1)`, opacity: 1, offset: .12 },
      { transform: `translate(${x + d * .7}px,${y - 150}px) scale(.9)`, opacity: 1, offset: .5 },
      { transform: `translate(${x + d}px,${y - 300}px) scale(.45)`, opacity: 0 }
    ], { duration: FLY_MS, delay: i * FLY_STAGGER, easing: 'ease-in-out', fill: 'backwards' })
      .onfinish = () => fly.remove();
  }
}

/* ---------- رویداد کلیک ---------- */
document.addEventListener('click', async e => {
  const btn = e.target.closest('.copy');
  if (!btn || btn.classList.contains('busy')) return; /* جلوگیری از لمس‌های پیاپی */
  btn.classList.add('busy');

  const ok = await copyText(btn.dataset.copy);
  if (ok) {
    btn.classList.add('done');
    toast(btn.dataset.msg);
    if (!reduceMotion) moneyFlow(btn);
    if (navigator.vibrate) navigator.vibrate(20);
    setTimeout(() => btn.classList.remove('done'), 2200);
  } else {
    toast('کپی انجام نشد؛ شماره را نگه دارید و کپی کنید', true);
  }
  setTimeout(() => btn.classList.remove('busy'), ok && !reduceMotion ? FLY_TOTAL : 600);
});

render();
