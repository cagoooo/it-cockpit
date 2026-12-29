/*
 * 手機版「回頂端」按鈕：往下捲超過一個畫面才出現，點一下回到最上面。
 * 用法：放在 </body> 前面
 *   <script src="../assets/go-top.js?v=1" data-avoid=".float-tools"></script>
 * data-avoid：頁面右下角原本就有的工具（CSS 選擇器），按鈕會自動找空位，不會蓋到；沒有工具的頁面不用寫。
 * data-z：疊放順序，預設 200，會排在工具面板、畫筆和全螢幕簡報的下面。
 * 只在 820px 以下的畫面和手機橫放時出現，電腦版和列印都不會有。
 * 改了這支程式要把各頁網址的 v= 加一號，不然看過的人會一直用到舊版（sw.js 會先拿快取）。
 */
(function () {
  if (document.querySelector('.go-top')) return;
  var me = document.currentScript;
  var avoid = (me && me.getAttribute('data-avoid')) || '';
  var z = (me && me.getAttribute('data-z')) || '200';
  var SIZE = 48, GAP = 10, EDGE = 16;

  var style = document.createElement('style');
  style.textContent =
    '.go-top{display:none!important}' +
    '@media screen and (max-width:820px),screen and (max-height:500px) and (hover:none){' +
      '.go-top.go-top-on{display:flex!important;align-items:center;justify-content:center;position:fixed;' +
        'right:' + EDGE + 'px;bottom:' + EDGE + 'px;z-index:' + z + ';box-sizing:border-box;' +
        'width:' + SIZE + 'px;height:' + SIZE + 'px;min-width:0;min-height:0;margin:0;padding:0;' +
        'border:2px solid #fff;border-radius:14px;background:#1f3a68;color:#fff;' +
        'box-shadow:0 0 0 1px rgba(15,30,60,.45),0 4px 12px rgba(0,0,0,.35);cursor:pointer;' +
        'touch-action:manipulation;-webkit-tap-highlight-color:transparent}' +
      '.go-top:active{background:#2f5597}' +
      '.go-top:focus-visible{outline:3px solid #ffb000;outline-offset:2px}' +
    '}';
  document.head.appendChild(style);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'go-top';
  btn.title = '回頂端';
  btn.setAttribute('aria-label', '回頂端');
  btn.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14M12 20V9M6.5 14 12 8.5 17.5 14"/></svg>';
  document.body.appendChild(btn);

  // 從右下角往上找第一個空位
  function place() {
    var root = document.documentElement, vw = root.clientWidth, vh = root.clientHeight;
    var right = EDGE, bottom = EDGE;
    var boxes = avoid ? Array.prototype.map.call(document.querySelectorAll(avoid), function (el) { return el.getBoundingClientRect(); })
      .filter(function (r) { return r.width > 0 && r.height > 0; }) : [];
    boxes.forEach(function (r) {
      // 直排的工具：跟它對齊成一條直線
      if (r.width <= 80 && vw - r.right < 60) right = Math.max(6, Math.round(vw - r.right + (r.width - SIZE) / 2));
    });
    for (var i = 0; i <= boxes.length; i++) {
      boxes.forEach(function (r) {
        var left = vw - right - SIZE, top = vh - bottom - SIZE;
        if (r.left < left + SIZE + 4 && r.right > left - 4 && r.top < top + SIZE + GAP && r.bottom > top - GAP) bottom = Math.round(vh - r.top + GAP);
      });
    }
    btn.style.right = right + 'px';
    btn.style.bottom = bottom + 'px';
  }

  var shown = false;
  function update() {
    var on = window.pageYOffset > document.documentElement.clientHeight;
    if (on === shown) return;
    shown = on;
    if (on) place();
    btn.classList.toggle('go-top-on', on);
  }

  btn.addEventListener('click', function () {
    var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    (document.scrollingElement || document.documentElement).scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', function () { if (shown) place(); update(); });
  update();
})();
