(() => {
  const section = document.querySelector(".pscroll");
  if (!section) return;

  const scene = section.querySelector(".pscene");
  const title = section.querySelector(".ptitle");
  const folders = [...section.querySelectorAll(".pfolder")];
  const hint = section.querySelector(".phint");
  const N = folders.length;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const STEPS = N - 1 + 0.6;
  section.style.setProperty("--steps", STEPS + 1);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  let L;
  function layout() {
    const W = scene.clientWidth;
    const H = scene.clientHeight;
    const navH = document.querySelector(".site-header")?.getBoundingClientRect().height || 0;
    const portrait = W / H < 0.8;

    const px = portrait ? W / 1000 : Math.min(W / 1440, H / 1024);
    const contactW = portrait ? Math.min(W * 0.92, 520) : 790 * px;
    const tw = contactW * (300 / 790) * (1300 / 500);
    title.style.setProperty("--u", contactW / 790 + "px");
    const titleTop = navH + (portrait ? 6 : 0);
    title.style.setProperty("--tw", tw + "px");
    title.style.top = titleTop + "px";

    const oldTh = Math.min(H * (portrait ? 0.13 : 0.2), 230);
    const oldTw = Math.min(oldTh * 1300 / 470, W * 0.92);
    const top = titleTop + (oldTw * 470 / 1300) * 0.82;
    const bottom = H - (portrait ? 48 : 40);
    let fh = (bottom - top) / 1.2;
    let fw = fh * 1000 / 770;
    const maxW = Math.min(W * (portrait ? 0.94 : 0.62), 900);
    if (fw > maxW) { fw = maxW; fh = fw * 770 / 1000; }

    const step = fh * 0.05;
    const used = fh + step * (N - 1);
    const stackTop = bottom - fh - Math.max(0, (bottom - top - used) / 2);

    folders.forEach((f) => f.style.setProperty("--fw", fw + "px"));
    L = { W, H, fw, fh, x: (W - fw) / 2, y: stackTop, step };
  }

  function render() {
    if (!L) return;
    const rect = section.getBoundingClientRect();
    let p = clamp(-rect.top / L.H, 0, STEPS);
    if (reduce) p = Math.round(p);

    folders.forEach((f, i) => {
      const enter = i === 0 ? 1 : ease(clamp(p - (i - 1) - 0.1, 0, 0.85) / 0.85);
      const fromY = L.H - L.y + 40;
      const depth = clamp(p - i, 0, N - 1 - i);
      const d = depth;
      const y = L.y + (1 - enter) * fromY - d * L.step;
      const s = 1 - d * 0.035;
      f.style.transform = `translate3d(${L.x}px, ${y}px, 0) scale(${s})`;
      f.style.zIndex = 10 + i;
      f.style.visibility = enter <= 0.001 ? "hidden" : "visible";
      f.classList.toggle("is-behind", depth > 0.5);
    });

    if (hint) hint.style.opacity = p > 0.15 ? 0 : 0.8;
  }

  let jumping = null;
  function jumpTo(i) {
    const start = window.scrollY;
    const target = section.offsetTop + i * L.H;
    const t0 = performance.now();
    const dur = reduce ? 0 : 450;
    cancelAnimationFrame(jumping);
    const stepFn = (now) => {
      const t = dur ? clamp((now - t0) / dur) : 1;
      window.scrollTo({ top: start + (target - start) * ease(t), behavior: "instant" });
      if (t < 1) jumping = requestAnimationFrame(stepFn);
    };
    jumping = requestAnimationFrame(stepFn);
  }
  folders.forEach((f, i) => {
    f.querySelector(".pfolder__tab").addEventListener("click", () => jumpTo(i));
  });

  layout();
  render();
  window.addEventListener("resize", () => { layout(); render(); });
  let queued = false;
  window.addEventListener("scroll", () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; render(); });
  }, { passive: true });
  document.fonts?.ready.then(() => { layout(); render(); });
})();