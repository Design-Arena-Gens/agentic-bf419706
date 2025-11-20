'use client';
import { useState } from "react";
import ScriptGenerator from "@/components/ScriptGenerator";
import VideoRenderer from "@/components/VideoRenderer";
import type { ViralScript } from "@/lib/script";

export default function Page() {
  const [script, setScript] = useState<ViralScript | null>(null);
  return (
    <main className="container">
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div className="title" style={{ margin: 0 }}>Agentic Viral Studio</div>
        <span className="pill">No API keys</span>
        <span className="pill">Deploys on Vercel</span>
      </div>
      <div className="subtitle">Make high-retention scripts and auto-caption videos for short-form platforms.</div>

      <div className="grid">
        <ScriptGenerator onScript={setScript} />
        <VideoRenderer script={script} />
      </div>

      <div className="footer">
        <span className="muted">Pro tip: Keep beats 1.6-2.6s and pattern-break often.</span>
        <span className="muted">Built with Next.js + Canvas</span>
      </div>
    </main>
  );
}

