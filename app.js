/* =========================================================
   Digital Workshop — app.js
   ========================================================= */
(function () {
  "use strict";

  /* =======================================================
     1) الإعدادات — عدّل من هنا وبس
     ======================================================= */
  const CONFIG = {
    phoneNumber:         "201203344649",
    ownerWhatsAppNumber: "201203344649",
    web3formsKey:        "YOUR_ACCESS_KEY", // ← مفتاحك من web3forms.com
    brand:               "Digital Workshop"
  };

  const WA_BASE = "https://wa.me/" + CONFIG.phoneNumber;

  const $  = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* =======================================================
     2) روابط الواتساب
     ======================================================= */
  function waLink(text) {
    return WA_BASE + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  function hydrateWhatsAppLinks() {
    $$("[data-wa]").forEach(function (el) {
      el.setAttribute("href", waLink(el.getAttribute("data-wa")));
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener");
    });
  }

  /* =======================================================
     3) خلفية الحوض (Canvas)
     ======================================================= */
  const ICONS = [
    /* restaurant — شوكة وسكينة */
    "M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z",
    /* local_cafe — كوب قهوة */
    "M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm0 5h-2V5h2v3zM4 19h16v2H4z",
    /* qr_code */
    "M3 11h8V3H3v8zm2-6h4v4H5V5zM3 21h8v-8H3v8zm2-6h4v4H5v-4zM13 3v8h8V3h-8zm6 6h-4V5h4v4zM13 13h2v2h-2zM15 15h2v2h-2zM13 17h2v2h-2zM17 17h2v2h-2zM19 15h2v2h-2zM15 13h2v2h-2zM17 13h2v2h-2zM19 13h2v2h-2z",
    /* location_on */
    "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
    /* shopping_cart */
    "M7 18c-1.1 0-1.99.9-1.99 2S5.9 22 7 22s2-.9 2-2-.9-2-2-2zM1 2v2h2l3.6 7.59-1.35 2.45c-.16.28-.25.61-.25.96 0 1.1.9 2 2 2h12v-2H7.42c-.14 0-.25-.11-.25-.25l.03-.12.9-1.63h7.45c.75 0 1.41-.41 1.75-1.03l3.58-6.49c.08-.14.12-.31.12-.48 0-.55-.45-1-1-1H5.21l-.94-2H1zm16 16c-1.1 0-1.99.9-1.99 2s.89 2 1.99 2 2-.9 2-2-.9-2-2-2z",
    /* star */
    "M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
    /* restaurant_menu */
    "M8.1 13.34l2.83-2.83L3.91 3.5c-1.56 1.56-1.56 4.09 0 5.66l4.19 4.18zm6.78-1.81c1.53.71 3.68.21 5.27-1.38 1.91-1.91 2.28-4.65.81-6.12-1.46-1.46-4.2-1.1-6.12.81-1.59 1.59-2.09 3.74-1.38 5.27L3.7 19.87l1.41 1.41L12 14.41l6.88 6.88 1.41-1.41L13.41 13l1.47-1.47z"
  ];

  const COLORS = ["#22d3ee", "#3b82f6", "#7dd3fc", "#a5b4fc"];

  const Tank = (function () {
    const canvas = $("#tank");
    if (!canvas) return {};

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return {};

    let W = 0, H = 0, dpr = 1;
    let particles = [];
    let rafId = null;
    let running = false;
    let lastTime = 0;
    let t = 0;
    let scrollSmooth = window.scrollY || 0;

    const pointer = { x: -9999, y: -9999, active: false };

    function makePaths() {
      return ICONS.map(function (d) { return new Path2D(d); });
    }
    const PATHS = makePaths();

    function particleCount() {
      const w = window.innerWidth;
      if (w < 640) return 7;
      if (w < 1024) return 11;
      return 16;
    }

    function seed() {
      particles = [];
      const n = particleCount();
      for (let i = 0; i < n; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.10,
          vy: (Math.random() - 0.5) * 0.10,
          baseRot: Math.random() * Math.PI * 2,
          phase: Math.random() * Math.PI * 2,
          sway: 0.05 + Math.random() * 0.06,
          swaySpeed: 0.0005 + Math.random() * 0.0009,
          depth: 0.015 + Math.random() * 0.045,
          size: 20 + Math.random() * 26,
          alpha: 0.035 + Math.random() * 0.05,
          path: PATHS[i % PATHS.length],
          color: COLORS[i % COLORS.length]
        });
      }
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";

      if (!particles.length) {
        seed();
      } else {
        particles.forEach(function (p) {
          p.x = Math.min(p.x, W);
          p.y = Math.min(p.y, H);
        });
      }
      if (reducedMotion.matches) renderFrame(0, true);
    }

    function step(dt) {
      const R = 200;
      const R2 = R * R;
      const scrollNow = window.scrollY || 0;
      scrollSmooth += (scrollNow - scrollSmooth) * 0.06;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        /* انسياب هادي */
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        /* تفاعل ناعم مع المؤشر */
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R2 && d2 > 1) {
            const d = Math.sqrt(d2);
            const force = (1 - d / R) * 0.6;
            p.x += (dx / d) * force * dt;
            p.y += (dy / d) * force * dt;
          }
        }

        /* التفاف هادي على الحدود */
        const m = 70;
        if (p.x < -m) p.x = W + m;
        else if (p.x > W + m) p.x = -m;
        if (p.y < -m) p.y = H + m;
        else if (p.y > H + m) p.y = -m;

        /* كبح خفيف يحافظ على الهدوء */
        p.vx *= 0.9995;
        p.vy *= 0.9995;
      }
    }

    function renderFrame(dt, staticDraw) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const span = H + 140;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const s = p.size / 24;

        /* حركة دوران ناعمة بدل اللف العشوائي */
        const rot = staticDraw
          ? p.baseRot
          : p.baseRot + Math.sin(t * p.swaySpeed + p.phase) * p.sway;

        /* بارالاكس خفيف مع التمرير */
        let py = p.y - scrollSmooth * p.depth;
        py = ((py + 70) % span + span) % span - 70;

        ctx.save();
        ctx.translate(p.x, py);
        ctx.rotate(rot);
        ctx.scale(s, s);
        ctx.translate(-12, -12);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fill(p.path);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      if (!staticDraw) rafId = requestAnimationFrame(loop);
    }

    function loop(now) {
      if (!running) return;
      const delta = Math.min(32, now - lastTime || 16);
      const dt = delta / 16.67;
      lastTime = now;
      t += delta;
      step(dt);
      renderFrame(dt, false);
    }

    function start() {
      if (running || reducedMotion.matches) return;
      running = true;
      lastTime = 0;
      rafId = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }

    /* --- الأحداث --- */
    window.addEventListener("resize", resize, { passive: true });

    window.addEventListener("pointermove", function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = e.pointerType !== "touch";
    }, { passive: true });

    window.addEventListener("pointerleave", function () { pointer.active = false; }, { passive: true });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });

    reducedMotion.addEventListener && reducedMotion.addEventListener("change", function () {
      if (reducedMotion.matches) { stop(); renderFrame(0, true); }
      else start();
    });

    resize();
    if (reducedMotion.matches) renderFrame(0, true);
    else start();

    return {};
  })();

  /* =======================================================
     4) شريط التنقل
     ======================================================= */
  const nav = $("#nav");
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  function onScrollNav() {
    if (!nav) return;
    nav.classList.toggle("is-stuck", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScrollNav, { passive: true });
  onScrollNav();

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
    });

    $$("a", navLinks).forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* =======================================================
     6) ظهور العناصر عند التمرير
     ======================================================= */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });

    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* =======================================================
     7) ميلان كارت الهيرو
     ======================================================= */
  (function () {
    const card = $("#tiltCard .menu-mock");
    if (!card) return;

    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!canHover || reducedMotion.matches) return;

    let raf = null;

    card.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "rotateY(" + (px * 14).toFixed(2) + "deg) rotateX(" + (-py * 14).toFixed(2) + "deg) translateZ(0)";
        raf = null;
      });
    });

    card.addEventListener("pointerleave", function () {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  })();

  /* =======================================================
     8) الأسئلة الشائعة
     ======================================================= */
  $$(".faq-item").forEach(function (item) {
    const btn = $(".faq-q", item);
    const panel = $(".faq-a", item);
    if (!btn || !panel) return;

    btn.addEventListener("click", function () {
      const isOpen = item.classList.contains("is-open");

      /* اقفل الباقي */
      $$(".faq-item.is-open").forEach(function (other) {
        if (other === item) return;
        other.classList.remove("is-open");
        const ob = $(".faq-q", other);
        const op = $(".faq-a", other);
        if (ob) ob.setAttribute("aria-expanded", "false");
        if (op) op.style.maxHeight = "0px";
      });

      if (isOpen) {
        item.classList.remove("is-open");
        btn.setAttribute("aria-expanded", "false");
        panel.style.maxHeight = "0px";
      } else {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
        panel.style.maxHeight = panel.scrollHeight + "px";
      }
    });
  });

  /* =======================================================
     9) نموذج التواصل
     ======================================================= */
  const form = $("#leadForm");
  const formStatus = $("#formStatus");
  const submitBtn = $("#submitBtn");

  function setStatus(msg, type) {
    if (!formStatus) return;
    formStatus.textContent = msg || "";
    formStatus.className = "form-status" + (type ? " " + type : "");
  }

  function buildLeadText(data) {
    return [
      "طلب منيو من موقع Digital Workshop",
      "الاسم: " + (data.name || "-"),
      "الموبايل: " + (data.phone || "-"),
      "المكان: " + (data.restaurant || "-"),
      "التفاصيل: " + (data.message || "-")
    ].join("\n");
  }

  if (form) {
    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      setStatus("");

      const fd = new FormData(form);
      const data = {
        name: (fd.get("name") || "").toString().trim(),
        phone: (fd.get("phone") || "").toString().trim(),
        restaurant: (fd.get("restaurant") || "").toString().trim(),
        message: (fd.get("message") || "").toString().trim()
      };

      if (data.name.length < 2) {
        setStatus("اكتب اسمك من فضلك.", "err");
        $("#fName").focus();
        return;
      }
      if (!/^0?1[0-9]{8,10}$/.test(data.phone.replace(/[\s-]/g, ""))) {
        setStatus("رقم الموبايل مش صحيح — اكتبه بالشكل 01xxxxxxxxx.", "err");
        $("#fPhone").focus();
        return;
      }

      const keyMissing = !CONFIG.web3formsKey || CONFIG.web3formsKey === "YOUR_ACCESS_KEY";

      if (keyMissing) {
        /* مفيش مفتاح لسه — نكمّل على واتساب بدل ما الطلب يضيع */
        setStatus("تمام! بنجهّز رسالتك على واتساب…", "ok");
        window.open(waLink(buildLeadText(data)), "_blank", "noopener");
        return;
      }

      submitBtn.classList.add("is-loading");
      const label = $(".btn-label", submitBtn);
      if (label) label.textContent = "بيتبعت…";
      setStatus("بنبعت بياناتك…");

      try {
        fd.append("access_key", CONFIG.web3formsKey);
        fd.append("subject", "طلب منيو جديد — " + (data.restaurant || data.name));
        fd.append("from_name", "Digital Workshop");
        fd.append("botcheck", "");

        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: fd
        });
        const json = await res.json();

        if (json && json.success) {
          form.reset();
          setStatus("وصلت! هنكلّمك في أقرب وقت. شكرًا لثقتك 🙌", "ok");
        } else {
          throw new Error((json && json.message) || "فشل الإرسال");
        }
      } catch (err) {
        setStatus("معلش، حصلت مشكلة. ابعتلنا على واتساب وهنرد عليك فورًا.", "err");
        window.setTimeout(function () {
          window.open(waLink(buildLeadText(data)), "_blank", "noopener");
        }, 900);
      } finally {
        submitBtn.classList.remove("is-loading");
        if (label) label.textContent = "ابعت وهنكلّمك";
      }
    });
  }

  /* =======================================================
     10) DW Gemini — المساعد الذكي
     ======================================================= */
  (function () {
    const fab = $("#geminiFab");
    const panel = $("#geminiPanel");
    const closeBtn = $("#geminiClose");
    const body = $("#gemBody");
    const chipsBox = $("#gemChips");
    const formEl = $("#gemForm");
    const input = $("#gemText");

    if (!fab || !panel || !body || !formEl || !input) return;

    /* --- تطبيع النص العربي --- */
    function normalize(str) {
      return (str || "")
        .toString()
        .toLowerCase()
        .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
        .replace(/[أإآٱ]/g, "ا")
        .replace(/ى/g, "ي")
        .replace(/ؤ/g, "و")
        .replace(/ئ/g, "ي")
        .replace(/ة/g, "ه")
        .replace(/[^\w\u0600-\u06FF\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const PRICES =
      "الباقات المتاحة:\n" +
      "• Basic — 1,500 ج.م: منيو QR حتى ٣٠ صنف + تصميم بهوية مطعمك + QR للطباعة.\n" +
      "• Pro — 3,500 ج.م: أصناف غير محدودة + عربي وإنجليزي + بانرات وعروض + تحديثات ٣ شهور.\n" +
      "• Premium — 7,000 ج.م: منيو 3D/AR + متجر طلب أونلاين + تقارير مشاهدات + دعم سنة.\n\n" +
      "الأسعار بتتظبط حسب حجم المنيو — قولّي عدد الأصناف وأنا أقولك الأدق.";

    const KB = [
      {
        keys: ["السعر", "سعر", "بكام", "بكم", "تكلفه", "فلوس", "باقه", "باقات", "package", "price", "cost", "offer", "عرض سعر", "كام"],
        answer: PRICES
      },
      {
        keys: ["3d", "3 d", "ثلاثي", "تلاتي", "مجسم", "دوران", "360", "ار", " ar ", "واقع معزز", "augmented"],
        answer:
          "المنيو ثلاثي الأبعاد بيخلّي الطبق يلف ٣٦٠° بتفاصيله، والعميل يقدر يعاينه بالواقع المعزز AR من كاميرا موبايله — يعني يشوف الطبق قدامه على الترابيزة قبل ما يطلبه.\n\n" +
          "متاح في باقة Premium، وبيزود متوسط الفاتورة لأنه بيخلّي الأكل يشهّي أكتر."
      },
      {
        keys: ["qr", "كيو ار", "كود", "باركود", "مسح", "scan", "رمز"],
        answer:
          "بنعمل كود QR بجودة طباعة عالية (SVG + PNG)، جاهز للطباعة على الاستاندات والملصقات أو على المنيو نفسه.\n\n" +
          "العميل بيمسحه بكاميرا موبايله، والمنيو بيفتح فورًا في المتصفح — بدون تحميل أي تطبيق."
      },
      {
        keys: ["مده", "وقت", "امتي", "كم يوم", "تسليم", "اسرع", "delivery", "time", "duration", "fast"],
        answer:
          "مدة التنفيذ من ٢ لـ ٥ أيام عمل حسب حجم المنيو والباقة.\n\n" +
          "Basic عادة ٢-٣ أيام، وPro وPremium ممكن توصل ٥ أيام حسب عدد الأصناف. ولو مستعجل، كلّمنا وهنشوف نقدر نضغط الجدول."
      },
      {
        keys: ["متجر", "متاجر", "اونلاين", "online", "ecommerce", "e commerce", "طلب", "اوردر", "order", "شوبيفاي", "shopify", "دفع اونلاين", "دليفري", "توصيل"],
        answer:
          "أيوه، بنعمل متجر إلكتروني لمطعمك أو كافيهك — العميل يطلب ويدفع أونلاين، وأنت تستقبل كل الطلبات في مكان واحد.\n\n" +
          "بيتبني كخدمة منفصلة أو كإضافة على باقة Premium، وبنربطه بالمنيو عشان العميل يطلب من نفس الشاشة."
      },
      {
        keys: ["تحديث", "تعديل", "اغير", "تغيير", "update", "edit", "سعر جديد", "خلص", "نفد"],
        answer:
          "التحديث بيحصل على نفس المنيو — تغيير السعر أو إضافة صنف بيظهر للعميل في ثواني، وبدون أي إعادة طباعة.\n\n" +
          "Basic: تحديث مجاني شهريًا. Pro وPremium: تحديثات غير محدودة."
      },
      {
        keys: ["دفع", "فودافون", "انستاباي", "instapay", "تحويل", "payment", "مقدم", "فيزا", "كاش"],
        answer:
          "الدفع: ٥٠٪ مقدم عند بدء الشغل و٥٠٪ عند التسليم.\n\n" +
          "بنقبل فودافون كاش، إنستاباي، وتحويل بنكي."
      },
      {
        keys: ["تجريبي", "ديمو", "demo", "trial", "عينة", "عينه", "جرب"],
        answer:
          "أكيد! بنعملك منيو تجريبي بجزء من أصنافك عشان تشوف الشكل والحركة قبل ما تدفع أي حاجة.\n\n" +
          "ابعتلي اسم المطعم و٣ أصناف وأنا أجهّزه."
      },
      {
        keys: ["واتساب", "whatsapp", "رقم", "تواصل", "اتصل", "كلم", "phone", "contact", "موبايل"],
        answer:
          "تقدر تتواصل معانا على واتساب بضغطة واحدة — الزرار تحت 👇\n\n" +
          "بنرد في نفس اليوم، ولو بعيد عن مواعيد الشغل بنرد أول الصبح.",
        wa: true
      },
      {
        keys: ["انجليزي", "لغه", "لغتين", "english", "ترجمه", "translate", "bilingual"],
        answer:
          "أيوه، المنيو بيطلع بنسختين: عربي وإنجليزي، والعميل بيبدّل بينهم بزرار واحد.\n\n" +
          "ده متاح في Pro وPremium — ومفيد جدًا للكافيهات والفنادق."
      },
      {
        keys: ["تقارير", "احصائيات", "stats", "reports", "مشاهدات", "بيانات", "analytics"],
        answer:
          "في باقة Premium بنسلّمك تقارير شهرية بأكتر الأطباق مشاهدة، وعدد فتح المنيو، والأوقات اللي الناس بتتصفح فيها.\n\n" +
          "البيانات دي بتخليك تعرف تعمل عرض على إيه بالظبط."
      },
      {
        keys: ["انترنت", "نت", "اوفلاين", "offline", "شبكه"],
        answer:
          "المنيو محتاج إنترنت أول مرة يفتح، بس بنفعّل تخزين مؤقت على الموبايل فبيفتح بسرعة بعد كده حتى لو الشبكة ضعيفة."
      },
      {
        keys: ["موبايل", "تطبيق", "app", "تحميل", "download", "اندرويد", "ايفون"],
        answer:
          "مفيش تطبيق ومفيش تحميل. العميل بيمسح الـ QR والمنيو بيفتح في المتصفح على طول — يشتغل على أندرويد وآيفون وأي موبايل."
      },
      {
        keys: ["اهلا", "هاي", "مرحبا", "سلام", "hello", "hi", "صباح", "مساء"],
        answer:
          "أهلًا بيك في Digital Workshop 👋\nأنا DW Gemini، مساعدك الذكي.\n\n" +
          "اسألني عن: الأسعار، المنيو ثلاثي الأبعاد، مدة التنفيذ، أو اطلب منيو تجريبي."
      },
      {
        keys: ["شكرا", "تسلم", "thanks", "thank"],
        answer: "العفو 🌟 لو حابب نبدأ، اضغط على زرار الواتساب وهنكلّمك على طول."
      }
    ];

    const FALLBACK =
      "السؤال ده محتاج حد من الفريق يجاوبك بدقة أكتر.\n\n" +
      "خلّيني أوصّلك على واتساب — بنرد في نفس اليوم 👇";

    const CHIPS = ["الباقات والأسعار", "المنيو 3D", "مدة التنفيذ", "منيو تجريبي"];

    function answerFor(text) {
      const q = " " + normalize(text) + " ";
      let best = null;
      let bestScore = 0;

      KB.forEach(function (entry) {
        let score = 0;
        entry.keys.forEach(function (k) {
          const key = normalize(k);
          if (!key) return;
          if (q.indexOf(" " + key + " ") !== -1) score += 3;
          else if (q.indexOf(key) !== -1) score += 1;
        });
        if (score > bestScore) { bestScore = score; best = entry; }
      });

      return best && bestScore > 0 ? best : null;
    }

    function addMessage(text, who, withWa) {
      const el = document.createElement("div");
      el.className = "msg " + (who === "user" ? "msg-user" : "msg-bot");
      el.textContent = text;

      if (withWa) {
        const a = document.createElement("a");
        a.className = "msg-wa";
        a.href = waLink("مرحبا، جاي من موقع Digital Workshop ومحتاج مساعدة");
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "افتح واتساب";
        el.appendChild(document.createElement("br"));
        el.appendChild(a);
      }

      body.appendChild(el);
      body.scrollTop = body.scrollHeight;
    }

    function addTyping() {
      const el = document.createElement("div");
      el.className = "msg msg-bot typing";
      el.innerHTML = "<span></span><span></span><span></span>";
      body.appendChild(el);
      body.scrollTop = body.scrollHeight;
      return el;
    }

    let busy = false;

    function respond(userText) {
      if (busy) return;
      busy = true;

      addMessage(userText, "user");
      const typing = addTyping();

      const match = answerFor(userText);

      window.setTimeout(function () {
        typing.remove();
        if (match) {
          addMessage(match.answer, "bot", !!match.wa);
        } else {
          addMessage(FALLBACK, "bot", true);
        }
        busy = false;
      }, 420 + Math.random() * 380);
    }

    function openPanel() {
      panel.classList.add("is-open");
      panel.setAttribute("aria-hidden", "false");
      fab.setAttribute("aria-expanded", "true");

      if (!body.children.length) {
        addMessage(
          "أهلًا بيك في Digital Workshop 👋\nأنا DW Gemini — مساعدك الذكي.\n\n" +
          "اسألني عن الأسعار، المنيو ثلاثي الأبعاد، أو مدة التنفيذ.",
          "bot"
        );
      }
      window.setTimeout(function () { input.focus(); }, 180);
    }

    function closePanel() {
      panel.classList.remove("is-open");
      panel.setAttribute("aria-hidden", "true");
      fab.setAttribute("aria-expanded", "false");
    }

    /* أزرار الاقتراحات */
    if (chipsBox) {
      CHIPS.forEach(function (label) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "gem-chip";
        b.textContent = label;
        b.addEventListener("click", function () { respond(label); });
        chipsBox.appendChild(b);
      });
    }

    fab.addEventListener("click", function () {
      if (panel.classList.contains("is-open")) closePanel();
      else openPanel();
    });

    if (closeBtn) closeBtn.addEventListener("click", closePanel);

    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      input.value = "";
      respond(value);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("is-open")) closePanel();
    });

    document.addEventListener("click", function (e) {
      if (!panel.classList.contains("is-open")) return;
      if (panel.contains(e.target) || fab.contains(e.target)) return;
      closePanel();
    });
  })();

  /* =======================================================
     11) السنة في الفوتر
     ======================================================= */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* =======================================================
     تشغيل
     ======================================================= */
  hydrateWhatsAppLinks();
})();
