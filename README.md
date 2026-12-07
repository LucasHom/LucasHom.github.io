# lucas hom · highwire

My portfolio site: a 3DS-style home screen in a sketchbook. Lives at **https://lucashom.github.io**.

Built with [Astro](https://astro.build) and plain CSS. If you know Unity:

| Astro thing | Unity equivalent |
|---|---|
| **components** (`src/components/*.astro`) | prefabs |
| **content files** (`src/content/`, `src/data/`) | ScriptableObjects: just data, no layout |
| `src/content.config.ts` | the ScriptableObject class: which fields each file has |
| `npm run build` | building to WebGL: outputs plain HTML that GitHub hosts |

**Rule of thumb:** to change *what's on the site*, edit files in `src/content/`, `src/data/` or `public/`. You shouldn't need to touch layout code.

---

## Where do I edit?

| I want to… | Edit this |
|---|---|
| change my name / handle / site description | `src/data/site.yaml` |
| change social links (footer) | `src/data/site.yaml` → `links:` |
| change / move the sprites on the home screen | easiest: the **mural editor** (see below). Or by hand: `src/data/site.yaml` → `mural:` |
| add / remove / reorder / recolor an icon | `src/data/home-grid.yaml` (the same icons show on every page) |
| change an icon's symbol | pick one from `assets/kenney-game-icons/white/` (see `preview.png` there), copy it into `public/icons/`, set `icon:` in `home-grid.yaml` |
| change a small icon (player buttons, back arrow) | swap the PNG in `public/icons/ui/` (copies from `assets/kenney-game-icons/black/`); see `src/components/Icon.astro` |
| add a project | copy `src/content/projects/lorem-game.md`, rename it, edit it. Images in `public/projects/<file-name>/` |
| add a song | mp3 in `public/audio/`, add a block to `src/content/music/tracks.yaml` |
| write the about text | `src/content/about.md` |
| add a favorite | add a block to the right file in `src/content/faves/` |
| add a whole new favorites category | copy a file in `src/content/faves/` (e.g. → `books.yaml`) and change its `title`/`order`. It shows up on the about page by itself |
| change colors, fonts, sizes, animation speed, wallpaper | `src/styles/theme.css` (the **only** place to restyle globally) |
| add a new field (e.g. `year` on projects) | add it to `src/content.config.ts`, then show it in the template named in that schema's comment |

Every content file has a comment at the top explaining how to add an entry.

### Images

| Folder | What goes there |
|---|---|
| `public/art/` | home screen art, track covers, your photo |
| `public/icons/` | icon art (square, ~256×256) |
| `public/projects/<project-file-name>/` | covers, backgrounds, screenshots for that project |
| `public/faves/<category>/` | favorites images |
| `public/audio/` | your mp3s (keep each under ~20 MB; GitHub refuses files over 100 MB) |
| `public/fonts/` | the site fonts |

In content files, image paths start with `/` and skip the `public` part: `public/art/me.png` → `/art/me.png`.

Until an image file exists, the site shows a dashed **"art slot"** placeholder with the expected path, so you can see what's still missing. Always fill in the `alt:` next to an image: a few words describing it, for people using screen readers.

---

## How do I preview and publish?

### First time only

1. Open this folder in **VS Code**. When it suggests the Astro extension, install it (it gives you colors and error hints in `.astro` files).
2. **Windows fix (once):** if `npm` gives *"running scripts is disabled on this system"*, Windows PowerShell is blocking npm's launcher script. Either type `npm.cmd` instead of `npm` (e.g. `npm.cmd run dev`), or allow local scripts for your user account once:
   ```powershell
   Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
   ```
   (answer `Y`). This only affects your account, and still blocks unsigned scripts downloaded from the internet.
3. Open the terminal in VS Code (**View → Terminal**) and run:
   ```powershell
   npm install
   ```
   This downloads Astro into `node_modules/` (like Unity importing packages). Only needed once, or after you pull changes that touch `package.json`.
4. On **github.com → lucashom.github.io → Settings → Pages**, set **Source** to **GitHub Actions**. Without this, GitHub keeps serving the old site.

### Every day

1. **Preview while you edit.** In the VS Code terminal:
   ```powershell
   npm run dev
   ```
   Open **http://localhost:4321**. Save any file and the page refreshes by itself. Stop it with `Ctrl + C`.
   If you make a typo in a content file, the terminal (and the browser) tells you which file and which field.
2. **Commit.** In **GitHub Desktop**, check your changed files, write a short summary, click **Commit to main**.
3. **Publish.** Click **Push origin**. GitHub rebuilds the site (see the **Actions** tab on github.com) and it's live in a minute or two.

Optional: run `npm run build` before pushing to check that everything builds. It's the same thing GitHub does.

### Editing the home mural

1. Run `npm run dev` and open **http://localhost:4321**.
2. Click **edit mural** (top-left; it only exists on your computer, never on the live site).
3. Drag sprites around. Click one to change its scale, tilt, tint or layer in the panel. Drag your name up or down to move it.
4. **+ add sprite** opens your sprite catalog; click one to drop it in.
5. Click **save** (or `Ctrl + S`). That rewrites the `mural:` list in `src/data/site.yaml`, so it gets committed like any other change.

Keys: arrows nudge (Shift = 5), Q / E tilt, + / - scale, [ / ] layer back / front, D duplicate, Delete removes, Ctrl + Z undo, Esc deselect.

### If the live site didn't update

- Open the **Actions** tab on github.com. A red ✗ means the build failed; click it to read the error (usually a typo in a content file).
- Check that Settings → Pages → Source is still **GitHub Actions**.
- Hard-refresh the page (`Ctrl + Shift + R`).

---

## The old site

The previous site (2-year-old HTML/CSS/JS) is saved on the **`old-site`** branch. To keep that backup on GitHub, publish the branch once: in GitHub Desktop, switch to `old-site` (Current Branch menu) → **Publish branch**, then switch back to `main`.

## Icons

Social icons (GitHub, itch.io, Discord, LinkedIn) in `public/icons/social/` are Font Awesome Free brand icons, CC BY 4.0 (https://fontawesome.com/license/free); the credit stays inside each .svg file.

Menu icons are from Kenney's Game Icons pack (www.kenney.nl), CC0: free to use, no credit required.

## Fonts

- **Nunito** (music player text box): SIL Open Font License, free to use. License in `public/fonts/nunito-LICENSE.txt`.
- **Cascadia Code** (body text): SIL Open Font License, free to use. License in `public/fonts/cascadia-code-LICENSE.txt`.
- **Hiruko Black Alternate** (headings): by Hype For Type. ⚠️ **Check its license allows web use (`@font-face` embedding) before launch.** If not, buy the webfont license or swap the font in `src/styles/theme.css` (`--font-display`).

## Project layout

```
src/
  data/            site.yaml, home-grid.yaml
  content/         projects/, music/, faves/, about.md
  content.config.ts  fields allowed in each content file
  styles/          theme.css (tokens), global.css (base styles)
  components/      the "prefabs": Splash, IconDock, IconTile, MiniPlayer, FullPlayer, FaveCard, Sheet…
  layouts/         BaseLayout.astro: the frame around every page
  pages/           one file per page / page template
  scripts/         player.ts: the music player logic
  lib/             small helpers
public/            files served as-is: images, audio, fonts
assets/            spare files kept for later, NOT on the site (e.g. the Kenney icon pack)
references/        inspiration images (never uploaded)
.github/workflows/ deploy.yml: the GitHub Action that publishes the site
```
