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

  /* 案例分页 */
  var carousel = document.getElementById("casesCarousel");
  if (carousel) {
    var track = carousel.querySelector(".cases-track");
    var pages = [].slice.call(carousel.querySelectorAll(".cases-page"));
    var prev = document.getElementById("casesPrev");
    var next = document.getElementById("casesNext");
    var dots = document.getElementById("casesDots");
    var now = document.getElementById("casesNow");
    var idx = 0;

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
