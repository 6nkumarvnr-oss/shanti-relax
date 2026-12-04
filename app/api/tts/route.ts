import { NextResponse } from "next/server";

/**
 * Server-side ElevenLabs proxy.
 *
 * The API key lives only in the server environment (ELEVENLABS_API_KEY). It is
 * never sent to, stored on, or readable from any client device. The browser
 * posts { text, voiceId?, model? } and receives audio bytes back.
 */

export const dynamic = "force-dynamic";

const ELEVEN_BASE = "https://api.elevenlabs.io/v1/text-to-speech";
const MAX_TEXT = 2000;
const FALLBACK_VOICE = "EXAVITQu4vr4xnSDxMaL";
const FALLBACK_MODEL = "eleven_multilingual_v2";
const ID_RE = /^[A-Za-z0-9_.-]{1,64}$/;

function pick(value: unknown, fallback: string): string | null {
  if (typeof value !== "string") return fallback;
  const v = value.trim();
  if (!v) return fallback;
  return ID_RE.test(v) ? v : null;
}

export async function POST(req: Request) {
  const key = process.env.ELEVENLABS_API_KEY?.trim();
  if (!key) {
    console.error("[tts] ELEVENLABS_API_KEY is not set on this deployment");
    return NextResponse.json({ error: "Voice is not configured." }, { status: 503 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const b = (body ?? {}) as Record<string, unknown>;
  const text = typeof b.text === "string" ? b.text.trim() : "";
  if (!text) return NextResponse.json({ error: "Text is required." }, { status: 400 });
  if (text.length > MAX_TEXT) {
    return NextResponse.json({ error: "Text is too long." }, { status: 413 });
  }

  const voiceId = pick(b.voiceId, process.env.ELEVENLABS_VOICE_ID?.trim() || FALLBACK_VOICE);
  const model = pick(b.model, process.env.ELEVENLABS_MODEL_ID?.trim() || FALLBACK_MODEL);
  if (!voiceId || !model) {
    return NextResponse.json({ error: "Invalid voice settings." }, { status: 400 });
  }

  let upstream: Response;
  try {
    upstream = await fetch(`${ELEVEN_BASE}/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: {
        "xi-api-key": key,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: model,
        voice_settings: {
          stability: 0.75,
          similarity_boost: 0.85,
          style: 0.2,
          use_speaker_boost: true,
        },
      }),
      cache: "no-store",
    });
  } catch (err) {
    console.error("[tts] upstream fetch failed", err);
    return NextResponse.json({ error: "Voice service is unreachable." }, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    const detail = await upstream.text().catch(() => "");
    // Logged server-side only. Never returned, so the client cannot probe the key.
    console.error(`[tts] elevenlabs ${upstream.status}: ${detail.slice(0, 300)}`);
    if (upstream.status === 429) {
      return NextResponse.json(
        { error: "Voice quota reached — try again later." },
        { status: 429 }
      );
    }
    return NextResponse.json({ error: "Voice service could not be reached." }, { status: 502 });
  }

  return new NextResponse(upstream.body, {
    status: 200,
    headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-store" },
  });
}
