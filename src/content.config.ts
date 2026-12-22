// ==========================================================================
// content.config.ts: the "shape" of every content file.
//
// Each collection below is like a ScriptableObject class: it lists the
// fields a content file is allowed to have. If a file is missing a required
// field (or has a typo), `npm run dev` shows an error telling you which file.
//
// TO ADD A NEW FIELD (e.g. "year" on projects):
//   1. add it to the schema here, e.g.  year: z.number().optional(),
//   2. show it in the template named in that schema's comment.
//
// `.optional()` = may be left out.  `.default(x)` = uses x if left out.
// ==========================================================================
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// An image + its alt text (a short description for screen readers).
// Paths start with "/" and point into the public/ folder.
// (.nullish() lets you leave the value blank in YAML, e.g. `icon:` with nothing after it)
const imagePath = z.string().nullish();
const alt = z.string().default('');

// ---------- site.yaml → name, handle, socials, home splash art ----------
// Used by: src/layouts/BaseLayout.astro, src/components/Splash.astro,
//          src/components/Footer.astro, src/pages/about.astro
const site = defineCollection({
  loader: glob({ pattern: 'site.yaml', base: './src/data' }),
  schema: z.object({
    name: z.string(),
    handle: z.string(),
    description: z.string().default(''),
    muralNameY: z.number().default(38),  // name offset below the mural's middle, in art pixels
    // home mural: x/y in "art pixels" on a 240 × 135 grid (see Splash.astro)
    mural: z
      .array(
        z.object({
          src: imagePath,
          alt,
          x: z.number(),                              // center of the sprite
          y: z.number(),                              // bottom of the sprite (its feet)
          scale: z.number().positive().default(1),    // 1 = real size, 2 = double, 0.5 = half…
          tilt: z.number().default(0),                // degrees; + leans right, - leans left
          tint: z.string().nullish(),                 // color multiplied onto it, like Unity's sprite color
          tintMode: z.enum(['multiply', 'bright']).default('multiply'), // bright = more vivid on grey sprites
        }),
      )
      .default([]),
    links: z
      // icon: a file name in public/icons/social/ (without .svg), e.g. github; color: its square
      .array(z.object({ label: z.string(), url: z.string(), icon: z.string().nullish(), color: z.string().nullish(), note: z.string().nullish() }))
      .default([]),
  }),
});

// ---------- home-grid.yaml → the icon row (on home + every page) ----------
// Used by: src/components/IconDock.astro, src/components/IconTile.astro
const homeGrid = defineCollection({
  loader: glob({ pattern: 'home-grid.yaml', base: './src/data' }),
  schema: z.object({
    icons: z.array(
      z.object({
        label: z.string(),
        href: z.string(),
        color: z.string().default('#cfe3ea'),
        icon: imagePath,      // falls back to solid color if missing
      }),
    ),
  }),
});

// ---------- projects/<slug>.md → one file per project ----------
// The file name becomes the page address: projects/my-game.md → /projects/my-game
// Used by: src/pages/projects/index.astro, src/pages/projects/[slug].astro
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().default(''),
    order: z.number().default(99),          // lower = earlier in the list
    cover: imagePath,
    coverAlt: alt,
    background: imagePath,                  // faint art behind the project page
    tools: z.array(z.string()).default([]), // what it was made with, e.g. [Unity, C#, Aseprite]
    playLinks: z.array(z.object({ label: z.string(), url: z.string() })).default([]),
    screenshots: z.array(z.object({ src: z.string(), alt })).default([]),
  }),
});

// ---------- music/tracks.yaml → your own songs ----------
// Used by: src/components/FullPlayer.astro, src/components/MiniPlayer.astro
const music = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/music' }),
  schema: z.object({
    tracks: z.array(
      z.object({
        title: z.string(),
        file: z.string(),                   // e.g. /audio/song.mp3
        cover: imagePath,
        coverAlt: alt,
        notes: z.string().default(''),
        new: z.boolean().default(false),    // shows a NEW tag in the track list
        fave: z.boolean().default(false),   // shows a heart next to the title
        studio: z.enum(['fl', 'kira']).nullish(), // what it was made in: a FL Studio / Kira Studio tag
        start: z.boolean().default(false),  // the song the player is on when someone opens the site
      }),
    ),
  }),
});

// ---------- faves/<category>.yaml → one file per favorites row ----------
// Every file shows up as its own row of 4 pictures on the about page, sorted by `order`.
// Used by: src/pages/about.astro, src/components/FaveCard.astro
const faves = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/faves' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(99),
    intro: z.string().default(''),
    entries: z.array(
      z.object({
        title: z.string(),
        image: imagePath,
        link: z.string().nullish(),
      }),
    ),
  }),
});

// ---------- friends.yaml → the polaroid wall on the about page ----------
// Used by: src/components/Polaroid.astro, src/pages/about.astro
const friends = defineCollection({
  loader: glob({ pattern: 'friends.yaml', base: './src/content' }),
  schema: z.object({
    photos: z.array(
      z.object({
        src: z.string(),                       // e.g. /photos/friends/osaka.jpg
        alt,
        caption: z.string().default(''),       // written on the white strip under the photo
        focus: z.string().default('50% 50%'),  // which part stays in the square crop (x% y%)
        wide: z.boolean().default(false),      // a wide print (4:3) instead of square, to fit everyone in
        zoom: z.number().min(1).default(1),    // 1.5 = zoom in 1.5x, toward `focus`
        holder: z.enum(['blue', 'green', 'yellow', 'orange', 'clip']).default('clip'), // a pin color, or a binder clip
      }),
    ),
  }),
});

// ---------- experience.yaml → the 3D shapes and the list on the experience page ----------
// Used by: src/pages/experience.astro
const experience = defineCollection({
  loader: glob({ pattern: 'experience.yaml', base: './src/content' }),
  schema: z.object({
    sections: z.array(
      z.object({
        title: z.string(),
        places: z.array(
          z.object({
            name: z.string(),
            short: z.string().nullish(),               // shorter name under the shape
            role: z.string(),
            where: z.string().default(''),
            dates: z.string(),
            shape: z.enum(['cube', 'tile', 'coin', 'pyramid', 'hexagon', 'prism', 'shield']).default('cube'), // see src/lib/shapes.ts
            color: z.string(),                         // the shape's color
            logo: z.string(),                          // goes on the shape
            logoSize: z.number().default(0.6),         // how much of a side it fills (1 = all of it)
            tileSize: z.number().nullish(),            // same, for the flat square in the list (if it needs its own)
            points: z.array(z.string()).default([]),
            link: z.object({ label: z.string(), url: z.string() }).nullish(),
          }),
        ),
      }),
    ),
  }),
});

// ---------- about.md → the about page ----------
// Used by: src/pages/about.astro
const about = defineCollection({
  loader: glob({ pattern: 'about.md', base: './src/content' }),
  schema: z.object({
    title: z.string().default('about'),
    photo: imagePath,
    photoAlt: alt,
  }),
});

export const collections = { site, homeGrid, projects, music, faves, friends, experience, about };

