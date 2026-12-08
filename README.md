# PocketGram

**Mobile Instagram, on your desktop.** A Manifest V3 Chrome extension that turns
`instagram.com` into a phone-style app: a narrow mobile column, bottom tab bar,
per-chat wallpapers with previews, liked-by profile chips, and a Reels
**Reels / Friends** mode.

Not affiliated with Instagram or Meta.

![Home feed](docs/home.png)

![DM with a chat theme](docs/dm-love.png)

![Chat theme preview](docs/theme-preview-art.png)

![Reels Friends](docs/reels-friends.png)

## What it does

| Mobile app behaviour | How PocketGram does it |
| --- | --- |
| Bottom tab bar (Home, Search, Reels, Create, Profile) | A real 5-tab bar that drives Instagram's own SPA navigation |
| Phone-width feed, no desktop sidebars | Hides the left rail, "Suggested for you" rail and footer, centers a 430 px column |
| Instagram top bar with messages/notifications | Injects a script wordmark + heart + messenger buttons |
| Story rings | Restyles the existing story tray into mobile rings |
| Per-chat wallpapers + bubble colors | A theme picker in every DM, seeded automatically per conversation |
| Likes show people's profiles | Avatar stack on every post; hover/tap a liker for a mini profile card; likes dialog becomes a bottom sheet |
| Reels / Friends tabs | A top tab switcher on Reels: normal Reels feed, or a Friends view with avatar cluster, friend-liked attribution, and reply bar |
| Theme preview before applying | Full-screen "Previewing …" screen with sample sent/received bubbles and Cancel / Apply |
| Artist / custom themes | Import your own artwork; it is stored locally and previewed with its own sent/received bubble colors |

## Install (Chrome / Brave / Edge)

1. Open `chrome://extensions` (or `brave://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and choose this folder (`PocketGram`).
4. Open <https://www.instagram.com/> and refresh.

The toolbar icon opens the settings popup. All five features can be toggled
independently, and changes apply live without a reload.

> Chrome no longer accepts `--load-extension` from the command line in branded
> builds. **Load unpacked** through the extensions page still works.

## Using chat themes

Open any DM. A palette button floats above the composer:

- **Themes** — wallpaper + bubble color (Auto, Love, Lollipop, Sunset, Ocean,
  Aurora, Lavender, Midnight, Peach, Mint, Cherry, Disco, Coffee, Forest, Bloom).
- **Colors & gradients** — bubble-only colors (Blue, Violet, Pink, Green, Amber,
  Graphite, Gradient), matching the app's separate section.
- **Auto** gives every conversation a deterministic wallpaper, so each chat looks
  different without any setup.
- Choices are stored per thread in `chrome.storage.sync` and survive reloads.

Instagram does not expose chat themes on the web, so the picker is a recreation:
the structure and named themes mirror the mobile app, but the exact theme artwork
is proprietary and not available to the web client. Palettes here are matched
approximations, not copied assets. The theme changes only your own view — it does
not notify the other person or change their app, unlike a real Instagram theme.

## Liked-by profiles

Each post's "Liked by …" line gets up to three avatar chips plus an `+N` chip.
Hover (or keyboard-focus) a chip for a profile card with avatar, full name,
follower count and bio. Clicking the chip opens the profile; the `+N` chip opens
Instagram's full likes list, restyled as a mobile bottom sheet.

Profile data comes from Instagram's own same-origin web endpoint
(`/api/v1/users/web_profile_info/`) using your existing session. Nothing is sent
to a third-party server. Results are cached in `sessionStorage` for 24 hours.
If the request is blocked or rate-limited, the chips fall back to gradient
initials — no broken UI.

## Reels / Friends

On `/reels/` PocketGram adds the mobile two-tab header: **Reels** and **Friends**
with the friend avatar cluster on the right.

- **Reels** keeps Instagram's normal feed.
- **Friends** switches into an immersive view: back arrow + "With friends", the
  friend avatars who liked the current reel, and a reply bar:
  `Reply to Kristine's Like…` with 😂 😍 😢 and a send button.
- Tapping the reply bar or an emoji finds the DM thread with that friend, opens
  it, prefills the reel link/reaction, and leaves it for you to press Send.
- The avatar cluster and friend attribution are built from the reel's likers
  intersected with the accounts you follow. Results are cached for 24 hours.
- **Limit:** Instagram's web client has no endpoint for "all reels a friend
  liked", so the Friends tab works on reels you actually open. It caches a
  friend-liked queue as you browse; it cannot clone Instagram's server-generated
  feed for reels you have never seen.

## Theme previews and imported artwork

Choosing any theme now opens a full-screen preview — wallpaper, sample outgoing
and incoming bubbles, timestamp, and **Cancel / Apply** — before anything is
saved to the thread.

The mobile app also has artist-collab themes. Meta does not expose that artwork
to the web, and this project does not copy it. Instead:

1. Open the theme sheet → **Your themes** → **Import art**.
2. Pick an image you own.
3. It is compressed locally (max 1400 px JPEG), previewed with the same sample
   conversation, and applied when you press **Apply**.
4. Imported art lives in `chrome.storage.local`; the `×` on a card removes it.

The demo screenshot uses an original placeholder illustration, not Meta's
Olivia Rodrigo artwork.

## How it is built

```
manifest.json          MV3 manifest (only the "storage" permission)
src/content.js         the whole client: routing, chrome injection, themes, likes
src/mobile.css         mobile shell + theme + sheet styling
popup/                 settings popup
icons/                 generated PNGs
test/harness-*.html    standalone Instagram-shaped fixtures for visual QA
scripts/make-icons.py  stdlib-only icon generator
scripts/build.py       reproducible ZIP + manifest/JS checks
```

Everything is additive: PocketGram adds classes and a handful of host nodes, and
never rewrites Instagram's React tree. If a selector stops matching after an
Instagram redesign, the feature degrades to the normal desktop UI instead of
breaking the page.

## Development / QA

```bash
node --check src/content.js
python3 scripts/build.py           # writes dist/PocketGram-1.0.0.zip
```

Visual fixtures:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --hide-scrollbars --window-size=1280,1000 \
  --screenshot=docs/home.png "file://$PWD/test/harness-home.html"

"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  --headless=new --hide-scrollbars --window-size=1280,1000 \
  --screenshot=docs/dm-love.png "file://$PWD/test/harness-dm.html?theme=love"
```

The fixtures emulate Instagram's desktop DOM (nav rail, suggestions rail, post
articles, likes section, DM composer/thread). They exist because visual QA on a
logged-in Instagram feed needs an account; the fixtures let the shell, chips,
wallpapers and sheets be checked deterministically.

## Known limits

- Instagram changes its DOM regularly; selectors are defensive but not immortal.
- Theme artwork is an approximation (see above).
- The extension never automates likes, follows, messages or scraping.
- Light mode is supported, but dark mode is the default look.

## License

MIT. "Instagram" and "Meta" are trademarks of Meta Platforms, Inc. This project
is not endorsed by or affiliated with Meta.
