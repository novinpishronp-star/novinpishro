'use strict';

/* اطلاعات بانکی: عیناً از فایل ارسالی؛ بدون هیچ تغییری */
const BANKS = [
  { name: 'بانک صادرات', short: 'صادرات', logo: 'ibl-bsi', color: '#e31d2b',
    card: '6037697573489457', account: '0109271770008', sheba: 'IR210190000000109271770008' },
  { name: 'بانک پارسیان', short: 'پارسیان', logo: 'ibl-parsian', color: '#138b65',
    card: '6221061216941809', account: '47000869961601', sheba: 'IR160540208347000869961601' },
  { name: 'بانک تجارت', short: 'تجارت', logo: 'ibl-tejarat', color: '#1769aa',
    card: '5859831189187734', account: '0239328563191', sheba: 'IR850180000000239328563191' },
  { name: 'بانک کشاورزی', short: 'کشاورزی', logo: 'ibl-bki', color: '#4a9d2f',
    card: '6037701657352586', account: '560319507', sheba: 'IR190160000000000560319507' }
];
const OWNER = 'به نام بهمن مهدی نیا';
const FIELDS = [
  { key: 'card', label: 'شماره کارت', toast: 'شماره کارت کپی شد', group: true, cls: '' },
  { key: 'account', label: 'شماره حساب', toast: 'شماره حساب کپی شد', group: false, cls: '' },
  { key: 'sheba', label: 'شماره شبا', toast: 'شماره شبا کپی شد', group: true, cls: 'sm' }
];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s);
const fmt = v => v.match(/.{1,4}/g).join(' ');
const COPY_ICON = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

/* ---------- نوار انتخاب بانک + نمایش یک کارت ---------- */
let current = 0; /* پیش‌فرض: بانک صادرات */

function renderTabs() {
  $('#tabs').innerHTML = BANKS.map((b, i) => `
    <button class="tab" type="button" role="tab" id="tab-${i}" data-i="${i}"
            aria-selected="${i === current}" aria-controls="panel" tabindex="${i === current ? 0 : -1}"
            aria-label="${b.name}">
      <span class="logo-wrap sm"><i class="ibl64 ${b.logo}" role="img" aria-label="لوگوی ${b.name}"></i></span>
      <span>${b.short}</span>
    </button>`).join('');
}

function renderCard(animate) {
  const b = BANKS[current];
  $('#panel').setAttribute('aria-labelledby', 'tab-' + current);
  $('#panel').innerHTML = `
    <article class="bank${animate && !reduceMotion ? ' enter' : ''}" style="--bank:${b.color}">
      <div class="bank-head">
        <span class="logo-wrap lg"><i class="ibl128 ${b.logo}" role="img" aria-label="لوگوی ${b.name}"></i></span>
        <div><h2>${b.name}</h2><small>${OWNER}</small></div>
      </div>
      ${FIELDS.map(f => `
        <div class="row">
          <span class="label">${f.label}</span>
          <span class="value ${f.cls}">${f.group ? fmt(b[f.key]) : b[f.key]}</span>
          <button class="copy" type="button" data-copy="${b[f.key]}" data-msg="${f.toast}"
                  aria-label="کپی ${f.label} ${b.name}">${COPY_ICON}<span class="lbl">کپی</span><span class="ok">✓ شد</span></button>
        </div>`).join('')}
    </article>`;
}

function select(i, focus) {
  if (i === current && !focus) return;
  current = i;
  document.querySelectorAll('.tab').forEach((t, k) => {
    t.setAttribute('aria-selected', k === i);
    t.tabIndex = k === i ? 0 : -1;
  });
  renderCard(true);
  if (focus) $('#tab-' + i).focus();
}

$('#tabs').addEventListener('click', e => {
  const t = e.target.closest('.tab');
  if (t) select(+t.dataset.i);
});
$('#tabs').addEventListener('keydown', e => {
  /* صفحه راست‌به‌چپ است: چپ = بعدی، راست = قبلی */
  const step = { ArrowLeft: 1, ArrowRight: -1 }[e.key];
  if (!step) return;
  e.preventDefault();
  select((current + step + BANKS.length) % BANKS.length, true);
});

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


renderTabs();
renderCard(false);
