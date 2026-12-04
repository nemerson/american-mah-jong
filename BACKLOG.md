# Backlog

Pending work ordered roughly by priority. See `CLAUDE.md` for architecture context.

## Upcoming Enhancements

Phase 3 (**Internet play**, tunnel setup, and mid-game reconnection) is complete —
see Completed below. Remaining work is optional polish and enhancements:

- [x] **Individual tile set art redesigns** — upgraded Winds, Red/Green Dragons, and Soaps across all 10 tile sets with unique per-set art direction (`src/scene3d/tileFaces/`, `src/scene3d/chinoiserieTileFaces.ts`, `src/components/TileFace.tsx`):
  - [x] **Chinoiserie (`Painted Porcelain`)** — coiled Ming porcelain dragons, open key-scroll Soap, directional gilded compass Winds.
  - [x] **Palm Springs (`Resort Candy`)** — mod coiled resort dragons with beach-pearl, open aqua/coral breeze-block Soap, atomic boomerang directional Winds.
  - [x] **Storybook (`Woodblock Folk`)** — black-inked ukiyo-e folk dragons, open timber-carved Soap, octagonal wind-eddy directional Winds.
  - [x] **Classic Ivory (`ivory`)** — tournament coiled dragons, open cobalt key-fret Soap, 8-point nautical brass compass Winds.
  - [x] **Vintage Bakelite (`bakelite`)** — Art Deco angular winged dragons, stepped Deco corner Soap, Art Deco sunburst directional Winds.
  - [x] **Imperial Jade (`jade`)** — carved jade-relief dragons with bi-disc pearl, open jade-scroll Soap, pierced bi-disc ruyi Winds.
  - [x] **Onyx & Gold (`onyx`)** — 24K gold-rimmed imperial dragons on obsidian, gold-inlay Soap, celestial astrolabe directional Winds.
  - [x] **Rose Quartz (`rose`)** — fine-line botanical dragons, rose-gold filigree Soap with corner rosebuds, botanical weathervane Winds.
  - [x] **Neon Arcade (`neon`)** — glowing synth-tube cyber-dragons with plasma orb, double neon-tube Soap, glowing HUD radar vector Winds.
  - [x] **Watercolor Garden (`watercolor`)** — layered ink-wash dragons, translucent wash-bordered Soap, painted wind-wash brush arrow Winds.
- [x] **Unique suit art (Dots, Bams, Craks) for all 10 tile sets** — every tile set now has bespoke Dots (including 1-Dot), Bams (including 1-Bam), and Craks in both 3D canvas (`src/scene3d/tileFaces/boutiqueTileFaces.ts`, `src/scene3d/chinoiserieTileFaces.ts`, `src/scene3d/tileFaces/palmSpringsTileFaces.ts`, `src/scene3d/tileFaces/storybookTileFaces.ts`) and 2D SVG (`src/components/TileFace.tsx`):
  - [x] **Classic Ivory** — scalloped petal coin-wheel Dots, hourglass bamboo + fanned eye-feather Peacock 1-Bam, scholar-bar & vermilion chop-seal Craks.
  - [x] **Vintage Bakelite** — 1930s Art Deco sunburst Dots, fluted Deco column Bams + geometric Sunbird 1-Bam, stepped-bracket & brass-chevron Craks.
  - [x] **Imperial Jade** — pierced bi-disc Dots with archaic bosses, relief-carved jade rods + S-curved Phoenix 1-Bam, intaglio bevel & ruyi cloud-scroll Craks.
  - [x] **Onyx & Gold** — 24K gold celestial astrolabe Dots, gold-rimmed stalks with diamond nodes + spread-wing Firebird 1-Bam, gold-rimmed calligraphy & diamond filigree Craks.
  - [x] **Rose Quartz** — fine-line botanical rosette Dots, copperplate reeds with rosebud nodes + hovering Hummingbird 1-Bam, botanical vine-flourish Craks.
  - [x] **Neon Arcade** — glowing synthwave radar/vinyl Dots, segmented plasma rods + angular Cyber-Phoenix 1-Bam, neon-outlined calligraphy & circuit-trace Craks.
  - [x] **Watercolor Garden** — wet-on-wet layered blossom wash Dots, sumi brush-stroke bamboo + Watercolor Bluebird 1-Bam, wet-ink calligraphy & gold watercolor-splash Craks.
