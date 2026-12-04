// ─────────────────────────────────────────────────────────────
// ElevenLabs TTS client — requests go to our own /api/tts proxy.
// The ElevenLabs key lives only in the server environment; no
// credential is stored on, or sent from, the device.
// ─────────────────────────────────────────────────────────────

export const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL"; // soft default voice
export const DEFAULT_MODEL = "eleven_multilingual_v2"; // supports Tamil + English

export interface TtsOptions {
  voiceId?: string;
  model?: string;
}

const audioCache = new Map<string, string>(); // text -> object URL

export async function synthesize(
  text: string,
  opts: TtsOptions = {}
): Promise<string> {
  const voiceId = opts.voiceId || DEFAULT_VOICE_ID;
  const model = opts.model || DEFAULT_MODEL;
  const key = `${voiceId}|${model}|${text}`;

  const cached = audioCache.get(key);
  if (cached) return cached;

  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voiceId, model }),
  });

  if (!res.ok) {
    if (res.status === 429)
      throw new Error("Voice quota reached — try again in a little while.");
    if (res.status === 503)
      throw new Error("Voice is not configured on this deployment.");
    throw new Error("Couldn't generate the voice — please try again.");
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  audioCache.set(key, url);
  if (audioCache.size > 40) {
    const oldest = audioCache.keys().next().value;
    if (oldest) {
      URL.revokeObjectURL(audioCache.get(oldest)!);
      audioCache.delete(oldest);
    }
  }
  return url;
}
