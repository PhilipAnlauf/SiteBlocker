const $ = (id) => document.getElementById(id);
const masterToggle = $("master-toggle");
const aiToggle = $("ai-toggle");
const aiMethod = $("ai-method");
const aiHint = $("ai-method-hint");
const siteListEl = $("site-list");
const domainInput = $("new-domain-input");
const addBtn = $("add-domain-btn");
const errorEl = $("add-error");

const METHOD_HINTS = {
  web: "Most reliable. Opens searches in Google's \"Web\" view, which has no AI Overview (also drops some rich result panels).",
  hide: "Keeps the full results page and hides the AI Overview block. May need updates if Google changes its layout."
};

const TRASH_ICON = `
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    <line x1="10" y1="11" x2="10" y2="17"></line>
    <line x1="14" y1="11" x2="14" y2="17"></line>
  </svg>`;

// Always read the latest list from storage before modifying it,
// so edits from another tab are never overwritten.
async function updateSites(fn) {
  const { sites = [] } = await browser.storage.local.get("sites");
  await browser.storage.local.set({ sites: fn(sites) });
}

function buildRow(site) {
  const row = document.createElement("div");
  row.className = "row";

  const label = document.createElement("span");
  label.textContent = site.domain;
  label.style.fontWeight = "500";

  const controls = document.createElement("div");
  controls.className = "controls";

  const switchLabel = document.createElement("label");
  switchLabel.className = "switch";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = site.enabled;
  checkbox.setAttribute("aria-label", `Block ${site.domain}`);
  checkbox.addEventListener("change", () =>
    updateSites(sites => sites.map(s => s.domain === site.domain ? { ...s, enabled: checkbox.checked } : s))
  );
  const slider = document.createElement("span");
  slider.className = "slider";
  switchLabel.append(checkbox, slider);

  const deleteBtn = document.createElement("button");
  deleteBtn.className = "delete-btn";
  deleteBtn.title = "Delete site";
  deleteBtn.setAttribute("aria-label", `Delete ${site.domain}`);
  deleteBtn.innerHTML = TRASH_ICON;
  deleteBtn.addEventListener("click", () =>
    updateSites(sites => sites.filter(s => s.domain !== site.domain))
  );

  controls.append(switchLabel, deleteBtn);
  row.append(label, controls);
  return row;
}

async function render() {
  const s = await loadSettings();

  masterToggle.checked = s.blockerEnabled;
  aiToggle.checked = s.hideAiOverviews;
  aiMethod.value = s.aiMethod;
  aiMethod.disabled = !s.hideAiOverviews;
  aiHint.textContent = METHOD_HINTS[s.aiMethod] || "";

  siteListEl.replaceChildren();
  if (s.sites.length === 0) {
    const empty = document.createElement("p");
    empty.className = "hint";
    empty.textContent = "No sites in blocklist.";
    siteListEl.appendChild(empty);
    return;
  }
  s.sites.forEach(site => siteListEl.appendChild(buildRow(site)));
}

async function handleAddDomain() {
  errorEl.textContent = "";
  const domain = normalizeDomain(domainInput.value);
  if (!domain) {
    errorEl.textContent = "Enter a valid domain, e.g. instagram.com";
    return;
  }

  const { sites = [] } = await browser.storage.local.get("sites");
  if (sites.some(s => s.domain === domain)) {
    errorEl.textContent = "This site is already in your blocklist.";
    return;
  }

  await browser.storage.local.set({ sites: [...sites, { domain, enabled: true }] });
  domainInput.value = "";
}

addBtn.addEventListener("click", handleAddDomain);
domainInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleAddDomain();
});

masterToggle.addEventListener("change", () =>
  browser.storage.local.set({ blockerEnabled: masterToggle.checked })
);
aiToggle.addEventListener("change", () =>
  browser.storage.local.set({ hideAiOverviews: aiToggle.checked })
);
aiMethod.addEventListener("change", () =>
  browser.storage.local.set({ aiMethod: aiMethod.value })
);

// Re-render whenever storage changes (including from other tabs).
browser.storage.onChanged.addListener((_changes, area) => {
  if (area === "local") render();
});

render();
