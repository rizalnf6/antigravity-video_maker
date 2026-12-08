const fs = require("fs");
const path = require("path");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env"), override: true });

const { ElevenLabsClient } = require("@elevenlabs/elevenlabs-js");

const NARA_VOICE_ID = "kpuGiOkiaFKT5KG9iFbD";
const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || NARA_VOICE_ID;
const DEFAULT_MODEL_ID = process.env.ELEVENLABS_MODEL_ID || "eleven_v4";
const DEFAULT_LANGUAGE_CODE = process.env.ELEVENLABS_LANGUAGE_CODE || "id";

function createClient() {
  return new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });
}

async function synthesizeToFile({
  text,
  outputPath,
  voiceId = DEFAULT_VOICE_ID,
  modelId = DEFAULT_MODEL_ID,
  languageCode = DEFAULT_LANGUAGE_CODE,
  voiceSettings = { stability: 0.58, similarityBoost: 0.78 },
}) {
  const client = createClient();
  const options = { text, modelId };
  if (languageCode) options.languageCode = languageCode;
  if (voiceSettings) options.voiceSettings = voiceSettings;

  const audio = await client.textToSpeech.convert(voiceId, options);
  fs.mkdirSync(path.dirname(path.resolve(outputPath)), { recursive: true });
  await pipeline(Readable.fromWeb(audio), fs.createWriteStream(outputPath));
  return outputPath;
}

module.exports = {
  NARA_VOICE_ID,
  DEFAULT_VOICE_ID,
  DEFAULT_MODEL_ID,
  DEFAULT_LANGUAGE_CODE,
  createClient,
  synthesizeToFile,
};
