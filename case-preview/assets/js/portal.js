/* 门户站补充脚本：数字千分位、年份、锚点平滑 */
(function () {
  "use strict";

  /* 数字带：动画结束后补千分位，避免出现 19470+ */
  function format(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

  function nice(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (isNaN(target)) return;
    el.textContent = format(target) + suffix;
  }

  var counters = [].slice.call(document.querySelectorAll("[data-count]"));
  if (counters.length && "IntersectionObserver" in window) {
    var seen = new WeakSet();
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting || seen.has(en.target)) return;
        seen.add(en.target);
        setTimeout(function () { nice(en.target); }, 1400);
      });
    }, { threshold: .4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* 案例排布：前两页固定顺序，其余打乱随机分布到后面几页 */
  (function () {
    var FIXED = [
      "异环", "诛仙世界", "捉迷藏", "Animal Rumble", "诛仙小程序", "米塔",
      "幻塔", "梦幻新诛仙", "女神异闻录：夜幕魅影", "Dragon Fram Adventure", "WordSlice",
      "Fairyscapes Adventure"
    ];
    var track = document.querySelector("#casesCarousel .cases-track");
    if (!track) return;
    var tiles = [].slice.call(track.querySelectorAll(".case-tile"));
    var pageEls = [].slice.call(track.querySelectorAll(".cases-page"));
    if (tiles.length <= FIXED.length || !pageEls.length) return;

    var fixed = [];
    FIXED.forEach(function (name) {
      for (var i = 0; i < tiles.length; i++) {
        var b = tiles[i].querySelector(".media b");
        var txt = b ? b.textContent.replace(/\s+/g, " ").trim() : "";
        if (txt === name && fixed.indexOf(tiles[i]) < 0) { fixed.push(tiles[i]); break; }
      }
    });
    if (!fixed.length) return;

    var rest = tiles.filter(function (t) { return fixed.indexOf(t) < 0; });
    for (var j = rest.length - 1; j > 0; j--) {
      var k = Math.floor(Math.random() * (j + 1));
      var tmp = rest[j]; rest[j] = rest[k]; rest[k] = tmp;
    }
    var order = fixed.concat(rest);

    /* 末页只剩 1 张时，隐藏标记 data-optional 的卡片，避免出现单张尾页；
       后续新增案例让末页 >= 2 张时，它会自动重新出现。 */
    if (order.length % 6 === 1) {
      for (var m = order.length - 1; m >= 0; m--) {
        if (order[m].hasAttribute("data-optional")) {
          var drop = order[m];
          order.splice(m, 1);
          drop.parentNode.removeChild(drop);
          break;
        }
      }
    }

    pageEls.forEach(function (page, i) {
      order.slice(i * 6, i * 6 + 6).forEach(function (tile) { page.appendChild(tile); });
    });
  })();

  /* 案例分页 */
  var carousel = document.getElementById("casesCarousel");
  if (carousel) {
    var track = carousel.querySelector(".cases-track");
    var pages = [].slice.call(carousel.querySelectorAll(".cases-page"));
    pages = pages.filter(function (page) {
      if (page.querySelector(".case-tile")) return true;
      page.parentNode.removeChild(page);
      return false;
    });
    var prev = document.getElementById("casesPrev");
    var next = document.getElementById("casesNext");
    var dots = document.getElementById("casesDots");
    var now = document.getElementById("casesNow");
    var idx = 0;

    var totalEl = document.getElementById("casesTotal");
    if (totalEl) totalEl.textContent = String(pages.length);

    pages.forEach(function (_, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-label", "第 " + (i + 1) + " 页");
      b.addEventListener("click", function () { go(i); });
      dots.appendChild(b);
    });

    function go(i) {
      idx = Math.max(0, Math.min(i, pages.length - 1));
      track.style.transform = "translateX(" + (-idx * 100) + "%)";
      now.textContent = String(idx + 1);
      prev.disabled = idx === 0;
      next.disabled = idx === pages.length - 1;
      [].forEach.call(dots.children, function (d, k) {
        d.classList.toggle("is-active", k === idx);
      });
    }
    prev.addEventListener("click", function () { go(idx - 1); });
    next.addEventListener("click", function () { go(idx + 1); });
    go(0);
  }

  /* 当前年份 */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
