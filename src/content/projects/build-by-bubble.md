---
# ==========================================================================
# One project = one .md file in src/content/projects/.
# The file name is the page address: build-by-bubble.md → /projects/build-by-bubble
# TO ADD A PROJECT: copy this file, rename it (lowercase-with-dashes.md), edit it.
# Images go in public/projects/<file-name>/
# ==========================================================================
title: "Build By Bubble"
summary: "Bubble Blowin' Barry Blowin' Bridges"   # <- 1 line shown on the projects list
order: 11                              # lower number = shown first
cover: /projects/build-by-bubble/cover.webp
coverAlt: "A pixel-art cave level with a small character and a bubble"
background:                           # e.g. /projects/build-by-bubble/bg.png (faint art behind the page)
tools: [Unity, Aseprite]   # what you made it with. Logos: public/icons/tools/<name>.svg (see ToolChips.astro)
playLinks:
  - label: play in browser on itch.io
    url: https://highwire.itch.io/build-by-bubble
screenshots: []                       # TO ADD ONE: put files in public/projects/build-by-bubble/ and list src + alt pairs
---

Help Bubble Blowin' Barry escape the Bubble Cave using his handy bubble bridging device! A pixel-art puzzle platformer.

Controls: move the bubble with A / D / S, move Barry with A / D and jump with W, restart with R.