- [x] **Vibrant new mat designs & legacy mat cleanup** — retired the 7 legacy mats (`emerald`, `burgundy`, `midnight`, `walnut`, `teal`, `horse`, `deco`), kept the 3 showcase mats (`Garden Linen`, `Poolside Terracotta`, `Indigo Embroidered`), and added 6 vibrant new mats with full 3D tabletop + mat artwork, 2D CSS motifs, and Settings swatches (`src/theme/themes.ts`, `src/scene3d/buildTableEnvironment.ts`, `src/index.css`, `src/components/SettingsPanel.css`):
  - [x] **Amalfi Lemon Grove (`amalfi`)** — cobalt woven mat, white & lemon majolica tile border pips, corner citrus branches, warm Mediterranean limestone tabletop.
  - [x] **Miami Synthwave (`miami`)** — electric-violet mat, hot-pink & cyan laser grid + corner chevrons, sunset center ring, dark obsidian grid tabletop.
  - [x] **Kyoto Sakura Tea (`sakura`)** — blossom-pink woven mat, gold kintsugi branch lines, 5-petal sakura clusters & drifting petals, pale hinoki cypress wood tabletop.
  - [x] **Havana Botanical (`havana`)** — tropical emerald-lime mat, coral piping, layered corner palm/monstera fronds & hibiscus blooms, warm teak tabletop.
  - [x] **Marrakech Mosaic (`marrakech`)** — saffron-gold mat, turquoise & cobalt zellige tile border + 8-point mosaic corner stars, sun-baked terracotta stone tabletop.
  - [x] **Disco Berry Pop (`disco`)** — raspberry-magenta mat, tangerine & cream mod checkerboard inner frame + corner starbursts, blush berry-pop terrazzo tabletop.
- [x] **Return-to-Lobby / New Game screen** — added `LocalLobby` for solo play (playing card picker, custom card import/export, **Start New Game**), wired `← Lobby` + confirmation modal (with **Return to Lobby**, **Deal New Game**, and **Keep Playing**) and **Back to Lobby** on the end-of-hand screen across both single-player and multiplayer (`src/components/LocalLobby.tsx`, `src/App.tsx`, `src/components/Lobby.tsx`, `src/components/GameBoard.tsx`, `src/components/GameBoard.css`).
- [x] **Discard pile visibility revamp & latest-discard highlight** — widened the 3D mat discard arena (`9.75 × 5.35`) and replaced the 24-tile stacking grid with a 4-tier never-stacking adaptive grid (`9×4` → `11×5` → `13×6` → `14×7`, supporting 98+ flat visible discards), added an always-on pulsing gold 3D halo + elevation lift on the latest discard, a HUD **Last Discard** pill (mini preview + name + discarder, clickable when claimable), live **Dead Tile Match Radar** (hovering or selecting any tile highlights all matching copies in discards + tooltip discard count), and a **Discards: Order / By Suit** toggle across both 3D and 2D/mobile (`src/scene3d/TableSceneController.ts`, `src/scene3d/buildTableEnvironment.ts`, `src/scene3d/tileGeometry.ts`, `src/components/ThreeTableCanvas.tsx`, `src/components/GameBoard.tsx`, `src/components/GameBoard.css`).
- [x] **Bot joker swaps** — bots now detect and perform legal joker swaps on their turn (`decideBotJokerSwap` → `exchangeJoker` in `src/engine/gameClock.ts`) before checking for Mah Jongg or discarding, while protecting near-complete no-joker hands (`src/engine/bot.ts`, `src/engine/gameClock.ts`, `src/engine/bot.test.ts`).
- [x] **Mobile & iPad layout overhaul** — replaced overlapping floating mobile HUD with a strict zero-overlap 6-band vertical stack (`<= 639px` & portrait tablets `<= 900px`), made mobile action buttons context-aware on a single row, expanded the discard mat to fill the full middle band with touch scrolling, added a 1-tap `⇅ Sort` hand button, added 2D tabletop themes for all 6 new mats, and widened tablet 3D camera distance scaling (`src/components/GameBoard.tsx`, `src/components/GameBoard.css`, `src/components/SettingsPanel.css`, `src/index.css`, `src/scene3d/TableSceneController.ts`).
- [ ] **Bot difficulty settings** — add selectable bot difficulty tiers (*Casual* / *Standard* / *Shark*) in both `LocalLobby` and multiplayer `Lobby`, tuning discard safety, joker-assisted calling, dead-tile pivoting, and late-game defense (`src/engine/bot.ts`, `src/net/gameSession.ts`, `src/components/LocalLobby.tsx`, `src/components/Lobby.tsx`).
- [ ] **Optional "Best Matching Hands" helper** — surface the top 3–5 closest card hands
  in `WinningHandsReference` using `scoreVariantFit` as a toggleable beginner/practice aid.
