import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir, rename, stat } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'src', 'narration-manifest.json');
const audioDir = path.join(root, 'public', 'narration');
const source = await readFile(path.join(root, 'src', 'App.jsx'), 'utf8');
const match = source.match(/const CAMPAIGNS = (\[[\s\S]*?\n\];)/);
if (!match) throw new Error('Could not find CAMPAIGNS in src/App.jsx');
const campaigns = runInNewContext(match[1].slice(0, -1), {}, { timeout: 1000 });
const passages = campaigns.flatMap(camp => (camp.scenes || []).map((scene, index) => ({
  key: `${camp.n}|${index}`,
  title: scene.t,
  text: scene.narr,
})));

const voiceId = process.env.ELEVENLABS_VOICE_ID?.trim();
const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
const modelId = process.env.ELEVENLABS_MODEL_ID?.trim() || 'eleven_v4';
const mode = process.argv[2] || '--list';
if (!['--list', '--generate'].includes(mode)) {
  throw new Error('Usage: npm run narrate -- [--list|--generate]');
}

let manifest;
try { manifest = JSON.parse(await readFile(manifestPath, 'utf8')); }
catch { manifest = { version: 1, clips: {} }; }
manifest.clips ||= {};

const fileFor = passage => {
  const hash = createHash('sha256').update(`${voiceId}\0${modelId}\0${passage.text}`).digest('hex').slice(0, 16);
  return `${hash}.mp3`;
};
const hasFile = async file => {
  try { return (await stat(path.join(audioDir, file))).size > 0; }
  catch { return false; }
};
const pending = [];
for (const passage of passages) {
  const clip = manifest.clips[passage.key];
  if (!clip || clip.text !== passage.text || (voiceId && clip.voiceId !== voiceId) ||
      (voiceId && clip.modelId !== modelId) || !(await hasFile(clip.file))) pending.push(passage);
}

const totalChars = pending.reduce((sum, passage) => sum + passage.text.length, 0);
console.log(`${passages.length} scenes; ${pending.length} clips to generate; ${totalChars} text characters.`);
if (mode === '--list' || pending.length === 0) process.exit(0);
if (!voiceId || !apiKey) throw new Error('Set ELEVENLABS_VOICE_ID and ELEVENLABS_API_KEY in your environment before generating.');

await mkdir(audioDir, { recursive: true });
for (const [index, passage] of pending.entries()) {
  const file = fileFor(passage);
  console.log(`[${index + 1}/${pending.length}] ${passage.key}: ${passage.title}`);
  if (!(await hasFile(file))) {
    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`, {
      method: 'POST',
      headers: { 'xi-api-key': apiKey, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({ text: passage.text, model_id: modelId }),
    });
    if (!response.ok) throw new Error(`ElevenLabs rejected ${passage.key}: ${response.status} ${await response.text()}`);
    const temp = path.join(audioDir, `${file}.partial`);
    await writeFile(temp, Buffer.from(await response.arrayBuffer()));
    await rename(temp, path.join(audioDir, file));
  }
  manifest.clips[passage.key] = { file, text: passage.text, voiceId, modelId };
  await writeFile(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
}
console.log('Narration clips saved. Future runs skip matching clips.');
