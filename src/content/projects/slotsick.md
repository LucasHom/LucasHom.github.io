---
# ==========================================================================
# One project = one .md file in src/content/projects/.
# The file name is the page address: slotsick.md → /projects/slotsick
# TO ADD A PROJECT: copy this file, rename it (lowercase-with-dashes.md), edit it.
# Images go in public/projects/<file-name>/
# ==========================================================================
title: "SLOTSICK!"
summary: "Never sick of slots"   # <- 1 line shown on the projects list
order: 5                              # lower number = shown first
cover: /projects/slotsick/cover.png
coverAlt: "Three red and white pixel-art slot reels on a purple background"
background:                           # e.g. /projects/slotsick/bg.png (faint art behind the page)
tools: [Unity, Aseprite, Kira Studio]   # what you made it with. Logos: public/icons/tools/<name>.svg (see ToolChips.astro)
playLinks:
  - label: play in browser on itch.io
    url: https://highwire.itch.io/slotsick
screenshots:                          # TO ADD ONE: copy a src + alt pair
  - src: /projects/slotsick/shot-1.webp
    alt: "SLOTSICK! screenshot 1"
  - src: /projects/slotsick/shot-2.png
    alt: "SLOTSICK! screenshot 2"
---

A pixel-art slots game built for the (Jacob) Memorial Game Jam. How to play: tap... tap... then tap again!

Music by Jacob "EmuMan" Kelleran. Still in development: a mobile build, item effects, a start screen, SFX and chaos events are on the way.
