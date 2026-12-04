(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.getElementById("nav-menu");
  var toggleLabel = toggle && toggle.querySelector(".nav-toggle-label");
  var mobileQuery = window.matchMedia("(max-width: 960px)");
  var mainEls = [document.getElementById("main"), document.querySelector(".site-footer"), document.querySelector(".mobile-call")];

  /* ---------- Mobile navigation ---------- */
  function setInert(on) {
    mainEls.forEach(function (el) {
      if (!el) return;
      if (on) { el.setAttribute("inert", ""); el.setAttribute("aria-hidden", "true"); }
      else { el.removeAttribute("inert"); el.removeAttribute("aria-hidden"); }
    });
  }

  function openMenu() {
    toggle.setAttribute("aria-expanded", "true");
    if (toggleLabel) toggleLabel.textContent = "메뉴 닫기";
    menu.classList.add("is-open");
    document.body.classList.add("nav-open");
    setInert(true);
    var first = menu.querySelector("a");
    if (first) first.focus();
  }

  function closeMenu(returnFocus) {
    toggle.setAttribute("aria-expanded", "false");
    if (toggleLabel) toggleLabel.textContent = "메뉴 열기";
    menu.classList.remove("is-open");
    document.body.classList.remove("nav-open");
    setInert(false);
    if (returnFocus) toggle.focus();
  }

  function isOpen() { return toggle.getAttribute("aria-expanded") === "true"; }

  if (toggle && menu) {
    toggle.addEventListener("click", function () {
      isOpen() ? closeMenu(false) : openMenu();
    });

    menu.addEventListener("click", function (e) {
      if (e.target.closest("a") && isOpen()) closeMenu(false);
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen()) return;
      if (e.key === "Escape") { closeMenu(true); return; }
      // 메뉴 열린 동안 포커스를 토글 버튼 + 메뉴 안에 가둠
      if (e.key === "Tab") {
        var items = [toggle].concat(Array.prototype.slice.call(menu.querySelectorAll("a, button")));
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    // 데스크톱 폭으로 전환되면 열린 상태를 초기화
    var onChange = function (e) { if (!e.matches && isOpen()) closeMenu(false); };
    if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", onChange);
    else if (mobileQuery.addListener) mobileQuery.addListener(onChange);
  }

  /* ---------- Header shadow on scroll ---------- */
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Reveal on scroll ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var targets = document.querySelectorAll(".section-head, .question-card, .service-group, .process-step, .about-copy, .about-card, .faq-list, .cta-inner");
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    targets.forEach(function (el) { el.classList.add("reveal"); io.observe(el); });
  }

  /* ---------- Hero video: 동작 줄이기 설정 존중 ---------- */
  var heroVideo = document.querySelector(".hero-video");
  if (heroVideo) {
    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var inView = true;
    var tryPlay = function () {
      if (motionQuery.matches || !inView) return;
      heroVideo.muted = true;
      // source의 media 조건은 로드 시점에만 평가되므로, 소스가 없으면 다시 로드
      if (!heroVideo.currentSrc) heroVideo.load();
      var p = heroVideo.play();
      if (p && p.catch) p.catch(function () { /* 자동재생 차단 시 포스터 유지 */ });
    };
    var syncVideo = function () {
      if (motionQuery.matches) {
        heroVideo.removeAttribute("autoplay");
        heroVideo.pause();
      } else {
        tryPlay();
      }
    };
    syncVideo();
    if (motionQuery.addEventListener) motionQuery.addEventListener("change", syncVideo);
    else if (motionQuery.addListener) motionQuery.addListener(syncVideo);

    // 화면 밖에서는 정지해 배터리·CPU 절약
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        inView = entries[0].isIntersecting;
        if (inView) tryPlay(); else heroVideo.pause();
      }).observe(heroVideo);
    }
  }

  /* ---------- Year ---------- */
  var year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());
})();
