> **Archived — no longer maintained.**
> This repository is kept for reference only and is read-only.
> The ElevenLabs key no longer lives on any device: it is held server-side in
> `app/api/tts/route.ts`, and a deployment needs `ELEVENLABS_API_KEY` in the
> server environment. The 3D/VRM avatar was never shipped (no asset); the
> built-in SVG face is the avatar.

# Shanti — Relaxation Assistant

A calm **talking-avatar** PWA by **MeiVeeram**, for our workers' rest and recovery.
Shanti speaks guided relaxation sessions with a soothing ElevenLabs voice, her
mouth moving in real sync with the audio (Web Audio amplitude lip-sync).

## Features
- **3D VRM talking avatar** — drop `avatar.vrm` into `public/` and Shanti appears
  as a full 3D model with live lip-sync, organic blinking and gentle breathing sway
  (Three.js + @pixiv/three-vrm). See **[docs/CREATE-VRM.md](docs/CREATE-VRM.md)**.
  Without a VRM file, a serene built-in SVG face renders automatically — the app
  never breaks.
- **4 guided sessions** — Breathe with me (4-7-8), Body scan, Calm your mind, Sleep wind-down
- **Bilingual** — English + தமிழ் (Tamil), one tap to switch
- **Talk freely** — opens your ElevenLabs Conversational AI agent for free voice conversation
- **PWA** — installable on workers' phones, works offline for the shell

## Using it
Open the app and tap a session. That's the whole flow — there is nothing to set
up and no key to enter.

## Deployment (once, by the operator)
The ElevenLabs key lives **only** in the server environment and is never sent to
or stored on a device. Copy `.env.example` to `.env.local` (or set the same
variables in your host) and fill in:

| Variable | Purpose |
|---|---|
| `ELEVENLABS_API_KEY` | **Required.** Server-side only. Never prefix with `NEXT_PUBLIC_`. |
| `ELEVENLABS_VOICE_ID` | Optional default voice (falls back to a soft built-in voice). |
| `ELEVENLABS_MODEL_ID` | Optional default model (defaults to `eleven_multilingual_v2`). |
| `NEXT_PUBLIC_ELEVENLABS_AGENT_ID` | Optional, and public by nature: used only to open Talk mode. |

The app needs a Node host (Vercel or similar) because `/api/tts` is a server
route — it can no longer be deployed as a purely static export.

## Avatar upgrade (optional)
Create your own VRM avatar with the free **VRoid Studio** and place it at
`public/avatar.vrm`. Full step-by-step guide, licensing notes and checklist:
**[docs/CREATE-VRM.md](docs/CREATE-VRM.md)**

## Stack
Next.js 15 · React 19 · Tailwind CSS · Three.js + @pixiv/three-vrm (3D avatar) ·
Web Audio API lip-sync · ElevenLabs TTS (conversation mode links to ElevenLabs
Conversational AI). No key on the device — the browser calls our own
/api/tts route instead.

*The API key is never sent to a device at all; only the server talks to ElevenLabs.*
