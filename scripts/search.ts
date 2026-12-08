import { eventNode, onReady } from "./lib/dom";
import {
  docsFromIndex,
  documentMatches,
  normalizeTerm,
  resultHref,
  summaryOf,
  type SearchDoc,
} from "./lib/search-index";

function debounce(func: () => void, wait: number): () => void {
  let timeoutId = 0;
  return () => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(func, wait);
  };
}

function textNodes(root: HTMLElement): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current instanceof Text) {
      nodes.push(current);
    }
    current = walker.nextNode();
  }
  return nodes;
}

function matchRanges(root: HTMLElement, terms: readonly string[]): Range[] {
  const ranges: Range[] = [];
  for (const node of textNodes(root)) {
    const text = node.data.toLowerCase();
    for (const term of terms) {
      let from = 0;
      while (from < text.length) {
        const at = text.indexOf(term, from);
        if (at < 0) {
          break;
        }
        const range = new Range();
        range.setStart(node, at);
        range.setEnd(node, at + term.length);
        ranges.push(range);
        from = at + term.length;
      }
    }
  }
  return ranges;
}

function clearSearchHighlight(): void {
  CSS.highlights?.delete("search-results");
}

function highlightMatches(root: HTMLElement, terms: readonly string[]): void {
  if (!terms.length) {
    clearSearchHighlight();
    return;
  }
  if (CSS.highlights) {
    const ranges = matchRanges(root, terms);
    CSS.highlights.delete("search-results");
    if (ranges.length) {
      CSS.highlights.set("search-results", new Highlight(...ranges));
    }
    return;
  }
  for (const node of textNodes(root)) {
    const text = node.data;
    const lower = text.toLowerCase();
    const marks: Array<{ at: number; term: string }> = [];
    for (const term of terms) {
      let from = 0;
      while (from < lower.length) {
        const at = lower.indexOf(term, from);
        if (at < 0) {
          break;
        }
        marks.push({ at, term });
        from = at + term.length;
      }
    }
    if (!marks.length) {
      continue;
    }
    marks.sort((left, right) => left.at - right.at);
    const fragment = document.createDocumentFragment();
    let last = 0;
    for (const mark of marks) {
      if (mark.at < last) {
        continue;
      }
      fragment.append(text.slice(last, mark.at));
      const hit = document.createElement("mark");
      hit.className = "search-hit";
      hit.textContent = text.slice(mark.at, mark.at + mark.term.length);
      fragment.append(hit);
      last = mark.at + mark.term.length;
    }
    fragment.append(text.slice(last));
    node.replaceWith(fragment);
  }
}

function renderResult(doc: SearchDoc, ref: string): HTMLElement | null {
  const href = resultHref(ref, window.location.href);
  if (!href) {
    return null;
  }
  const title = doc.title || ref;
  const article = document.createElement("article");
  article.className = "post-entry";

  const header = document.createElement("header");
  header.className = "entry-header";
  const heading = document.createElement("h3");
  heading.append(document.createTextNode(title), document.createTextNode("\u00a0»"));
  header.append(heading);
  article.append(header);

  const summary = summaryOf(doc);
  if (summary) {
    const content = document.createElement("div");
    content.className = "entry-content";
    const paragraph = document.createElement("p");
    paragraph.textContent = summary;
    content.append(paragraph);
    article.append(content);
  }

  const link = document.createElement("a");
  link.className = "entry-link";
  link.href = href;
  link.setAttribute("aria-label", title);
  article.append(link);
  return article;
}

function initSearch(): void {
  const searchIndexJsonUrl = document.body.dataset.searchIndexJsonUrl;
  const searchIndexJsUrl = document.body.dataset.searchIndexJsUrl;
  const input = document.getElementById("searchInput");
  const resultsList = document.getElementById("searchResults");
  if (
    !(input instanceof HTMLInputElement) ||
    !resultsList ||
    !searchIndexJsonUrl ||
    !searchIndexJsUrl
  ) {
    return;
  }

  const maxItems = 10;
  let currentTerm = "";
  let indexPromise: Promise<SearchDoc[]> | null = null;

  function initIndex(): Promise<SearchDoc[]> {
    if (!indexPromise) {
      indexPromise = loadIndex();
    }
    return indexPromise;
  }

  const initialQuery = new URLSearchParams(window.location.search).get("q")?.trim() ?? "";

  async function loadIndex(): Promise<SearchDoc[]> {
    const urgent = initialQuery.length > 0;
    const init: RequestInit | undefined = urgent ? undefined : { priority: "low" };
    try {
      const jsonResponse = await fetch(searchIndexJsonUrl ?? "", init);
      if (
        jsonResponse.ok &&
        jsonResponse.headers.get("content-type")?.includes("application/json")
      ) {
        const docs = docsFromIndex(await jsonResponse.json());
        if (docs.length) {
          return docs;
        }
      }
    } catch {
      // Fall back to the JS index format below.
    }

    try {
      const jsResponse = await fetch(searchIndexJsUrl ?? "", init);
      const text = await jsResponse.text();
      const prefix = "window.searchIndex = ";
      if (text.startsWith(prefix)) {
        return docsFromIndex(JSON.parse(text.slice(prefix.length)) as unknown);
      }
    } catch (err) {
      console.error("Failed to load search index", err);
    }
    return [];
  }

  function clearResults(): void {
    clearSearchHighlight();
    resultsList?.replaceChildren();
    if (resultsList) {
      resultsList.style.display = "none";
    }
  }

  async function performSearch(term: string): Promise<void> {
    if (!resultsList) {
      return;
    }
    if (!term) {
      clearResults();
      return;
    }
    const docs = await initIndex();
    const terms = normalizeTerm(term);
    const results: HTMLElement[] = [];

    for (const doc of docs) {
      if (!documentMatches(doc, terms)) {
        continue;
      }
      const ref = doc.permalink || doc.url;
      if (!ref) {
        continue;
      }
      const card = renderResult(doc, ref);
      if (card) {
        results.push(card);
      }
      if (results.length >= maxItems) {
        break;
      }
    }

    if (!results.length) {
      clearResults();
      return;
    }
    resultsList.style.display = "block";
    resultsList.replaceChildren(...results);
    highlightMatches(resultsList, terms);
  }

  const debounced = debounce(() => {
    const term = input.value.trim();
    if (term === currentTerm) {
      return;
    }
    currentTerm = term;
    void performSearch(term);
  }, 150);

  input.addEventListener("input", debounced);

  window.addEventListener("click", (event) => {
    const target = eventNode(event);
    if (
      resultsList.style.display === "block" &&
      target !== null &&
      !resultsList.contains(target) &&
      target !== input
    ) {
      resultsList.style.display = "none";
    }
  });

  if (initialQuery) {
    input.value = initialQuery;
    currentTerm = "";
    void performSearch(initialQuery);
  }
}

onReady(initSearch);