- [x] **Richer bot play** — upgraded bot AI with dead-tile awareness & hand pivoting (`scoreVariantFit` viability + locked exposure checks), joker-assisted Pung/Kong/Quint calling (`chooseBotCallTiles`), discard safety scoring & late-game defensive play (`scoreDiscardSafety` / `decideBotDiscard`), and hand-aware Charleston courtesy counts & stop decisions (`src/engine/bot.ts`, `src/engine/handMatcher.ts`, `src/engine/calls.ts`, `src/net/gameSession.ts`, `src/engine/bot.test.ts`).

---

## Completed (for reference)

### Local custom card JSON loader ✅ (2026-12-02)
- **Runtime custom card registry & strict validator (`src/engine/cardData.ts`, `src/engine/customCardLoader.ts`, `src/types/mahjong.ts`)** — added `registerCustomCard`/`unregisterCustomCard`/`getAllCards`, strict schema + 14-tile hand validation (`validateCustomCard`, `parseCustomCardJson`) with built-in ID collision protection, `exportCardToJson` template export, and `localStorage` persistence (`amj-custom-cards`). Added `custom-cards/` to `.gitignore` so personal/third-party cards stay strictly local.
- **Single-player & multiplayer UI + room sync (`src/components/WinningHandsReference.tsx`, `src/components/GameBoard.tsx`, `src/components/Lobby.tsx`, `server/room.ts`, `server/lobby.ts`, `src/net/remoteTransport.ts`)** — added **+ Import JSON**, **↓ Export JSON**, and custom card removal in the Reference Card, plus **+ Import JSON** in the multiplayer Lobby; the server validates and scopes custom cards per room and broadcasts them in `LobbyState`/`PlayerView` so all players and bots use the host's custom card without needing the file locally.
- **Tests** — added `src/engine/customCardLoader.test.ts` and `server/room.test.ts` custom card sync coverage.

