/*
 * 手機版浮動工具收合：把右下角一整排教學工具（抽號、計時器、畫筆、回頂端）收成一顆，點了才展開。
 * 用法：按鈕外層的 div 要有 class="float-tools"，並在它正下方放
 *   <script src="../assets/float-tools.js?v=2"></script>
 * （不要加 defer，才不會先閃出一整排按鈕）
 * 只影響 820px 以下的畫面和手機橫放，電腦版維持原本一排。
 * 改了這支程式要把各頁網址的 v= 加一號，不然看過的人會一直用到舊版（sw.js 會先拿快取）。
 * 這支程式沒載入時，按鈕會照原本的方式全部顯示，不會不見。
 */
(function () {
  var box = document.querySelector('.float-tools');
  if (!box || box.querySelector('.ft-toggle')) return;
  var buttons = Array.prototype.slice.call(box.children).filter(function (el) { return el.tagName === 'BUTTON'; });
  if (buttons.length < 2) return;

  var style = document.createElement('style');
  style.textContent =
    '.ft-toggle{display:none!important}' +
    '@media (max-width:820px),(max-height:500px) and (hover:none){' +
      '.float-tools>.ft-toggle{display:flex!important;align-items:center;justify-content:center;padding:0;min-width:46px}' +
      '.float-tools{flex-direction:column;flex-wrap:nowrap;align-items:flex-end}' +
      '.float-tools:not(.ft-open)>:not(.ft-toggle){display:none!important}' +
      // 畫筆開著時留著畫筆鈕，點一下就能關掉
      '.float-tools.ft-drawing:not(.ft-open)>.ft-draw{display:flex!important;align-items:center;justify-content:center}' +
      '.float-tools.ft-open>button{position:relative!important;inset:auto!important}' +
      '.float-tools.ft-open>button[title]:not(.ft-toggle)::before{content:attr(title);position:absolute;right:calc(100% + 10px);top:50%;transform:translateY(-50%);white-space:nowrap;padding:6px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.35);background:#1f2937;color:#fff;font:700 15px/1.4 "Noto Sans TC",system-ui,sans-serif;letter-spacing:0;text-shadow:none;box-shadow:0 3px 10px rgba(0,0,0,.25);pointer-events:none}' +
      // 畫筆列和面板都避開右下角那一顆
      '.draw-toolbar{max-width:calc(100% - 106px);flex-wrap:wrap}' +
      '.tool-panel,.float-panel:not(.float-tools){right:14px;bottom:84px;max-width:calc(100% - 28px)}' +
      // 窄手機的計時器：按鈕的字不折行，放不下就換到下一排
      '#panel-timer button:not(.close),#timerPanel button{white-space:nowrap;padding-left:8px;padding-right:8px}' +
      '#panel-timer div,#timerPanel div{flex-wrap:wrap}' +
    '}' +
    // 手機橫放高度不夠時改成橫排，才不會超出畫面
    '@media (max-height:500px) and (hover:none){' +
      '.float-tools{flex-direction:row!important;max-width:none}' +
      '.float-tools.ft-open>button[title]:not(.ft-toggle)::before{display:none}' +
      '.tool-panel,.float-panel:not(.float-tools){right:84px;bottom:14px;max-width:calc(100% - 98px);max-height:calc(100% - 28px);overflow-y:auto}' +
    '}';
  document.head.appendChild(style);

  // 沿用這一頁自己的按鈕樣式，顏色和形狀才會一致
  var model = buttons.filter(function (b) { return !b.id; })[0] || buttons[0];
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = model.className + ' ft-toggle';
  if (!box.id) box.id = 'floatTools';
  toggle.setAttribute('aria-controls', box.id);
  box.appendChild(toggle);

  function setOpen(open) {
    if (!open && box.contains(document.activeElement) && document.activeElement !== toggle) toggle.focus({ preventScroll: true });
    box.classList.toggle('ft-open', open);
    toggle.textContent = open ? '✕' : '🧰';
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? '收起小工具' : '打開小工具');
  }
  setOpen(false);

  document.addEventListener('click', function (e) {
    if (toggle.contains(e.target)) setOpen(!box.classList.contains('ft-open'));
    else if (box.classList.contains('ft-open')) setOpen(false); // 選了工具或點到旁邊就收起來
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && box.classList.contains('ft-open')) setOpen(false);
  });

  // 畫筆列打開或關閉時同步狀態
  var draw = buttons.filter(function (b) { return /toggleDraw/.test(b.getAttribute('onclick') || '') || b.id === 'btn-draw'; })[0];
  function watchDraw() {
    var bar = document.querySelector('.draw-toolbar');
    if (!draw || !bar) return;
    draw.classList.add('ft-draw');
    new MutationObserver(function () {
      box.classList.toggle('ft-drawing', getComputedStyle(bar).display !== 'none');
    }).observe(bar, { attributes: true, attributeFilter: ['class', 'style'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchDraw);
  else watchDraw();
})();
