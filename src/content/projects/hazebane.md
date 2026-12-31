---
# ==========================================================================
# One project = one .md file in src/content/projects/.
# The file name is the page address: hazebane.md → /projects/hazebane
# TO ADD A PROJECT: copy this file, rename it (lowercase-with-dashes.md), edit it.
# Images go in public/projects/<file-name>/
# ==========================================================================
title: "Hazebane"
summary: "To a land without haze"   # <- 1 line shown on the projects list
order: 1                              # lower number = shown first
cover: /projects/hazebane/cover.webp
coverAlt: "Pixel art of a small white-winged creature carrying a tall stack of materials through the haze, with shadowy monsters around it"
background:                           # e.g. /projects/hazebane/bg.png (faint art behind the page)
tools: [Unity, Blender, Aseprite, Kira Studio]   # what you made it with. Logos: public/icons/tools/<name>.svg (see ToolChips.astro)
playLinks:
  - label: play in browser on itch.io
    url: https://highwire.itch.io/hazebane
screenshots:                          # files in public/projects/hazebane/
  - src: /projects/hazebane/banner.webp
    alt: "The Hazebane logo over the ship's deck at sunset, with the leviathan rising behind it"
  - src: /projects/hazebane/title-art.webp
    alt: "The winged creature balancing a tall stack of materials while monsters drift in the haze"
---

<!-- TODO: itch only lists the controls, so this is a draft; rewrite it in your own words -->
An airship roguelike in progress. Crew a flying ship above a sea of haze, pick up whatever lands on deck, stack it, throw it, and choose how deep you dare to fly.
