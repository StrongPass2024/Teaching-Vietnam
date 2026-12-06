import { createHash } from 'node:crypto';
import { mkdir, rename, writeFile, access } from 'node:fs/promises';
import { audioItems } from '../src/lessons.js';

const key = process.env.OPENAI_API_KEY;
if (!key) {
  console.error('Set OPENAI_API_KEY in your environment to generate Vietnamese audio.');
  process.exit(1);
}
const model = 'gpt-4o-mini-tts';
const voice = 'coral';
const instructions = 'Read only the Vietnamese input in clear, natural northern Vietnamese at a relaxed teaching pace. Preserve every tone.';
const folder = new URL('../public/audio/', import.meta.url);
await mkdir(folder, { recursive: true });
const manifest = {};
for (const input of audioItems()) {
  const body = JSON.stringify({ model, voice, instructions, input, response_format: 'mp3' });
  const name = createHash('sha256').update(body).digest('hex').slice(0, 24) + '.mp3';
  const file = new URL(name, folder);
  const exists = await access(file).then(() => true, () => false);
  if (!exists) {
    const response = await fetch('https://api.openai.com/v1/audio/speech', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body,
    });
    if (!response.ok) throw new Error('Speech generation failed (HTTP ' + response.status + ')');
    const tmp = new URL(name + '.tmp', folder);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length) throw new Error('Speech generation returned an empty recording.');
    await writeFile(tmp, bytes);
    await rename(tmp, file);
  }
  manifest[input] = 'audio/' + name;
}
await writeFile(new URL('index.json', folder), JSON.stringify(manifest));
console.log(Object.keys(manifest).length + ' recordings ready.');
