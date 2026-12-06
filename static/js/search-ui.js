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

  // scripts/search-ui.ts
  function supportsDisplayTransition() {
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    const supported = getComputedStyle(probe).display === "block";
    probe.remove();
    return supported;
  }
  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.("overlay", "auto") && supportsDisplayTransition());
  }
  async function closeTopLayer(dialog) {
    if (!dialog.open) {
      return;
    }
    if (!supportsTopLayerExit()) {
      dialog.setAttribute("data-closing", "");
      const animations = dialog.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((animation) => animation.finished)),
          new Promise((resolve) => {
            window.setTimeout(resolve, 2e3);
          })
        ]);
      }
      if (!dialog.hasAttribute("data-closing")) {
        return;
      }
      dialog.removeAttribute("data-closing");
    }
    dialog.close();
  }
  function initSearchOverlay() {
    const searchDialog = document.getElementById("search-dialog");
    const searchForm = document.getElementById("search-dialog-form");
    const searchToggleLinks = document.querySelectorAll("[data-search-toggle='true']");
    const searchToggleCancel = document.getElementById("search-toggle-cancel");
    if (!(searchDialog instanceof HTMLDialogElement) || typeof searchDialog.showModal !== "function") {
      return;
    }
    if (!searchToggleLinks.length) {
      return;
    }
    const dialog = searchDialog;
    function openSearchDialog() {
      const drawer = document.getElementById("nav-drawer");
      if (drawer instanceof HTMLDialogElement && drawer.open) {
        drawer.addEventListener(
          "close",
          () => {
            if (!dialog.open) {
              dialog.showModal();
            }
          },
          { once: true }
        );
        drawer.dispatchEvent(new CustomEvent("nav-drawer-request-close"));
        return;
      }
      if (!dialog.open) {
        dialog.showModal();
      }
    }
    searchToggleLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        openSearchDialog();
      });
    });
    dialog.addEventListener("cancel", (event) => {
      if (supportsTopLayerExit()) {
        return;
      }
      event.preventDefault();
      void closeTopLayer(dialog);
    });
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (event) => {
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
      };
      dialog.addEventListener("pointerdown", (event) => {
        pressedOutside = outside(event);
      });
      dialog.addEventListener("pointerup", (event) => {
        if (pressedOutside && outside(event)) {
          void closeTopLayer(dialog);
        }
      });
    }
    searchToggleCancel?.addEventListener("click", () => {
      void closeTopLayer(dialog);
    });
    if (searchForm instanceof HTMLFormElement) {
      searchForm.addEventListener("submit", (event) => {
        if (!searchForm.checkValidity()) {
          event.preventDefault();
        }
      });
    }
  }
  onReady(initSearchOverlay);
})();
