if (document.documentElement.classList.contains("contact-page")) {
  const probe = document.createElement("div");
  probe.style.cssText = "position:absolute;top:-9999px;width:100px;height:100px;overflow:scroll";
  document.body.appendChild(probe);
  const sbw = probe.offsetWidth - probe.clientWidth;
  probe.remove();
  document.documentElement.style.setProperty("--sbw", sbw + "px");
}

const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canHover && !reduceMotion) {
  document.querySelectorAll(".project").forEach((project) => {
    const img = project.querySelector(".project__photo");

    project.addEventListener("pointermove", (e) => {
      const r = img.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      const y = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      const pull = r.width * 0.12;
      img.style.setProperty("--mx", `${x * pull}px`);
      img.style.setProperty("--my", `${y * pull}px`);
      img.style.setProperty("--rx", `${-y * 14}deg`);
      img.style.setProperty("--ry", `${x * 14}deg`);
    });

    project.addEventListener("pointerleave", () => {
      ["--mx", "--my", "--rx", "--ry"].forEach((v) => img.style.removeProperty(v));
    });
  });
}

const spyLinks = [...document.querySelectorAll('nav a[href^="#"]')]
  .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter((item) => item.section);

if (spyLinks.length) {
  const setActive = (id) => {
    spyLinks.forEach(({ link, section }) => {
      const on = section.id === id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
    { rootMargin: "-45% 0px -45% 0px" }
  );
  spyLinks.forEach(({ section }) => spy.observe(section));
}

const work = document.querySelector(".work");
if (work) {
  let settleTimer;
  const reveal = () => {
    work.classList.remove("is-resetting");
    work.classList.add("is-in");
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => work.classList.add("is-settled"), reduceMotion ? 0 : 1000);
  };
  const reset = () => {
    clearTimeout(settleTimer);
    work.classList.add("is-resetting");
    work.classList.remove("is-in", "is-settled");
  };
  if (reduceMotion || !("IntersectionObserver" in window)) reveal();
  else {
    new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.intersectionRatio >= 0.35) {
            if (!work.classList.contains("is-in")) reveal();
          } else if (!e.isIntersecting) reset();
        });
      },
      { threshold: [0, 0.35] }
    ).observe(work);
  }
}

const travel = document.querySelector(".work__travel");
const spot = document.querySelector(".reach__folder-spot");
if (work && travel && spot) {
  const back = travel.querySelector(".work__folder--back");
  const TILT = 10.4;
  let geo = null;

  const measure = () => {
    travel.style.transform = "none";
    const page = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height };
    };
    const b = page(back), s = page(spot), t = page(travel);
    const start = work.getBoundingClientRect().top + scrollY;
    const end = Math.min(
      document.querySelector(".reach").getBoundingClientRect().top + scrollY,
      document.documentElement.scrollHeight - innerHeight
    );
    geo = {
      ox: b.x - t.x + b.w / 2,
      oy: b.y - t.y + b.h / 2,
      dx: s.x + s.w / 2 - (b.x + b.w / 2),
      dy: s.y + s.h / 2 - (b.y + b.h / 2),
      sc: s.w / b.w,
      start,
      span: Math.max(1, end - start),
    };
    travel.style.transformOrigin = `${geo.ox}px ${geo.oy}px`;
    update();
  };

  const update = () => {
    if (!geo) return;
    const p = Math.min(1, Math.max(0, (scrollY - geo.start) / geo.span));
    const e = p * p * (3 - 2 * p);
    travel.style.transform =
      `translate(${geo.dx * e}px, ${geo.dy * e}px) rotate(${TILT * e}deg) scale(${1 + (geo.sc - 1) * e})`;
    work.style.setProperty("--sink", Math.min(1, p * 3).toFixed(3));
    work.classList.toggle("is-travelling", p > 0.01);
  };

  let ticking = false;
  addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  let measureQueued = false;
  const queueMeasure = () => {
    if (measureQueued) return;
    measureQueued = true;
    requestAnimationFrame(() => { measureQueued = false; measure(); });
  };
  addEventListener("resize", queueMeasure);
  addEventListener("load", queueMeasure);
  if ("ResizeObserver" in window) new ResizeObserver(queueMeasure).observe(document.body);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();
}

const typeTags = [...document.querySelectorAll(".hero-title__tag, .about__hello, .work__tag, .reach__tag")];
if (typeTags.length && !reduceMotion && "IntersectionObserver" in window) {
  const start = () => {
    typeTags.forEach((tag) => {
      const text = tag.textContent.trim();
      const size = parseFloat(getComputedStyle(tag).fontSize);
      tag.style.minWidth = `${tag.getBoundingClientRect().width / size}em`;
      tag.classList.add("is-typed-tag");
      tag.dataset.text = text;
      tag.textContent = "";
      const words = document.createElement("span");
      const caret = document.createElement("span");
      caret.className = "type-caret";
      tag.append(words, caret);
    });

    const type = (tag) => {
      const text = tag.dataset.text;
      const [words, caret] = tag.children;
      let i = 0;
      setTimeout(function next() {
        words.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(next, 70 + Math.random() * 60);
        else caret.classList.add("is-done");
      }, 350);
    };

    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        type(e.target);
      }),
      { threshold: 1 }
    );
    typeTags.forEach((tag) => seen.observe(tag));
  };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
}