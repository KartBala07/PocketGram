# Why PocketGram exists — mobile vs desktop Instagram

Research pass: 7 December 2026. Sources are public Instagram/Meta documentation and
platform comparisons; no Instagram theme artwork is included in this project.

## What the mobile app has that desktop web does not

| Area | Instagram mobile app | instagram.com desktop | PocketGram |
| --- | --- | --- | --- |
| Navigation | Bottom tab bar: Home, Search, Reels, Create, Profile | Left icon rail; right "Suggested for you" rail | 5-tab bottom bar; desktop rails hidden |
| Layout | One column, edge-to-edge media | Multi-column with persistent rails | Centered 430 px column |
| Stories | Story rings, full-screen viewer | Story tray when present; desktop viewer | Rings restyled; existing viewer kept |
| DM themes | Per-chat wallpaper + bubble colors, plus Colors & Gradients | **Not available on computers** | Per-thread wallpaper picker with both sections |
| Liking | Likes open a sheet with avatars/profiles | Likes open a modal list | Modal restyled as a mobile sheet; avatar chips added to posts |
| Activity | Mobile-only activity/insights per platform comparisons | Limited | Not in scope |

The Help Center is explicit for themes: *"This feature isn't available on
computers, but it is available on these devices"* (Android, iPhone, iPad).
That is the main gap this extension closes.

## How the mobile theme system actually works

- Themes are **per conversation**, chosen from the chat header (tap the person's
  or group's name → Theme).
- The picker has two kinds:
  - **Themes** — a designed wallpaper plus matching message bubble colors.
  - **Colors & Gradients** — changes bubble color but keeps a plain background.
- Meta has shipped named themes such as **Love**, **Lollipop**, and
  **Avatar: The Last Airbender**, and has discussed AI-generated themes.
- In the real app, changing a theme affects the conversation for both people and
  posts a "changed the theme" notice. A browser extension cannot do that: it can
  only restyle the local web client. PocketGram is therefore local-only.
- Instagram's web client receives no theme definitions, so exact artwork is not
  available to copy. PocketGram recreates the picker structure and the named
  themes with matched gradient palettes; it does **not** claim to ship Meta's
  original assets.

## Product decisions that follow from the research

1. **Two-section picker.** A single "theme" grid would miss the app's distinction
   between wallpapers and bubble-only colors. PocketGram renders **Themes** and
   **Colors & gradients** separately.
2. **Auto per chat.** The app requires a manual choice; PocketGram seeds an
   automatic wallpaper from the thread id so every conversation has a background
   out of the box, then remembers explicit choices per thread.
3. **Bottom navigation, not a phone bezel.** The goal is mobile behaviour: one
   column, thumb-reachable tabs, sheets from the bottom. No fake hardware.
4. **Likes as profiles.** The mobile likes sheet is avatar-first. PocketGram adds
   avatar chips directly to the feed and turns the desktop likes modal into a
   bottom sheet, with a hover/focus mini profile card.
5. **Defensive DOM work.** Instagram's class names are generated and unstable.
   PocketGram keys off ARIA roles, link shapes, geometry, and visible text, and
   always degrades to the normal desktop UI if a selector misses.

## Addendum — Reels Friends + theme preview screens (v1.1)

Two more mobile-only surfaces were added after the first pass:

**Reels / Friends.** Instagram began testing a two-tab Reels header — **Reels**
and **Friends** — plus a top-right cluster of friend profile pictures. Tapping
the cluster switches to a **"With friends"** stream containing reels your
friends liked. Inside that stream, tapping a friend's avatar shows whether they
liked the reel and offers a reply bar ("Reply to Kristine's Like…") with text
and emoji reactions.

- The feed itself is server-generated from friends' likes. Instagram's web
  client exposes no equivalent endpoint, so a web extension cannot reproduce
  unseen friend-liked reels. PocketGram therefore computes friend likes for the
  reel actually open (likers ∩ following), caches them, and builds a local
  friend-liked queue as the user browses.
- Replies are routed to the friend's existing DM thread with the reel link
  prefilled. Nothing is sent automatically.

**Theme preview.** The app's theme picker does not apply instantly: it opens a
full-screen preview ("Previewing Olivia Rodrigo") showing sample outgoing and
incoming bubbles, a timestamp, and **Cancel / Apply**. Themes with custom
wallpapers sit beside **Colors & Gradients**, which changes bubbles only.
Artist-collab themes (Olivia Rodrigo, etc.) use licensed artwork that is not in
the web client. PocketGram recreates the preview flow and provides a local
**Import art** slot for artwork the user owns; it does not ship Meta's assets.

Additional sources:

- Lifehacker — *Instagram Reels Is Now Broadcasting Your Likes to Your Friends*:
  <https://lifehacker.com/tech/instagram-is-making-it-easier-to-see-which-reels-your-friends-liked>
  (top-right bar, "With friends" feed of friend-liked reels).
- News Round The Clock — *Instagram Reels Now Shares Your Likes with Friends*:
  <https://newsroundtheclock.com/instagram-reels-now-shares-your-likes-with-friends/>
  (tap a profile picture to see their like and reply; text/emoji below the bar).

## Sources

- Instagram Help Center — *Choose a theme for your chat on Instagram*:
  <https://help.instagram.com/918640712797462> (themes unavailable on computers;
  available on Android/iPhone/iPad).
- Meta Newsroom — *Edit Your Messages, Pin Your Chats and More Instagram DM
  Updates* (March 2024): <https://about.fb.com/news/2024/03/instagram-dm-updates/>
  (themes including Love, Lollipop, Avatar; tap chat name → themes).
- Tech Junkie — *How to Change the Theme of Instagram DMs* (May 2023):
  <https://social.techjunkie.com/how-to-change-background-instagram-dms/>
  (Themes vs Colors & Gradients; per-conversation; both parties affected).
- go2share — *Instagram Direct Message Theme* (August 2025):
  <https://www.go2share.net/article/instagram-direct-message-theme>
  (~15 themes, theme-change notice, AI theme creation).
- StoriesFly — *Instagram Web vs App — Feature Differences Explained* (2025):
  <https://storiesfly.com/blog/instagram-web-vs-app-differences>
  (mobile-only creation/activity features; web browsing strengths).
- uCompares — *Instagram Dark Mode for DMs and Chat Themes*:
  <https://ucompares.com/social-media/instagram/dark-mode-dms-chat-themes/>
  (themes are per-conversation and change background/message appearance).
