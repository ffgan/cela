import { onReady } from "./lib/dom";

function initHomeRevealEffects(): void {
  const revealTargets = Array.from(document.querySelectorAll<HTMLElement>(".reveal-on-scroll")).filter(
    (target) => !target.closest(".is-home") && !target.closest("[data-list-paginate='true']"),
  );
  if (!revealTargets.length) {
    return;
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion) {
    revealTargets.forEach((target) => {
      target.classList.add("is-visible");
    });
    return;
  }

  if (window.CSS?.supports?.("(animation-timeline: view()) and (animation-range: entry)")) {
    return;
  }

  revealTargets.forEach((target, index) => {
    target.style.setProperty("--reveal-delay", `${Math.min(index * 60, 360)}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.12,
    },
  );

  revealTargets.forEach((target) => {
    observer.observe(target);
  });
}

onReady(() => {
  initHomeRevealEffects();
});
