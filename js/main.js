(() => {
  "use strict";

  /* ---------- Öffnungszeiten (Europe/Berlin) ---------- */
  // 0 = Sonntag … 6 = Samstag; [öffnet, schließt] in Minuten
  const HOURS = {
    0: null,
    1: [540, 1140], 2: [540, 1140], 3: [540, 1140], 4: [540, 1140], 5: [540, 1140],
    6: [540, 1020],
  };
  const DAY_NAMES = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

  const berlinNow = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Berlin", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false,
    }).formatToParts(new Date());
    const get = (t) => parts.find((p) => p.type === t)?.value;
    const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { day, minutes: (+get("hour") % 24) * 60 + +get("minute") };
  };
  const fmt = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

  const nextOpening = (day, minutes) => {
    for (let i = 0; i < 8; i++) {
      const d = (day + i) % 7;
      const h = HOURS[d];
      if (h && (i > 0 || minutes < h[0])) {
        const when = i === 0 ? "heute" : i === 1 ? "morgen" : DAY_NAMES[d];
        return `${when} ab ${fmt(h[0])} Uhr`;
      }
    }
    return "";
  };

  const updateStatus = () => {
    const { day, minutes } = berlinNow();
    const h = HOURS[day];
    const open = !!h && minutes >= h[0] && minutes < h[1];

    document.querySelectorAll("[data-status]").forEach((el) => {
      el.classList.toggle("is-open", open);
      el.classList.toggle("is-closed", !open);
      const text = el.querySelector("[data-status-text]");
      if (text) {
        text.textContent = open
          ? `Jetzt geöffnet · bis ${fmt(h[1])} Uhr`
          : `Geschlossen · öffnet ${nextOpening(day, minutes)}`;
      }
    });

    document.querySelectorAll(".hours__table tr").forEach((tr) => {
      tr.classList.toggle("is-today", +tr.dataset.day === day);
    });
  };
  updateStatus();
  setInterval(updateStatus, 60_000);

  /* ---------- Navigation & Anruf-Leiste ---------- */
  const nav = document.getElementById("nav");
  const callbar = document.querySelector(".callbar");
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 40);
    callbar?.classList.toggle("is-visible", y > window.innerHeight * 0.6);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Hero-Video: nur abspielen, wenn sichtbar ---------- */
  const video = document.querySelector(".hero__video");
  if (video) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      video.removeAttribute("autoplay");
      video.pause();
    } else if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      }).observe(video);
    }
  }

  /* ---------- Scroll-Einblendungen ---------- */
  const targets = document.querySelectorAll(
    ".section__head, .intro__text, .intro__image, .service, .gallery__item, .team__text, .rating, .card, .map"
  );
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -10% 0px" });
    targets.forEach((el, i) => {
      el.classList.add("fade-in");
      el.style.transitionDelay = `${(i % 4) * 80}ms`;
      io.observe(el);
    });
  }

  /* ---------- Galerie-Lightbox ---------- */
  const box = document.querySelector("[data-lightbox]");
  if (box && typeof box.showModal === "function") {
    const img = box.querySelector("img");
    document.querySelectorAll(".gallery__item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const src = btn.querySelector("img");
        img.src = btn.dataset.full;
        img.alt = src.alt;
        box.showModal();
      });
    });
    box.addEventListener("click", (e) => {
      if (e.target === box || e.target.hasAttribute("data-lightbox-close")) box.close();
    });
  }

  /* ---------- Google Maps erst nach Zustimmung ---------- */
  const mapBtn = document.querySelector("[data-map-load]");
  mapBtn?.addEventListener("click", () => {
    const map = document.querySelector("[data-map]");
    const iframe = document.createElement("iframe");
    iframe.src = "https://www.google.com/maps?q=Erhan%27s+Friseursalon,+Hohe+Str.+41,+44139+Dortmund&output=embed";
    iframe.title = "Karte: Erhan's Barber, Hohe Str. 41, Dortmund";
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    map.replaceChildren(iframe);
  });

  /* ---------- Jahr im Footer ---------- */
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
