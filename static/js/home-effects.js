/* Generated from scripts/. Edit the TypeScript source and run npm run build:js. */
"use strict";
(() => {
  // scripts/lib/dom.ts
  function onReady(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
      return;
    }
    callback();
  }

  // scripts/home-effects.ts
  function initHomeRevealEffects() {
    const revealTargets = Array.from(document.querySelectorAll(".reveal-on-scroll")).filter(
      (target) => !target.closest(".is-home") && !target.closest("[data-list-paginate='true']")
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
        threshold: 0.12
      }
    );
    revealTargets.forEach((target) => {
      observer.observe(target);
    });
  }
  onReady(() => {
    initHomeRevealEffects();
  });
})();
