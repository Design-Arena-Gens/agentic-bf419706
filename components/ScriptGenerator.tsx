'use client';
import { useMemo, useState } from "react";
import { generateViralScript, HookStyle, Platform, Tone, ViralScript } from "@/lib/script";

export default function ScriptGenerator(props: {
  onScript: (script: ViralScript) => void;
}) {
  const [topic, setTopic] = useState("Grow on social media");
  const [audience, setAudience] = useState("busy creators");
  const [platform, setPlatform] = useState<Platform>("TikTok");
  const [tone, setTone] = useState<Tone>("Hype");
  const [hookStyle, setHookStyle] = useState<HookStyle>("Shock");
  const [durationSec, setDurationSec] = useState(30);
  const [script, setScript] = useState<ViralScript | null>(null);
  const [busy, setBusy] = useState(false);

  const previewText = useMemo(() => {
    if (!script) return "Script preview will appear here";
    const lines = [
      `Title: ${script.title}`,
      `Hook: ${script.hook}`,
      ...script.beats.map((b, i) => `${i + 1}. (${b.durationSec.toFixed(1)}s) ${b.text}`),
      `CTA: ${script.cta}`
    ];
    return lines.join("\n");
  }, [script]);

  async function handleGenerate() {
    setBusy(true);
    try {
      const next = generateViralScript({
        topic,
        audience,
        platform,
        durationSec,
        tone,
        hookStyle
      });
      setScript(next);
      props.onScript(next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card">
      <div className="pill" style={{ marginBottom: 10 }}>
        <span className="badge">AI-free</span>
        <span>Heuristic generator, deploys anywhere</span>
      </div>
      <div className="title">Viral Script Generator</div>
      <div className="subtitle">Choose your inputs. Generate hooks, beats, and CTA.</div>
      <div className="row" style={{ marginBottom: 12 }}>
        <div>
          <label>Topic</label>
          <input value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="Niche or outcome" />
        </div>
        <div>
          <label>Audience</label>
          <input value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Who it's for" />
        </div>
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <div>
          <label>Platform</label>
          <select value={platform} onChange={(e) => setPlatform(e.target.value as Platform)}>
            <option>TikTok</option>
            <option>YouTube Shorts</option>
            <option>Instagram Reels</option>
          </select>
        </div>
        <div>
          <label>Tone</label>
          <select value={tone} onChange={(e) => setTone(e.target.value as Tone)}>
            <option>Hype</option>
            <option>Educational</option>
            <option>Storytime</option>
            <option>Contrarian</option>
            <option>Funny</option>
          </select>
        </div>
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <div>
          <label>Hook Style</label>
          <select value={hookStyle} onChange={(e) => setHookStyle(e.target.value as HookStyle)}>
            <option>Shock</option>
            <option>Secret</option>
            <option>Mistake</option>
            <option>Before/After</option>
            <option>Challenge</option>
            <option>Listicle</option>
          </select>
        </div>
        <div>
          <label>Duration (seconds)</label>
          <input
            type="number"
            min={8}
            max={60}
            value={durationSec}
            onChange={(e) => setDurationSec(Number(e.target.value))}
          />
        </div>
      </div>
      <button onClick={handleGenerate} disabled={busy} style={{ marginTop: 8 }}>
        {busy ? "Generating?" : "Generate Script"}
      </button>
      <div style={{ marginTop: 16 }}>
        <label>Preview</label>
        <textarea readOnly value={previewText} />
      </div>
    </div>
  );
}

