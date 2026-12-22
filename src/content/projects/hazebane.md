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
cover: /projects/hazebane/cover.png
coverAlt: "Pixel art of a huge pink leviathan looming over a small white-winged creature on the deck of a flying ship"
background:                           # e.g. /projects/hazebane/bg.png (faint art behind the page)
tools: [Unity, Blender, Aseprite, Kira Studio]   # what you made it with. Logos: public/icons/tools/<name>.svg (see ToolChips.astro)
playLinks:
  - label: download on itch.io
    url: https://highwire.itch.io/hazebane
screenshots:                          # files in public/projects/hazebane/
  - src: /projects/hazebane/banner.png
    alt: "The Hazebane ship's deck at sunset, with the leviathan rising behind it and creatures flying alongside"
  - src: /projects/hazebane/title-art.png
    alt: "The winged creature balancing a tall stack of materials in front of the leviathan"
---

<!-- TODO: itch only lists the controls, so this is a draft; rewrite it in your own words -->
An airship roguelike in progress. Crew a flying ship above a sea of haze, pick up whatever lands on deck, stack it, throw it, and choose how deep you dare to fly.