### Phase 3 — Internet play & mid-game reconnection ✅ (2026-12-01)
- **Seat-hold timeout, runtime bot takeover & room reaping (`src/net/gameSession.ts`, `server/room.ts`, `server/lobby.ts`)** — added `GameSession.promoteToBot(seat)` (flips `isBot`, unpauses if that seat held a pause, resolves waiting Charleston/call windows or nudges the clock on the seat's discard turn, and preserves promoted bot flags across `nextHand`/`reset`). Added a 90s reclaim timer (`DEFAULT_SEAT_HOLD_MS`) on mid-game disconnects: rejoining in time cancels the timer and emits both `lobby` (`started: true`) and `view` for fresh-tab handoff; timer expiry promotes the seat to a bot, clears its token so late rejoins are rejected, and disposes/reaps the room once no human seats remain connected or held.
- **Client persistence & auto-rejoin (`src/net/remoteTransport.ts`, `src/components/Lobby.tsx`)** — persisted `{ code, token }` to `sessionStorage`, auto-emitted `rejoin` on every socket `connect` (covering page refresh and Socket.IO auto-reconnect), cleared the token on intentional leave, game end, and failed rejoin (returning to the Home screen with the server error message), and re-armed persistence if players continue to a Next Hand.
- **Tunnel setup docs & tests (`MULTIPLAYER_PLAN.md`, `server/room.test.ts`, `src/net/gameSession.test.ts`)** — documented Cloudflare Tunnel, ngrok, and Tailscale Funnel hosting steps alongside `HOST`/`PORT`/`CORS_ORIGIN` env config, and added 11 unit tests covering bot promotion, seat-hold timeouts, multi-human room reaping, double-rejoin tab close, and `Lobby` rejoin errors (648 tests across 14 files).

### Chinoiserie porcelain depth, translucent Lucite & layout refinement ✅ (2026-12-01)
- **3D pillowed porcelain & translucent turquoise Lucite tiles (`src/components/Tile.css`, `src/components/TileFace.tsx`)** — added tall backlit sea-glass `.tile-top-lip` rims on standing rack tiles, pillowed ivory-cream ceramic glaze highlights, micro-emboss SVG `<filter>` fired ink look with transparent corner numerals, and chunky two-layer turquoise-over-porcelain discard/exposure blocks casting sunlit shadows.
- **Hero coral rack scaling, angled walls & medallions (`src/components/PlayerHand.css`, `src/components/GameBoard.css`)** — upsized desktop rack tiles (`clamp(42px, min(5.2vw, 8.8dvh), 84px)`), tightened rack spacing behind the brass pusher rod, inset and angled side opponent walls (`±12.5°`) to match the receding mat perspective with translucent turquoise backs and sunlit shadows, floated gold portrait medallions above sleek porcelain name pills, centered discards cleanly inside the scalloped dish, and thickened beveled porcelain action buttons.

### Chinoiserie Garden Party pre-rendered painted 3D vertical slice ✅ (2026-12-01)
- **Generated painted tabletop, two-layer coral rack & portrait assets (`public/assets/chinoiserie/`)** — produced an empty 1920×1080 sunlit 3D sage tabletop + stitched cream peony mat + empty scalloped porcelain dish (`table-backdrop.jpg`), studio-keyed transparent two-layer coral-pink translucent Lucite rack with solid gold brass pusher rod & turned finials (`rack-back.png` behind tiles, `rack-front.png` cradling tiles in front), and 256×256 painted opponent bust portraits (`avatar-across.jpg`, `avatar-left.jpg`, `avatar-right.jpg`).
- **Pre-rendered 3D compositing (`src/components/EnvironmentArt.tsx`, `src/components/PlayerHand.css`, `src/components/GameBoard.css`, `src/components/Tile.css`)** — wired `table-backdrop.jpg` edge-to-edge under Chinoiserie with angled two-tone standing opponent walls, gold-bezel portrait medallions, centered dish discards, porcelain tile highlights, and aspect-locked translucent rack alignment while keeping interactive Framer Motion tile dragging crisp and instant.

### Visual fidelity alignment with `redesign-concepts.md` ✅ (2026-12-01)
- **Independent 4-axis mix-and-match (`src/theme/themes.ts`, `src/theme/TileStyleContext.tsx`, `src/App.tsx`, `src/components/SettingsPanel.tsx`)** — added `UiSkinId` (`chinoiserie`, `palm-springs`, `storybook`, `classic`), `UiSkinContext`, `data-ui` on `.app-shell`, and a 4th **`UI & Rack`** tab in Settings so players can independently mix any tile set, mat, and UI/rack style (e.g. Palm Springs tiles on the Storybook mat without losing racks, avatars, or buttons).
- **Complete bespoke 42-face SVG tilesets (`src/components/TileFace.tsx`)** — upgraded every suit, wind, dragon, flower, and season across all three showcase sets (`ChinoiserieWillowOneDot`, `ChinoiserieBamStick`, calligraphic porcelain Craks/Winds, floral porcelain Flowers; `PalmSpringsSunburstOneDot`, striped retro Bams, candy-pop Craks, geometric shadowed Winds, palm/hibiscus/umbrella/pool-ring Flowers; `StorybookBamStick`, carved calligraphy Craks, woodblock crest Winds, plum/pine/moon/wave/lantern Flowers).
- **SVG 3D rack chassis, stitched Aqua/Terracotta mat & concept layout (`src/components/EnvironmentArt.tsx`, `src/components/PlayerHand.tsx`, `src/components/PlayerHand.css`, `src/components/GameBoard.tsx`, `src/components/GameBoard.css`)** — added dual-layer vector `<TileRackOverlay />` (`back` & `front`), glazed porcelain `<ChinoiserieDiscardDish />`, milled gold `<DealerCoin />`, aqua outer cloth binding on `PalmSpringsMatOverlay`, stronger `perspective: 920px` + `rotateX(25deg)` table stage, left/right side-flanked portrait medallions, marquee marigold `Hold` ring, gold `MAH JONG!` medallion, and parchment scroll `Reference Card`.

### True 3D perspective stage & sculpted physical racks ✅ (2026-12-01)
- **True 3D tilted mat stage (`src/index.css`, `src/components/GameBoard.tsx`, `src/components/GameBoard.css`)** — separated `.game-board` into a 3D perspective stage (`.table-perspective-stage` + `rotateX(23deg)` `.table-mat-surface` + `12px` `.table-mat-thickness`) sitting directly on the full-bleed sunlit tabletop (`chinoiserie`, `palm-springs`, `storybook`, and legacy), while keeping `.table-top-hud`, `.reference-btn`, `.reference-overlay`, `.end-overlay`, and `.human-player-area` completely upright and outside any 3D transform.
- **3D standing opponent walls & upright medallions (`src/components/GameBoard.css`)** — upgraded across and left/right opponent walls with 3D extruded tile backs resting on slim matching rack rails, counter-tilted `.opponent-header` pills, larger circular avatar badges, and clean flat responsive fallback on mobile (`<= 639px`) and short landscape (`<= 520px`).
- **Prominent sculpted 3D racks & thick tile slabs (`src/components/PlayerHand.tsx`, `src/components/PlayerHand.css`, `src/components/Tile.css`)** — added `.rack-side-left` and `.rack-side-right` end cheeks, wide extending wings, trapezoidal sloped `.rack-backwall`, protruding `22px` `.rack-front-lip`, gleaming brass rod + end brackets (`chinoiserie`), faceted sea-glass prisms (`palm-springs`), ornate brass corner L-brackets (`storybook`), and carved mahogany rack defaults for legacy themes, alongside chunky flat-lying discard/exposure tile slabs.

### 3D physical tabletop depth pass ✅ (2026-12-01)
- **Sunlit surrounding tabletop (`src/index.css`)** — widened desktop `.app-shell` mat margins with directional top-left warm sunlight, planked honey-oak wood grain (`storybook`), bright travertine stone (`palm-springs`), and painted sage parlor wood (`chinoiserie`), while keeping mobile (`<= 639px`) and short landscape (`<= 520px`) compact.
- **Laminated standing vs. flat-lying 3D tiles (`src/components/Tile.tsx`, `src/components/Tile.css`)** — added `.tile-top-lip` to render colored acrylic/lacquer top rims on upright rack tiles (including alternating orange/hot-pink on `palm-springs`) seated snugly inside the rack, and re-styled laid-down discarded/exposed tiles with straight vertical front thickness slabs and directional mat shadows.
- **Sculpted 3D racks (`src/components/PlayerHand.tsx`, `src/components/PlayerHand.css`)** — added `.rack-backwall` and `.rack-front-lip` layers inside `.player-hand-container` so tiles nest physically inside the coral-acrylic + brass-rod finial rack (`chinoiserie`), crystal-mint translucent rack (`palm-springs`), and honey-oak + brass corner-bracket rack (`storybook`).
- **Stitched thick mats, 3D opponent walls & discards (`src/components/GameBoard.css`)** — added stitched physical mat edges and deep table drop shadows, removed dark opponent rack boxes so upright 3D opponent tile walls stand directly on the mat, widened flat-lying discard spacing with subtle perspective angle and deeper porcelain/pool/walnut tray shadows, and added tactile `:active` 3D button press compression.

### Three full selectable environments ✅ (2026-12-01)
- **Full World Themes (`src/theme/themes.ts`, `src/theme/TileStyleContext.tsx`, `src/App.tsx`)** —
  added `ENVIRONMENTS` (`chinoiserie` default, `palm-springs`, `storybook`) pairing bespoke
  illustrated tilesets, woven mats, physical racks, opponent portrait medallions, and custom
  3D action buttons, while retaining custom mix-and-match across all mats and tiles in
  `SettingsPanel.tsx` (`Environments` / `Worlds | Tiles | Mats`).
- **Illustrated SVG Mats, Dishes & Portraits (`src/components/EnvironmentArt.tsx`)** —
  built `MatDecorationLayer`, `ChinoiserieDiscardDish`, and `OpponentAvatar` rendered via
  inline vector artwork: stitched cream linen with peony corners + scalloped porcelain dish
  (`Chinoiserie Garden Party`), terracotta mid-century geometric carpet + retro sunglasses
  portraits (`Palm Springs Resort Pop`), and gold-embroidered indigo linen + Owl/Badger/Red Panda
  portraits + mitered honey-oak discard tray (`Storybook Woodblock`).
- **Three Custom Illustrated Tilesets (`src/components/TileFace.tsx`, `src/components/Tile.css`, `src/components/PlayerHand.css`)** —
  created bespoke SVG tile families (floral rosettes, songbird 1-Bam, crowned Jester on
  turquoise porcelain; citrus dots, flamingo 1-Bam, coiled dragons, sunglasses sunburst on
  tangerine-pink candy acrylic; koi pond 1-Dot, flying crane 1-Bam, dragon masks, kitsune
  fox Joker on vermilion lacquer), laminated two-tone 3D tile undersides, and matching
  coral-acrylic+brass, clear-mint acrylic, and carved honey-oak racks.

### Pause & call-window timing fix ✅ (2026-12-01)
- **Unified 7-second call window & server-synced `✋ Hold (7s)` (`src/net/gameSession.ts`, `src/net/remoteTransport.ts`, `server/room.ts`, `src/components/GameBoard.tsx`)** —
  `RemoteTransport` and `LocalTransport` now share identical pause and call-timer behavior
  via `{ type: 'setPaused'; paused: boolean }` intents and `PlayerView.paused` / `pausedBySeat`:
  every opponent discard opens a full `7000` ms decision window (`HUMAN_CALL_WINDOW_MS`)
  with a live **`✋ Hold (Xs)` / `▶ Release Hold`** (`H`/`P`) button, and holding freezes
  both the local Electron and remote server clock cleanly until released or resolved.
- **2-joker calling & discard tray UX (`src/engine/calls.ts`, `src/components/GameBoard.tsx`)** —
  added `canCallDiscard`, enabled 2-joker one-click calling (`Call Pung (2 Jokers)`), cleared
  stale tile selections on new call windows, made the latest discard directly clickable,
  auto-scrolled the discard tray, and surfaced closer-seat priority feedback if a bot wins
  a contested call.
- **Reliable Pause/Resume (`src/engine/gameClock.ts`, `src/net/gameSession.ts`)** —
  `GameClock.stop()` snapshots remaining call-window time so resuming picks up from the
  exact millisecond left, and active table progression automatically clears any active hold.

### Visual overhaul & animations ✅ (2026-12-01)
- **Typography & Reference Card readability (`WinningHandsReference.tsx`, `WinningHandsReference.css`, `index.css`)** —
  upgraded typography to `Cinzel` (display headers), `JetBrains Mono` (tabular card patterns),
  and `Outfit` (UI), enlarged card rows/points into a `3 → 2 → 1` column layout on warm
  linen card stock, added a live hover/focus description footer, and added a persisted
  `A− / A / A+` card text-size toggle (`amj-card-scale`). Kept the overlay anchored to rows
  1–2 so the player's hand remains sharp and interactive beneath it.
- **Physical 3D tiles & sculpted rack (`Tile.tsx`, `Tile.css`, `PlayerHand.tsx`, `PlayerHand.css`)** —
  added multi-layer ceramic bevel highlights, inner rim contours, deeper ambient contact
  shadows, sculpted hardwood rack trim, staggered deal-in springs, and a brief newly-drawn
  tile highlight (`isNew`).
- **Luxury parlor table, chrome & animations (`GameBoard.tsx`, `GameBoard.css`, `SettingsPanel.css`, `Lobby.css`, `App.tsx`)** —
  added overhead table spotlight lighting and double-hairline inlaid trim, replaced the dashed
  discard box with a recessed brass-inlaid felt tray, upgraded seat plaques/East medallions/CTA
  buttons/settings/lobby to obsidian-and-brass parlor glass, and added `MotionConfig reducedMotion="user"`
  + `AnimatePresence` animations for discards, exposures, table event callouts, card drawer,
  and win celebration sparkles.

### Audio & multi-hand sessions ✅ (2026-12-01)
- **Procedural Web Audio engine (`src/audio/soundEngine.ts`)** — zero-dependency
  synthesized sounds for tile clicks, felt discards, Charleston/deal shuffles,
  exposure/joker-swap/call-ready chimes, Mahjong win fanfare, and wall games;
  persistent 1-click mute toggle (`🔊`/`🔇`) next to **Table & Tiles** in
  `SettingsPanel.tsx`.
- **Multi-hand sessions & scoring** — `handNumber`, cumulative `scores`, and
  `lastHandDelta` threaded through `GameState`, `PlayerView`, `GameSession`, and
  `viewFor`; zero-sum NMJL payout math (`calculateHandPayout`, `applyWin`: self-draw
  `2×` from all 3 opponents, discard win `2×` from discarder + `1×` from others,
  wall game `0`); automatic East rotation on `newGame` (`Next Hand`) and full session
  reset via `resetSession`.
- **Live HUD & Session Scoreboard** — live `E` (East) pills, cumulative seat scores,
  and `Hand #N` counter on the board plus an end-of-hand Session Scoreboard in
  `GameBoard.tsx`.

### Responsive desktop & mobile layout ✅ (2026-12-01)
- **Fluid tile sizing & `100dvh` shell** — `--tile-w`/`--tile-h`/`--tile-depth` CSS
  variables driven by `clamp()` across `Tile.css`, `PlayerHand.css`, and `GameBoard.css`
  (replacing fixed `60×80` tiles and `transform: scale(0.6)` wrappers); `100dvh` +
  `safe-area-inset` padding in `index.css`; `minWidth: 640, minHeight: 540` on the
  Electron `BrowserWindow`.
- **Responsive CSS Grid board & compact opponents** — converted `.game-board` to CSS Grid
  areas (`across`, `left`, `center`, `right`, `human`), replaced `transform: rotate()`
  side hands with narrow vertical mini-tile stacks, and reflowed `< 640px` phones into a
  3-seat compact top bar with a 2-row 7-column thumb-friendly hand (disabling single-axis
  Framer Motion drag on narrow screens).
- **Reference Card overlay & pinned target bar** — moved `WinningHandsReference` into a
  responsive 4→3→2→1-column modal/drawer (`Esc` / close button / backdrop click) with a
  compact 1-line pinned target bar above the player's hand.
- **Responsive SettingsPanel & scrollable Lobby** — fluid positioning and scrollable
  lobby container with single-column card picker on small screens.

### Custom Card Catalog & Card Selector ✅ (2026-12-01)
- **Replaced single card with 4 original gameplay cards** (`src/engine/cardData.ts`,
  `src/types/mahjong.ts`):
  - **Classic Competitive (`classic`)** — 50 hands across 9 sections including 369,
    Quints, Concealed (`C`) hands, and Singles & Pairs.
  - **Beginner Friendly (`beginner`)** — 24 compact, joker-friendly hands across 6
    sections with flexible suits and zero concealed traps.
  - **Blitz (`blitz`)** — 30 pung/kong-heavy hands across 6 sections with high overlap
    for fast calling and quick rounds.
  - **High Stakes (`high-stakes`)** — 32 high-payout hands across 7 sections featuring
    Quints, 3-suit locks, Concealed Vaults, and Master Singles & Pairs.
- **Engine, Bot, Net & Server plumbing** — threaded `cardId` through `GameState`,
  `initializeGame`, `PlayerView`, `LobbyState`, `GameSession`, `GameClock`, `calls.ts`,
  and `GameRoom`/`Lobby`. Updated `bot.ts` to read the active card and avoid calling
  exposures when chasing `concealed` hands.
- **Card Selector UI** — single-player card pills in `WinningHandsReference` (persisted
  to `localStorage`), `C` concealed badges + legend on the reference card, and a 2×2
  card picker in the multiplayer `Lobby` waiting room (`setCard` synced to all seats).
- **Tests** — expanded `cardData.test.ts` (with Quint joker support) plus `handMatcher`,
  `bot`, `calls`, `viewFor`, `localTransport`, and `room` tests (625 tests across 13
  files).

### Rules & edge-case fixes ✅ (2026-12-01)
- **Locked exposures & concealed (`C`) hand support** — `matchVariant` now validates
  `exposures` as locked 3–5 tile single-kind groups instead of pooling them with concealed
  tiles, preventing exposed pungs from splitting/merging across groups. `CardHand` gains an
  optional `concealed` flag enforced by `checkMahJong` (no exposures, self-draw only).
- **Charleston joker restriction** — `executeCharlestonPasses`, `GameSession.registerCharlestonPass`,
  and `GameBoard.handleTileClick` / `handleCharlestonPass` reject passing jokers in the
  Charleston (normal and courtesy phases), with deterministic non-joker test helpers.
- **Explicit tile selection on discard calls** — added `resolveCallTiles` and multi-tile
  (2–4) selection during the call window in `GameBoard` so players can explicitly call a
  Pung, Kong, or Quint (including joker-assisted combinations) while preserving one-click
  default calling.
- **Mid-game `newGame` guard** — `GameSession.applyIntent` ignores `newGame` intents
  unless `state.phase === 'end'`, preventing premature mid-hand resets in multiplayer.

### Phase 3 — Polish track ✅ (2026-06-20)
- **Synced countdown UI / `callWindowMs` plumbing** — `GameClock` tracks the
  call-window deadline (`callWindowRemainingMs()`), `GameSession` forwards it, and
  `viewFor(state, seat, callWindowMs?)` threads it into `PlayerView.callWindowMs`.
  Works in all three modes (clock in-browser for single-player, on the server for
  LAN/internet).
- **Call-window countdown timer** — depleting gold bar under the Call button, driven
  by `view.callWindowMs` (CSS depletion animation keyed per discard, so a new discard
  restarts it). Respects `prefers-reduced-motion`.
- **Joker-swap discoverability** — exposed jokers the player can swap (they hold the
  matching natural and it's their discard turn) get a gold glow + ⇄ badge, computed
  independent of selection across all four seats' exposures. The Swap button still
  completes the move once the natural is selected.
- **Lobby quality-of-life** — copy-to-clipboard on the join-code chip
  (`.lobby-code-display`, soft-fails on insecure origins); leave-room/back button for
  the host (disconnect frees the seat via the existing server handler); per-seat
  connection dot for human seats in the waiting room.
- **Bugfix — dev-mode single-player freeze on StrictMode remount.** Under `npm run dev`,
  single-player froze after the first Charleston pass: `LocalTransport` wired its
  session→UI link once in the constructor, and React StrictMode's dev double-mount ran
  `GameBoard`'s cleanup → `dispose()`, severing it permanently (and stopping the clock)
  with no re-arm on remount. Fixed by re-arming in `subscribe()` via an idempotent
  `connect()` + `GameSession.resume()`; `dispose()` nulls the link so `connect()`
  rebuilds it. Idempotent — production was never affected. Regression test in
  `localTransport.test.ts`. `RemoteTransport` checked and unaffected.

### Phase 0 — Decouple UI from engine ✅
`GameTransport` seam, `GameSession`, `LocalTransport`, `gameClock.ts` extraction,
`viewFor`, count-only opponent hands, `GameBoard` rewired to transport.

### Phase 1 — LAN server ✅
Express + Socket.IO server (`server/`), `RemoteTransport`, hidden-info filtering
server-side, `npm run server` / `npm run dev:server`.

### Phase 2 — Lobby + multi-human play ✅
Room registry with join codes, `Lobby.tsx` create/join UI, `StartResult` union,
`ensureEastOccupied`, multi-human Charleston sync, unified claim arbitration.

### Visual redesign ✅
- **Tile art (Stage 1):** artwork-driven SVG — proper pip clusters, bamboo canes with
  nodes/leaves, traditional 1-Bam bird, Chinese numeral craks, compass-rose winds,
  dragon accent rings, 4 flower blooms + 4 seasons, clear joker badge.
- **Tile sets (Stage 2):** 7 sets with distinct `TileArtStyle` drawing treatments
  (classic, engraved/jade, retro/Bakelite, inlay/onyx-gold, linework/rose quartz,
  neon glow, watercolor wash) via `TileStyleContext`. Each has its own tile back.
- **Mat motifs (Stage 3):** `--mat-motif` CSS layer on `.game-board::after`; 5 existing
  mats evolved (medallion, damask, stars, wood grain, waves); 2 new mats added
  (Year of the Horse, Art Deco Parlor).
- **Settings panel (Stage 4):** real `TileFace` previews per tile set (showing art
  style treatments); real mat motif swatches; Tiles/Table tab toggle.

### UX fixes ✅
- Active opponent label glows gold during draw/discard turns.
- Phase indicator uses plain language ("Your turn · Discard a tile", "Charleston 1 of 2
  · Pass Left", "Waiting for calls…") instead of raw enum names.
- `WinningHandsReference` moved from always-visible inline to a toggleable overlay via
  the Reference Card button (top-right corner of the board).
- Pass and Swap for Joker buttons always occupy their layout slot (visibility toggled)
  so the action row doesn't reflow during the call window.
- Global `:focus-visible` gold ring for keyboard navigation.
- `prefers-reduced-motion` media query suppresses all animations.

### Real Three.js 3D Tabletop & Tile Rebuild ✅
- Built `src/scene3d/` (`tileFaceTextures.ts`, `tileGeometry.ts`, `buildTableEnvironment.ts`,
  `buildTileRack.ts`, `TableSceneController.ts`) and lazy-loaded `<ThreeTableCanvas />`
  with code-split Vite chunks (`three`, `vendor`) for desktop viewports (`!isNarrow && WebGL`).
- Upgraded desktop Mah Jongg tiles to extruded two-layer 3D beveled porcelain +
  translucent Lucite/lacquer bodies (`MeshPhysicalMaterial` + `RoomEnvironment` PMREM
  reflections), sculpted 3D racks (coral Lucite + brass rod/finials, mint Lucite,
  carved honey-oak, mahogany), physical 3D standing opponent walls, 3D center discard
  trays (10-lobe scalloped ceramic dish, white-trim + milled Dealer coin, mitered oak),
  and real top-left sunlight shadow casting.
- Fixed the CSS `--tile-h` root-inheritance square-tile bug in `Tile.css` and
  `PlayerHand.css` so mobile (`<= 639px`), reference overlays, and 2D fallback tiles
  keep a strict `3:4` vertical Mah Jongg ratio.
- Redesigned Chinoiserie 3D tiles at `512×680` in a bespoke Ming Blue-and-White &
  Famille Rose porcelain aesthetic (`chinoiserieTileFaces.ts` — plum-blossom songbird 1
  Bam, jade bamboo canes with gold nodes, Ming cobalt Craks, scalloped lotus Dot
  medallions, key-scroll Soap frame, botanical Flowers with chop seals, and an open
  Chinoiserie silk folding-fan Joker), widened & reclined the 3D rack (`-0.58 rad`,
  `1.09×` hand scale), raised discard size (`0.86×`), flipped Left/Right opponent walls
  to show translucent Lucite backs, reshaped the scalloped dish into a roomier oval
  platter clear of compass marks, eliminated HUD overlaps, and added 3D board tile hover
  inspection tooltips.
- Redesigned all 10 3D tile sets at `512×680` with distinct custom artwork per set
  (`src/scene3d/tileFaces/`: Flamingo/Citrus/Cat-Eye Shades Palm Springs Resort Pop,
  Crane/Koi/Woodcut-Eddy/Kitsune-Fox Storybook Woodblock, Classic Peacock Ivory,
  Marbled Art Deco Bakelite, Pierced Bi-Disc Imperial Jade, 24K Gold-Leaf Onyx,
  Fine-Line Rose Quartz, Glowing Synth-Tube Neon Arcade, and Wash-Bloom Watercolor
  Garden), aligned tangerine-pink Palm Springs & vermilion Storybook 3D backs, and synced
  Settings picker swatches and hover inspection tooltips via `tileFacePreview.ts`.
