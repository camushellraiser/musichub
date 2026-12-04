# MusicHub
Personal Spotify dashboard for adults. Static GitHub Pages deployment; no build or client secret.

## Setup
1. Enable Pages: Settings → Pages → Deploy from a branch → main → / (root).
2. Open https://developer.spotify.com/dashboard and create an app with Web API selected.
3. Register exactly https://camushellraiser.github.io/musichub/ as Redirect URI.
4. Open the published site, enter the Client ID and authorize your own adult Spotify account. The client ID is public, not the client secret. Never commit passwords, secrets or tokens.

## v0.1
PKCE + state, session-only token storage and refresh, playback controls, top items, recent history, library, private playlist creation, track search, devices, official family-management links, responsive bilingual UI. No child account integration, activity database or derived listener statistics. API requests are on demand; Spotify quotas apply. The Family Center is an official-links panel, not a separate authenticated admin backend.

## Validation pending
Live OAuth/API testing requires a Spotify developer application and a Premium owner account. Pages must be enabled separately. SVG web icon included; iOS home screen icon and offline support not yet verified. Spotify policy: https://developer.spotify.com/policy

## v0.4 — Music Analytics
Open `analytics.html` from the navigation. Manually select your own unzipped Spotify Extended Streaming History audio JSON files. The standalone page has a content security policy blocking network requests and does not use OAuth or the Spotify API. Imported music records exist in memory only; a reload clears them. Do not mix basic and extended exports. Rankings sum recorded listening milliseconds and use UTC end timestamps; exact matching records are deduplicated heuristically. Synthetic tests cover totals, artist/year/date filters, skip flags, streaks, missing album metadata and duplicate input. Real export and iPhone UI testing remain pending.
