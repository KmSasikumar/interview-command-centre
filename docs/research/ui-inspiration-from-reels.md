# UI inspiration from saved reels — research note

1 Dec 2026 · Interview Command Centre (native Android, Kotlin + Jetpack Compose, Material 3)

## How this was found

Scanned the owner's Instagram saved posts (@sasi_kumar234) with the
Instagram CLI: 698 of 881 saved posts reached before the feed returned no
further pages. 475 posts matched broad design keywords; the ones below are
the posts that actually name a UI/design website or tool. Gists below are
paraphrases, not captions.

## Candidate sites named in the reels

### 1. 21st.dev — https://21st.dev
- **From:** two reels — one walking through four sites for modern web
  components/templates, another showing UI blocks from 21st.dev lifting the
  look of vibe-coded apps.
- **What it is (verified live 1 Dec):** open registry/marketplace of 12,000+
  crafted React components, blocks, templates, themes, shaders and icons,
  built on shadcn/ui + Tailwind conventions. Every item has a live preview
  and a copy-prompt / shadcn install command for Claude Code, Cursor, Codex
  or Lovable.
- **Cost:** free to browse the whole library and open any component live;
  2 prompt/install copies a day and 5 Design Bug Bot reviews free, no card.
  Paid from $6/mo billed yearly for unlimited copies.
- **Fit for ICC:** the broadest free visual reference in the reels. The code
  is React, not Compose, but the visual language transfers directly —
  spacing, hierarchy, cards, chips, toggles, lists, onboarding and settings
  patterns. Best single source for making the six screens feel designed.

### 2. Libraries.dev — https://libraries.dev
- **From:** the "3 secret websites top designers use" reel (its #1 pick).
- **What it is (verified live 1 Dec):** seven crafted React UI effect
  libraries — border beam, thinking orbs, gooey shapes, voice glow, liquid
  metal, image loader, distortion waves, bot avatars, magnetic UI. Each has
  a live playground and a copy-prompt for a coding agent.
- **Cost:** five core libraries MIT-licensed and free on npm; Pro unlocks
  the Studio for deeper customization. Beam and Orb also ship SwiftUI and
  React Native versions; the rest are React-only.
- **Fit for ICC:** best for signature moments, not layouts — e.g. a glowing
  border on the "interview today" card, or thinking orbs for AI states.
  Effects only; it will not fix a plain screen structure on its own.

### 3. ui.shadcn.com — https://ui.shadcn.com
- **From:** a Telugu tutorial reel listing five sites for building UI
  components with AI help.
- **What it is:** the shadcn/ui component system — accessible, copy-paste
  React + Tailwind components with consistent tokens and clean defaults.
- **Cost:** free, open source.
- **Fit for ICC:** the steady option — consistent, polished primitives
  (buttons, cards, dialogs, switches, tabs) that translate cleanly into
  Material 3 equivalents. Less flash than 21st.dev, more discipline.

### 4. ScrollTide — https://www.scrolltide.co/templates
- **From:** the "3 secret websites" reel (its #3 pick).
- **What it is (verified live 1 Dec):** library of cinematic scroll-driven
  website prompts and templates — heroes, landing pages, 3D sites — for
  Claude/Cursor/v0, in React/Vite/Next.js + Tailwind/Framer/GSAP/Three.js.
  149 templates, 107 components, 24 sections, 14 UI screens, 55 shaders.
- **Cost:** 7 templates free; the rest Premium — $39/mo, $144/yr or
  $299 lifetime.
- **Fit for ICC:** weakest of the three. Spectacular work, but it is
  marketing landing pages for the web, almost all paid, with no mobile-app
  screens. Its published "never" rules (one accent used at most three
  times, measurements not adjectives, no gradient text or glass cards) are
  still useful design discipline.

### 5. threeui.com — https://threeui.com
- **From:** the same four-site walkthrough reel as 21st.dev.
- **What it is:** 3D interactive UI components/templates for the web.
- **Fit for ICC:** niche — 3D flourishes only, not app screens.

### 6. Motion/animation libs (same Telugu tutorial reel)
- motion.dev, anime.js, kokonutui.pro, bklit.com, gsap.com — animation and
  component libraries for the web. Useful for motion principles (eases,
  springs, staggered lists) when the redesign reaches the animation pass;
  not inspiration galleries.

### Unverified: "Inspira"
- The "3 secret websites" reel names a second site, described as handpicked
  high-end real-world designs, hero sections and portfolios. No live site
  under that name could be pinned down by search (only an interiors company
  and an unrelated "Inspire" gallery turned up), so no URL is claimed here.

## Verdict

- **Winner: 21st.dev (https://21st.dev).** Biggest free library, live
  previews, no card needed, and the widest range of modern component and
  screen patterns to steal the look from — the fastest way to un-plain the
  six ICC wireframes.
- **Runner-up 1: Libraries.dev (https://libraries.dev).** Free MIT effects
  for the one or two hero moments per screen; not a layout source.
- **Runner-up 2: ui.shadcn.com (https://ui.shadcn.com).** Free, consistent,
  disciplined primitives; the safe base under the flash.

## Honest gap

None of the sites in the saved reels is Android- or Material 3-specific,
and none is a gallery of real shipped mobile-app screens. The best source
for that job is Mobbin (600,000+ screens and full flows from shipped apps,
including onboarding and settings — exactly the ICC screens), but Mobbin
did not appear anywhere in the 698 saved posts scanned. If the owner wants
real app-screen reference rather than web components, Mobbin is the
one to open next — it simply was not in his reels.
