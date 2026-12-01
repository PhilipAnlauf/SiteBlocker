let state = { ...DEFAULTS };

async function refresh() {
  state = await loadSettings();
}

// Resolves once settings are loaded, so early requests never see an empty list
// (the background page can be suspended and restarted at any time).
const ready = refresh();

browser.storage.onChanged.addListener((_changes, area) => {
  if (area === "local") refresh();
});

function parseBlocklistText(text) {
  return text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line && !line.startsWith("#"))
    .map(normalizeDomain)
    .filter(Boolean)
    .map(domain => ({ domain, enabled: true }));
}

// Seed the default blocklist only when no list exists yet.
browser.runtime.onInstalled.addListener(async () => {
  const { sites } = await browser.storage.local.get("sites");
  if (sites) return;

  let seeded = [];
  try {
    const response = await fetch(browser.runtime.getURL("blocklist.txt"));
    seeded = parseBlocklistText(await response.text());
  } catch (err) {
    console.error("Failed to load blocklist.txt:", err);
  }
  await browser.storage.local.set({ sites: seeded });
});

function findBlockedSite(hostname) {
  const host = hostname.replace(/^www\./, "").replace(/\.$/, "");
  return state.sites.find(
    site => site.enabled && (host === site.domain || host.endsWith("." + site.domain))
  );
}

// A plain Google web search from any regional domain: /search?q=... with no tab selected.
const GOOGLE_HOST = /^(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?$/;
function isPlainGoogleSearch(url) {
  return (
    GOOGLE_HOST.test(url.hostname) &&
    url.pathname === "/search" &&
    url.searchParams.has("q") &&
    !url.searchParams.has("udm") &&
    !url.searchParams.has("tbm")
  );
}

browser.webRequest.onBeforeRequest.addListener(
  async (details) => {
    await ready;

    try {
      const url = new URL(details.url);

      if (state.blockerEnabled) {
        const match = findBlockedSite(url.hostname);
        if (match) {
          return {
            redirectUrl:
              browser.runtime.getURL("blocked.html") +
              `?site=${encodeURIComponent(match.domain)}`
          };
        }
      }

      // udm=14 is Google's "Web" view, which has no AI Overview.
      if (state.hideAiOverviews && state.aiMethod === "web" && isPlainGoogleSearch(url)) {
        url.searchParams.set("udm", "14");
        return { redirectUrl: url.toString() };
      }
    } catch (err) {
      console.error("Request check error:", err);
    }

    return {};
  },
  { urls: ["http://*/*", "https://*/*"], types: ["main_frame"] },
  ["blocking"]
);

browser.action.onClicked.addListener(() => {
  browser.runtime.openOptionsPage();
});
