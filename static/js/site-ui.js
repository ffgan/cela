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

  // scripts/lib/scheme.ts
  var EXPLICIT_SCHEME_KEY = "pref-scheme-choice";
  function normalizeScheme(value) {
    if (!value) {
      return null;
    }
    if (value === "light" || value === "catppuccin-latte") {
      return "light";
    }
    if (value === "dark" || value === "catppuccin-macchiato" || value === "rose-pine" || value === "nord") {
      return "dark";
    }
    return null;
  }
  function configuredDefault(value) {
    if (value === "dark" || value === "light") {
      return value;
    }
    return null;
  }
  function readExplicitScheme() {
    try {
      return normalizeScheme(localStorage.getItem(EXPLICIT_SCHEME_KEY));
    } catch {
      return null;
    }
  }
  function writeExplicitScheme(scheme) {
    try {
      localStorage.setItem(EXPLICIT_SCHEME_KEY, scheme);
    } catch {
    }
  }

  // scripts/site-ui.ts
  function dynamicColorApi() {
    const host = globalThis;
    const api = host.celaDynamic;
    if (!api || typeof api.apply !== "function") {
      return null;
    }
    return api;
  }
  function currentScheme() {
    return normalizeScheme(document.documentElement.getAttribute("data-scheme")) ?? "light";
  }
  function rememberChoice() {
    return document.body.dataset.rememberChoice === "true";
  }
  function watchMedia(query, listener) {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", listener);
      return;
    }
    const legacy = query;
    legacy.addListener?.(listener);
  }
  function initMenuScrollPersistence() {
    const menu = document.getElementById("menu");
    if (!menu) {
      return;
    }
    menu.scrollLeft = Number(localStorage.getItem("menu-scroll-position") || 0);
    const persist = () => {
      localStorage.setItem("menu-scroll-position", String(menu.scrollLeft));
    };
    if ("onscrollend" in window) {
      menu.addEventListener("scrollend", persist);
      return;
    }
    menu.addEventListener("scroll", persist, { passive: true });
  }
  function initTocSpy() {
    const toc = document.querySelector(".toc");
    if (!(toc instanceof HTMLElement)) {
      return;
    }
    const links = Array.from(toc.querySelectorAll("a[href^='#']"));
    const pairs = links.flatMap((link) => {
      const id = decodeURIComponent(link.getAttribute("href")?.slice(1) ?? "");
      const target = id ? document.getElementById(id) : null;
      if (!target) {
        return [];
      }
      if (!target.hasAttribute("tabindex")) {
        target.tabIndex = -1;
      }
      return [{ link, target }];
    });
    if (!pairs.length) {
      return;
    }
    function setCurrent(active) {
      for (const pair of pairs) {
        if (pair.link === active) {
          pair.link.setAttribute("aria-current", "location");
        } else {
          pair.link.removeAttribute("aria-current");
        }
      }
    }
    if (CSS.supports("scroll-target-group", "auto")) {
      const sync = () => {
        const current = toc.querySelector("a:target-current");
        setCurrent(current instanceof HTMLAnchorElement ? current : null);
      };
      sync();
      document.addEventListener("scrollend", sync);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((left, right) => right.intersectionRatio - left.intersectionRatio)[0];
        if (!visible) {
          return;
        }
        const match = pairs.find((pair) => pair.target === visible.target);
        if (!match) {
          return;
        }
        for (const pair of pairs) {
          pair.link.classList.toggle("target-current", pair.link === match.link);
        }
        setCurrent(match.link);
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: [0, 1] }
    );
    for (const pair of pairs) {
      observer.observe(pair.target);
    }
  }
  function initNavDrawer() {
    const drawer = document.getElementById("nav-drawer");
    const toggle = document.getElementById("nav-drawer-toggle");
    const sheet = document.getElementById("nav-drawer-sheet");
    const scroller = drawer?.querySelector(".nav-drawer-scroller") ?? null;
    const closeBtn = document.getElementById("nav-drawer-close");
    if (!drawer || !toggle || !sheet || !scroller || !("showModal" in drawer)) {
      return;
    }
    const dialog = drawer;
    const menuToggle = toggle;
    const drawerSheet = sheet;
    const drawerScroller = scroller;
    const mq = window.matchMedia("(max-width: 768px)");
    let ignoreObserver = true;
    let seenOpen = false;
    function isMobile() {
      return mq.matches;
    }
    function frames(count) {
      return new Promise((resolve) => {
        const step = (remaining) => {
          if (remaining <= 0) {
            resolve();
            return;
          }
          requestAnimationFrame(() => {
            step(remaining - 1);
          });
        };
        step(count);
      });
    }
    function setToggleState(open) {
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
      const openLabel = menuToggle.dataset.labelOpen || "Open menu";
      const closeLabel = menuToggle.dataset.labelClose || "Close menu";
      menuToggle.setAttribute("aria-label", open ? closeLabel : openLabel);
    }
    function onDrawerOpened() {
      setToggleState(true);
    }
    function onDrawerClosed() {
      setToggleState(false);
      if (dialog.open) {
        dialog.close();
      }
    }
    async function openDrawer() {
      if (!isMobile() || dialog.open) {
        return;
      }
      ignoreObserver = true;
      seenOpen = false;
      dialog.showModal();
      await frames(2);
      if (!CSS.supports("scroll-initial-target", "nearest")) {
        drawerScroller.scrollTo({ left: drawerScroller.offsetWidth, behavior: "instant" });
        await frames(2);
      }
      ignoreObserver = false;
      drawerScroller.scrollTo({ left: 0, behavior: "auto" });
    }
    function closeDrawer() {
      if (!dialog.open) {
        return;
      }
      ignoreObserver = false;
      const closedLeft = Math.max(drawerScroller.offsetWidth, drawerScroller.scrollWidth - drawerScroller.clientWidth);
      if (drawerScroller.scrollLeft >= closedLeft - 1) {
        seenOpen = false;
        onDrawerClosed();
        return;
      }
      drawerScroller.scrollTo({ left: closedLeft, behavior: "auto" });
    }
    const visibleThreshold = 1 / Math.max(window.innerWidth, 1);
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry || ignoreObserver) {
          return;
        }
        if (entry.intersectionRatio === 1) {
          seenOpen = true;
          onDrawerOpened();
        } else if (seenOpen && entry.intersectionRatio < visibleThreshold) {
          seenOpen = false;
          onDrawerClosed();
        }
      },
      { root: dialog, threshold: [visibleThreshold, 1] }
    );
    observer.observe(drawerSheet);
    if (!CSS.supports("animation-timeline: scroll()")) {
      drawerScroller.addEventListener(
        "scroll",
        () => {
          const width = drawerSheet.offsetWidth || 1;
          const ratio = 1 - drawerScroller.scrollLeft / width;
          dialog.style.setProperty("--drawer-backdrop", String(Math.min(1, Math.max(0, ratio))));
        },
        { passive: true }
      );
    }
    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      if (dialog.open) {
        closeDrawer();
      } else {
        void openDrawer();
      }
    });
    closeBtn?.addEventListener("click", closeDrawer);
    dialog.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Node) || !drawerSheet.contains(target)) {
        closeDrawer();
      }
    });
    dialog.addEventListener("cancel", (event) => {
      if (event.cancelable) {
        event.preventDefault();
        closeDrawer();
      }
    });
    dialog.addEventListener("nav-drawer-request-close", closeDrawer);
    dialog.querySelectorAll(".md-nav-item").forEach((link) => {
      link.addEventListener("click", () => {
        if (isMobile() && !link.hasAttribute("data-search-toggle")) {
          closeDrawer();
        }
      });
    });
    const onViewportChange = () => {
      if (!isMobile() && dialog.open) {
        ignoreObserver = true;
        seenOpen = false;
        dialog.close();
        setToggleState(false);
      }
    };
    watchMedia(mq, onViewportChange);
  }
  function syncThemeColor() {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      return;
    }
    const surface = getComputedStyle(document.body).backgroundColor;
    if (surface && surface !== "transparent" && surface !== "rgba(0, 0, 0, 0)") {
      meta.setAttribute("content", surface);
    }
  }
  function initTopLink() {
    const topLink = document.getElementById("top-link");
    if (!topLink) {
      return;
    }
    const link = topLink;
    link.addEventListener("focusout", (event) => {
      if (event.relatedTarget) {
        return;
      }
      if (getComputedStyle(link).visibility !== "hidden") {
        return;
      }
      const scroller = document.scrollingElement;
      if (!scroller) {
        return;
      }
      if (!scroller.hasAttribute("tabindex")) {
        scroller.setAttribute("tabindex", "-1");
      }
      if (scroller instanceof HTMLElement) {
        scroller.focus({ preventScroll: true });
      }
    });
    if (CSS.supports("container-type", "scroll-state")) {
      return;
    }
    function syncTopLink() {
      const shouldShow = window.scrollY > 0;
      link.classList.toggle("is-visible", shouldShow);
    }
    syncTopLink();
    window.addEventListener("scroll", syncTopLink, { passive: true });
  }
  function initSystemScheme() {
    let schemeLocked = rememberChoice() && readExplicitScheme() !== null;
    const colorQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const contrastQuery = window.matchMedia("(prefers-contrast: more)");
    const followDevice = () => {
      const pinned = configuredDefault(document.documentElement.dataset.defaultTheme);
      if (!schemeLocked && !pinned) {
        const next = colorQuery.matches ? "dark" : "light";
        if (currentScheme() !== next) {
          applyScheme(next);
          return;
        }
      }
      dynamicColorApi()?.apply(currentScheme());
      syncThemeColor();
    };
    watchMedia(colorQuery, followDevice);
    watchMedia(contrastQuery, followDevice);
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        followDevice();
      }
    });
    if (document.body.dataset.showThemeToggle !== "true") {
      return;
    }
    const toggle = document.getElementById("theme-toggle");
    if (!toggle) {
      return;
    }
    toggle.addEventListener("click", () => {
      const next = currentScheme() === "light" ? "dark" : "light";
      schemeLocked = true;
      applyScheme(next, true);
    });
  }
  function ancestor(node, depth) {
    let current = node;
    for (let step = 0; step < depth; step += 1) {
      current = current?.parentNode ?? null;
    }
    return current;
  }
  function iconFromTemplate(id) {
    const template = document.getElementById(id);
    if (!(template instanceof HTMLTemplateElement)) {
      return null;
    }
    const icon = template.content.firstElementChild;
    return icon ? icon.cloneNode(true) : null;
  }
  function markScrollableCode() {
    document.querySelectorAll(".post-content pre").forEach((pre) => {
      const code = pre.querySelector("code");
      const scroller = code && code.scrollWidth > code.clientWidth + 1 ? code : pre;
      if (scroller.scrollWidth <= scroller.clientWidth + 1) {
        return;
      }
      if (!scroller.hasAttribute("tabindex")) {
        scroller.tabIndex = 0;
      }
      if (!scroller.hasAttribute("role")) {
        scroller.setAttribute("role", "region");
      }
      if (!scroller.hasAttribute("aria-label")) {
        const zh = document.documentElement.lang.toLowerCase().startsWith("zh");
        scroller.setAttribute("aria-label", zh ? "\u4EE3\u7801" : "Code");
      }
    });
  }
  function initCodeCopyButtons() {
    markScrollableCode();
    if (document.body.dataset.showCodeCopyButtons !== "true") {
      return;
    }
    const zh = document.documentElement.lang.toLowerCase().startsWith("zh");
    const labelCopy = zh ? "\u590D\u5236\u4EE3\u7801" : "Copy code";
    const labelCopied = zh ? "\u5DF2\u590D\u5236" : "Copied";
    document.querySelectorAll("pre > code").forEach((codeBlock) => {
      const pre = codeBlock.parentElement;
      const container = pre?.parentElement ?? null;
      if (!pre || !container) {
        return;
      }
      const copyButton = document.createElement("button");
      copyButton.classList.add("copy-code");
      copyButton.type = "button";
      const initialIcon = iconFromTemplate("copy-icon");
      if (initialIcon) {
        copyButton.append(initialIcon);
      }
      copyButton.title = labelCopy;
      copyButton.setAttribute("aria-label", labelCopy);
      function showIcon(templateId, label) {
        const icon = iconFromTemplate(templateId);
        copyButton.replaceChildren();
        if (icon instanceof Node) {
          copyButton.append(icon);
        }
        copyButton.title = label;
        copyButton.setAttribute("aria-label", label);
      }
      function copyingDone() {
        showIcon("copied-icon", labelCopied);
        window.setTimeout(() => {
          showIcon("copy-icon", labelCopy);
        }, 2e3);
      }
      copyButton.addEventListener("click", () => {
        let content = codeBlock.textContent ?? "";
        const first = codeBlock.firstElementChild;
        if (first instanceof HTMLTableElement) {
          content = Array.from(first.getElementsByTagName("span")).map((span) => span.textContent ?? "").join("");
        }
        const finish = () => {
          copyingDone();
        };
        if ("clipboard" in navigator) {
          void navigator.clipboard.writeText(content).then(finish).catch(() => {
          });
          return;
        }
        const range = document.createRange();
        range.selectNodeContents(codeBlock);
        const selection = window.getSelection();
        if (!selection) {
          return;
        }
        selection.removeAllRanges();
        selection.addRange(range);
        try {
          document.execCommand("copy");
          finish();
        } catch {
        }
        selection.removeRange(range);
      });
      const table = ancestor(codeBlock, 5);
      if (container.classList.contains("highlight")) {
        container.appendChild(copyButton);
      } else if (container.parentNode?.firstChild === container) {
        return;
      } else if (table?.nodeName === "TABLE") {
        table.appendChild(copyButton);
      } else {
        pre.appendChild(copyButton);
      }
    });
  }
  function applyScheme(scheme, explicit = false) {
    const normalized = normalizeScheme(scheme) || "light";
    document.documentElement.setAttribute("data-scheme", normalized);
    const isDark = normalized === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    document.body.classList.toggle("dark", isDark);
    const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
    if (colorSchemeMeta) {
      colorSchemeMeta.setAttribute("content", normalized);
    }
    if (explicit && rememberChoice()) {
      writeExplicitScheme(normalized);
    }
    dynamicColorApi()?.apply(normalized);
    syncThemeColor();
  }
  function initDebugConsole() {
    if (document.documentElement.dataset.debug !== "true") {
      return;
    }
    console.log("Local Storage:");
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index);
      if (key) {
        console.log(key, localStorage.getItem(key));
      }
    }
  }
  onReady(() => {
    initDebugConsole();
    initMenuScrollPersistence();
    initNavDrawer();
    initTopLink();
    initSystemScheme();
    initCodeCopyButtons();
    initTocSpy();
    syncThemeColor();
  });
})();
