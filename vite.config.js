import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, readFileSync } from 'node:fs';

const index = new URL('./public/audio/index.json', import.meta.url);

export default defineConfig({
  base: './',
  define: {
    __LESSON_AUDIO__: existsSync(index) ? readFileSync(index, 'utf8') : '{}',
  },
  resolve: { alias: { 'react-native': 'react-native-web' } },
  plugins: [tailwindcss()],
});
