// astro.config.mjs: project settings. You'll rarely touch this.
// Think of it like Unity's Project Settings window.
import { defineConfig } from 'astro/config';
import muralEditor from './src/dev/mural-editor.mjs';

export default defineConfig({
  // Your live address. Used for absolute links (e.g. when sharing a page).
  site: 'https://lucashom.github.io',
  // dev-only mural editor on the home page (does nothing in the built site)
  integrations: [muralEditor()],
});
