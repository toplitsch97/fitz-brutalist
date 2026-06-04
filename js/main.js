/* ============================================================
   FITZ INDUSTRIES — main.js
   GSAP 3 + ScrollTrigger + Lenis
   ============================================================ */
(function () {
  "use strict";

  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const COARSE = window.matchMedia("(hover: none),(pointer: coarse)").matches;

  /* ----- resolve background images relative to the document (robust on GH-Pages subpaths) ----- */
  document.querySelectorAll("[data-bg]").forEach((el) => {
    const url = new URL(el.dataset.bg, document.baseURI).href;
    el.style.backgroundImage = `url("${url}")`;
  });

  /* ============================================================
     GSAP + LENIS SETUP
     ============================================================ */
  gsap.registerPlugin(ScrollTrigger);
  let lenis;

  if (!REDUCED) {
    lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ============================================================
     MOBILE MENU
     ============================================================ */
  const toggle = document.getElementById("menuToggle");
  const menu = document.getElementById("mobileMenu");

  function setMenu(open) {
    toggle.classList.toggle("open", open);
    menu.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    menu.setAttribute("aria-hidden", !open);
    document.body.style.overflow = open ? "hidden" : "";
    toggle.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
  }
  toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => setMenu(false))
  );

  /* ----- smooth anchor scrolling ----- */
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (id === "#" || !document.querySelector(id)) return;
      e.preventDefault();
      const target = document.querySelector(id);
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.2 });
      else target.scrollIntoView();
    });
  });

  /* ============================================================
     CURSOR BLOCK
     ============================================================ */
  if (!COARSE && !REDUCED) {
    const cursor = document.querySelector(".cursor-block");
    let cx = window.innerWidth / 2,
      cy = window.innerHeight / 2,
      tx = cx,
      ty = cy;
    window.addEventListener("mousemove", (e) => {
      tx = e.clientX;
      ty = e.clientY;
    });
    gsap.ticker.add(() => {
      cx += (tx - cx) * 0.2;
      cy += (ty - cy) * 0.2;
      cursor.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
    });
    document
      .querySelectorAll("a,button,.company-row,.p-card,input,textarea")
      .forEach((el) => {
        el.addEventListener("mouseenter", () => cursor.classList.add("hover"));
        el.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
      });
  }

  /* ============================================================
     HERO TITLE SCRAMBLE / GLITCH
     ============================================================ */
  (function scrambleHero() {
    if (REDUCED) return;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*/<>";
    const els = document.querySelectorAll(".hero-title .scramble");

    function run(el, delay) {
      const final = el.dataset.text;
      let frame = 0;
      const total = final.length * 3 + 12;
      setTimeout(() => {
        const iv = setInterval(() => {
          let out = "";
          for (let i = 0; i < final.length; i++) {
            if (i < (frame - 6) / 3) out += final[i];
            else if (final[i] === " ") out += " ";
            else out += chars[Math.floor(Math.random() * chars.length)];
          }
          el.textContent = out;
          frame++;
          if (frame > total) {
            el.textContent = final;
            clearInterval(iv);
          }
        }, 40);
      }, delay);
    }
    els.forEach((el, i) => run(el, 200 + i * 350));

    // re-glitch on hover
    els.forEach((el) =>
      el.addEventListener("mouseenter", () => run(el, 0))
    );
  })();

  /* ============================================================
     HERO ENTRANCE
     ============================================================ */
  if (!REDUCED) {
    gsap.from(".hero-meta span", {
      y: 30,
      opacity: 0,
      stagger: 0.08,
      duration: 0.7,
      delay: 0.2,
      ease: "power3.out",
    });
    gsap.from(".hero-foot > *", {
      y: 40,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      delay: 0.9,
      ease: "power3.out",
    });
  }

  /* ============================================================
     MARQUEE LOOPS (companies + footer)
     ============================================================ */
  function marquee(trackSel, speed) {
    if (REDUCED) return;
    const track = document.querySelector(trackSel);
    if (!track) return;
    const first = track.children[0];
    const w = first.getBoundingClientRect().width;
    gsap.to(track, {
      x: -w,
      duration: w / speed,
      ease: "none",
      repeat: -1,
    });
  }
  window.addEventListener("load", () => {
    marquee(".marquee-track", 90);
    marquee(".footer-track", 70);
    ScrollTrigger.refresh();
  });

  /* ============================================================
     SCROLL REVEALS
     ============================================================ */
  if (!REDUCED) {
    // section labels
    gsap.utils.toArray(".section-label").forEach((el) => {
      gsap.from(el, {
        scrollTrigger: { trigger: el, start: "top 88%" },
        x: -30,
        opacity: 0,
        duration: 0.7,
        ease: "power3.out",
      });
    });

    // line masks (about + presence headlines)
    gsap.utils.toArray(".reveal-lines").forEach((h) => {
      const lines = h.querySelectorAll("span");
      gsap.set(lines, { yPercent: 110 });
      gsap.to(lines, {
        scrollTrigger: { trigger: h, start: "top 85%" },
        yPercent: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power4.out",
      });
    });

    // generic headlines
    gsap.utils
      .toArray(".companies-head,.contact-head,.foundation-head,.foundation-body,.foundation-quote,.presence-sub,.about-body")
      .forEach((el) => {
        gsap.from(el, {
          scrollTrigger: { trigger: el, start: "top 88%" },
          y: 50,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
        });
      });

    // company rows — hard precise reveal
    gsap.utils.toArray(".company-row").forEach((row) => {
      gsap.from(row, {
        scrollTrigger: { trigger: row, start: "top 92%" },
        clipPath: "inset(0 100% 0 0)",
        opacity: 0,
        duration: 0.7,
        ease: "power4.out",
      });
    });

    // presence cards
    gsap.utils.toArray(".p-card").forEach((card, i) => {
      gsap.from(card, {
        scrollTrigger: { trigger: card, start: "top 90%" },
        y: 60,
        opacity: 0,
        scale: 0.96,
        duration: 0.8,
        delay: (i % 4) * 0.05,
        ease: "power3.out",
      });
    });

    // contact form
    gsap.from(".contact-form", {
      scrollTrigger: { trigger: ".contact-form", start: "top 88%" },
      y: 50,
      opacity: 0,
      duration: 0.9,
      ease: "power3.out",
    });

    // foundation parallax
    gsap.to(".foundation", {
      scrollTrigger: {
        trigger: ".foundation",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
      backgroundPositionY: "30%",
      ease: "none",
    });
  }

  /* ============================================================
     STAT COUNTERS
     ============================================================ */
  gsap.utils.toArray(".stat-num").forEach((el) => {
    const target = +el.dataset.target;
    if (REDUCED) {
      el.textContent = target;
      return;
    }
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: el,
      start: "top 85%",
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v)).padStart(2, "0");
          },
        }),
    });
  });

  /* ============================================================
     COMPANY HOVER IMAGE PREVIEW (follows cursor)
     ============================================================ */
  if (!COARSE) {
    const preview = document.querySelector(".company-preview");
    const pImg = preview.querySelector("img");
    let px = 0,
      py = 0,
      cur = { x: 0, y: 0 };

    document.querySelectorAll(".company-row").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        pImg.src = row.dataset.img;
        preview.classList.add("show");
      });
      row.addEventListener("mouseleave", () =>
        preview.classList.remove("show")
      );
    });
    const list = document.querySelector(".company-list");
    if (list) {
      list.addEventListener("mousemove", (e) => {
        px = e.clientX;
        py = e.clientY;
      });
      gsap.ticker.add(() => {
        cur.x += (px - cur.x) * 0.15;
        cur.y += (py - cur.y) * 0.15;
        preview.style.left = cur.x + "px";
        preview.style.top = cur.y + "px";
      });
    }
  }
})();
