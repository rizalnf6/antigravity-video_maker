const fs = require("fs");
const path = require("path");
const { Readable } = require("stream");
const { pipeline } = require("stream/promises");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env"), override: true });

const { ElevenLabsClient } = require("@elevenlabs/elevenlabs-js");

const DEFAULT_VOICE_ID = process.env.ELEVENLABS_VOICE_ID || "ktuV36QFA8RfcsGzO0Ss";
const DEFAULT_MODEL_ID = "eleven_v4";

function createClient() {
  return new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY });
}

async function synthesizeToFile({
  text,
  outputPath,
  voiceId = DEFAULT_VOICE_ID,
  modelId = DEFAULT_MODEL_ID,
  languageCode,
  voiceSettings,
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
  DEFAULT_VOICE_ID,
  DEFAULT_MODEL_ID,
  createClient,
  synthesizeToFile,
};
