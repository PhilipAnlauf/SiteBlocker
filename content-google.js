// "Hide in page" mode: removes the AI Overview block from Google results.
// Google's class names are obfuscated, so we find the block by its localized heading.
(() => {
  const HIDDEN_ATTR = "data-sb-ai-hidden";
  const STYLE_ID = "sb-ai-hide-style";

  // Lowercase heading texts. Add more languages here if needed.
  const TITLES = new Set([
    "ai overview", "ai overviews",
    "ki-übersicht", "ki-übersichten",
    "aperçu ia", "aperçus ia", "aperçu généré par l'ia",
    "vista creada con ia", "información general creada con ia",
    "panoramica ai", "panoramica creata dall'ia",
    "visão geral criada por ia",
    "ai-overzicht",
    "ai による概要"
  ]);
  const CONTAINER_IDS = new Set(["rso", "res", "center_col", "search"]);

  let observer = null;
  let scheduled = false;

  // Walk up from the heading to the direct child of the results column.
  function findBlock(heading) {
    let el = heading;
    while (el.parentElement) {
      if (CONTAINER_IDS.has(el.parentElement.id)) return el;
      el = el.parentElement;
    }
    return null;
  }

  function scan() {
    scheduled = false;
    document.querySelectorAll("h1, h2, h3, [role='heading']").forEach(h => {
      if (!TITLES.has(h.textContent.trim().toLowerCase())) return;
      const block = findBlock(h);
      // Safety check: never hide a wrapper that holds the normal result list.
      if (!block || block.hasAttribute(HIDDEN_ATTR)) return;
      if (block.querySelectorAll("a h3").length > 3) return;
      block.setAttribute(HIDDEN_ATTR, "");
    });
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    setTimeout(scan, 100);
  }

  function start() {
    if (observer) return;
    if (!document.getElementById(STYLE_ID)) {
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `[${HIDDEN_ATTR}] { display: none !important; }`;
      document.documentElement.appendChild(style);
    }
    observer = new MutationObserver(scheduleScan);
    observer.observe(document.documentElement, { childList: true, subtree: true });
    scan();
  }

  function stop() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    document.getElementById(STYLE_ID)?.remove();
    document.querySelectorAll(`[${HIDDEN_ATTR}]`).forEach(el => el.removeAttribute(HIDDEN_ATTR));
  }

  async function apply() {
    const s = await loadSettings();
    if (s.hideAiOverviews && s.aiMethod === "hide") start();
    else stop();
  }

  browser.storage.onChanged.addListener((_changes, area) => {
    if (area === "local") apply();
  });
  apply();
})();
