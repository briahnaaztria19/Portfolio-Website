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