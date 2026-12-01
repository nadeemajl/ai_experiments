import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://pulpcode.dev',
  markdown: {
    shikiConfig: {
      // Token colours come from CSS variables so code blocks follow the theme.
      theme: 'css-variables',
      wrap: true,
    },
  },
});
