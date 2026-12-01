This project was one designed where students were encouraged to use AI as a development tool for anything they were passionate about, as such I chose one to block AI resources and encourage users to do hands on learning themselves.

# Custom Site Blocker

A Firefox extension that blocks websites from a list you control, redirects you to a custom block page with a search bar that encourages research over AI answers, and can hide Google's AI Overviews.

## Features

- Block sites from an editable list (subdomains are blocked too)
- Add, remove, or temporarily disable individual sites
- Master switch to turn the blocker on or off
- Hide Google AI Overviews, using either Google's "Web" results view or by hiding the block in the page
- Block page with Web, News, and Scholar search modes

## Installing as a temporary add-on

This extension isn't published on the Firefox Add-ons store, so you load it manually as a temporary add-on.

### Requirements

- Desktop Firefox (a recent version is recommended; 140 or newer)

### Steps

1. **Download the project.** On this repository's page, click **Code → Download ZIP**, then unzip it. (Or clone it with `git clone`.)
2. **Open Firefox's debugging page.** Type `about:debugging` into the address bar and press Enter.
3. **Go to "This Firefox".** Click **This Firefox** in the left sidebar.
4. **Load the add-on.** Click **Load Temporary Add-on…**
5. **Select the manifest.** In the file picker, open the unzipped folder and select the **`manifest.json`** file, then click **Open**.
6. **Confirm it loaded.** "Custom Site Blocker" should appear under *Temporary Extensions*, and its icon will show in the toolbar.

### Trying it out

- Visit `chatgpt.com`, `claude.com`, or `grok.com` (the default blocklist). You should be redirected to the block page.
- Click the toolbar icon, or the gear on the block page, to open the settings.
- Search Google for anything to see the AI Overview setting in action.

## Important notes

- **Temporary add-ons are removed when Firefox closes.** You'll need to repeat steps 2 to 5 each time you restart Firefox.
- **Your settings are stored locally** in Firefox, so a blocklist you've edited is not changed by `blocklist.txt` after the first load. The file is only used to seed the list the first time the add-on is installed.
- If sites aren't being blocked, open `about:addons`, click the extension, open the **Permissions** tab, and make sure access to all websites is allowed.
- Don't move or delete the project folder while the add-on is loaded, as Firefox reads the files from that location.

## Settings

Open the settings page by clicking the toolbar icon.

| Setting | What it does |
| --- | --- |
| Blocker Active | Turns all site blocking on or off |
| Hide AI Overviews | Turns Google AI Overview removal on or off |
| Method: Web results view | Adds `udm=14` to Google searches so no AI Overview appears (most reliable) |
| Method: Hide in page | Loads the full results page and hides the AI Overview block (may need updates if Google changes its layout) |
| Blocked Sites | Add, disable, or delete sites from the blocklist |

## Project files

| File | Purpose |
| --- | --- |
| `manifest.json` | Extension configuration and permissions |
| `background.js` | Checks requests against the blocklist and handles Google redirects |
| `shared.js` | Default settings and domain cleanup, shared across scripts |
| `blocked.html` / `blocked.js` | The block page and its search bar |
| `options.html` / `options.js` | The settings page |
| `content-google.js` | Hides the AI Overview in the page |
| `blocklist.txt` | Default list of blocked sites |
| `icon.svg` | Extension icon |
