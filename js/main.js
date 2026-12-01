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