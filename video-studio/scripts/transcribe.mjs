// Usage: node scripts/transcribe.mjs public/voiceover.mp3 [public/captions.json]
// Transcribes speech locally with Whisper.cpp and writes word-level captions
// in @remotion/captions format. First run downloads Whisper + the model (~150MB).
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import {
  downloadWhisperModel,
  installWhisperCpp,
  toCaptions,
  transcribe,
} from "@remotion/install-whisper-cpp";

const input = process.argv[2];
const output = process.argv[3] ?? "public/captions.json";
if (!input) {
  console.error("Usage: node scripts/transcribe.mjs <audio-or-video-file> [output.json]");
  process.exit(1);
}

const whisperPath = path.resolve("whisper.cpp");
const model = process.env.WHISPER_MODEL ?? "base.en"; // tiny.en | base.en | small.en | medium.en | large-v3 ...

await installWhisperCpp({ to: whisperPath, version: "1.7.6" });
await downloadWhisperModel({ model, folder: whisperPath });

// Whisper needs 16kHz mono WAV.
const wav = path.resolve("out", "transcribe-tmp.wav");
fs.mkdirSync(path.dirname(wav), { recursive: true });
execSync(`ffmpeg -y -loglevel error -i "${input}" -ar 16000 -ac 1 "${wav}"`, { stdio: "inherit" });

const result = await transcribe({
  inputPath: wav,
  whisperPath,
  whisperCppVersion: "1.7.6",
  model,
  tokenLevelTimestamps: true,
});
const { captions } = toCaptions({ whisperCppOutput: result });
fs.writeFileSync(output, JSON.stringify(captions, null, 2));
fs.rmSync(wav);
console.log(`Wrote ${captions.length} caption tokens to ${output}`);
