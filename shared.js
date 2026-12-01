// Shared by the background script, options page and content script.

const DEFAULTS = {
  sites: [],                // [{ domain: string, enabled: boolean }]
  blockerEnabled: true,
  hideAiOverviews: true,
  aiMethod: "web"           // "web" = force Google's Web results view, "hide" = hide the block in-page
};

async function loadSettings() {
  const stored = await browser.storage.local.get(Object.keys(DEFAULTS));
  return { ...DEFAULTS, ...stored };
}

// "https://www.Reddit.com/r/all" -> "reddit.com". Returns "" if it isn't a valid domain.
function normalizeDomain(input) {
  let s = String(input || "").trim().toLowerCase();
  if (!s) return "";
  if (!s.includes("://")) s = "http://" + s;
  try {
    const host = new URL(s).hostname.replace(/^www\./, "").replace(/\.$/, "");
    return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(host) ? host : "";
  } catch {
    return "";
  }
}
