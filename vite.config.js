import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { existsSync, readFileSync } from 'node:fs';

const bundledIndex = new URL('./public/lesson-audio/index.json', import.meta.url);
const index = new URL('./public/audio/index.json', import.meta.url);
const recordings = {
  ...JSON.parse(readFileSync(bundledIndex, 'utf8')),
  ...(existsSync(index) ? JSON.parse(readFileSync(index, 'utf8')) : {}),
};

export default defineConfig({
  base: './',
  define: {
    __LESSON_AUDIO__: JSON.stringify(recordings),
  },
  resolve: { alias: { 'react-native': 'react-native-web' } },
  plugins: [tailwindcss()],
});
