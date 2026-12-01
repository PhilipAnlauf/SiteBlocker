const params = new URLSearchParams(window.location.search);
const site = params.get("site");
if (site) {
  document.getElementById("blocked-domain").textContent = site;
}

document.getElementById("settings-btn").addEventListener("click", () => {
  browser.runtime.openOptionsPage();
});

// Each mode builds a search URL from an already-encoded query.
const SEARCH_URLS = {
  web: (q) => `https://www.google.com/search?q=${q}`,
  news: (q) => `https://www.google.com/search?tbm=nws&q=${q}`,
  scholar: (q) => `https://scholar.google.com/scholar?q=${q}`
};

document.getElementById("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const query = document.getElementById("search-input").value.trim();
  if (!query) return;

  const mode = e.target.elements.mode.value;
  const buildUrl = SEARCH_URLS[mode] || SEARCH_URLS.web;
  window.location.href = buildUrl(encodeURIComponent(query));
});
