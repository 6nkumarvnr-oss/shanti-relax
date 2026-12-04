"use client";

import { useEffect, useState } from "react";
import { RelaxHome } from "@/components/relax/relax-home";
import { store } from "@/lib/storage";
import { DEFAULT_MODEL, DEFAULT_VOICE_ID } from "@/lib/eleven";

export interface Config {
  voiceId: string;
  agentId: string;
  model: string;
}

function loadStored(): Config {
  return {
    voiceId: store.getVoiceId() || DEFAULT_VOICE_ID,
    agentId: store.getAgentId() || process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID || "",
    model: store.getModel() || DEFAULT_MODEL,
  };
}

export function RelaxApp() {
  const [cfg, setCfg] = useState<Config | null>(null);

  // restore saved preferences once on mount
  useEffect(() => {
    setCfg(loadStored());
  }, []);

  const update = (c: Partial<Config>) =>
    setCfg((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...c };
      store.setVoiceId(next.voiceId);
      store.setAgentId(next.agentId);
      store.setModel(next.model);
      return next;
    });

  if (!cfg) return <div className="app-shell" />;

  return <RelaxHome config={cfg} onUpdate={update} />;
}
