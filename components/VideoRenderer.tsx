"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Beat, ViralScript } from "@/lib/script";

const WIDTH = 1080;
const HEIGHT = 1920;
const FPS = 30;

function drawRoundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCaption(ctx: CanvasRenderingContext2D, text: string) {
  const padding = 40;
  const maxWidth = WIDTH - padding * 2;
  const lines: string[] = [];
  const words = text.split(" ");
  let line = "";
  ctx.font = "bold 64px Inter, system-ui, -apple-system, Segoe UI, Arial";
  for (const word of words) {
    const test = line ? line + " " + word : word;
    const metrics = ctx.measureText(test);
    if (metrics.width > maxWidth) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const lineHeight = 76;
  const totalHeight = lines.length * lineHeight;
  const boxWidth = Math.min(maxWidth, maxWidth);
  const boxHeight = totalHeight + 60;
  const x = (WIDTH - boxWidth) / 2;
  const y = HEIGHT * 0.62 - boxHeight / 2;

  // Background box
  ctx.save();
  ctx.globalAlpha = 0.75;
  ctx.fillStyle = "#0b0f17";
  drawRoundedRect(ctx, x, y, boxWidth, boxHeight, 28);
  ctx.fill();
  ctx.restore();

  // Text
  ctx.fillStyle = "#e6edf6";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let yy = y + 30 + lineHeight / 2;
  for (const l of lines) {
    ctx.fillText(l, WIDTH / 2, yy);
    yy += lineHeight;
  }
}

function drawFooter(ctx: CanvasRenderingContext2D, progress: number, title: string) {
  // Progress bar
  const barW = WIDTH * 0.78;
  const barH = 18;
  const barX = (WIDTH - barW) / 2;
  const barY = HEIGHT - 120;
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  drawRoundedRect(ctx, barX, barY, barW, barH, 12);
  ctx.fill();
  ctx.fillStyle = "#24e1d5";
  drawRoundedRect(ctx, barX, barY, barW * progress, barH, 12);
  ctx.fill();

  // Title pill
  ctx.font = "bold 36px Inter, system-ui, -apple-system, Segoe UI, Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#0b0f17";
  const text = title;
  const metrics = ctx.measureText(text);
  const padX = 24;
  const padY = 14;
  const pillW = metrics.width + padX * 2;
  const pillH = 56;
  const pillX = (WIDTH - pillW) / 2;
  const pillY = barY - 80;
  ctx.save();
  ctx.fillStyle = "#7c5cff";
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 999);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, WIDTH / 2, pillY + pillH / 2);
}

function drawBackground(ctx: CanvasRenderingContext2D, t: number) {
  const g = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
  const p = (Math.sin(t / 700) + 1) / 2;
  g.addColorStop(0, `hsl(${220 + p * 60}, 70%, 10%)`);
  g.addColorStop(1, `hsl(${280 + p * 60}, 70%, 16%)`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Floating shapes
  ctx.save();
  ctx.globalAlpha = 0.12;
  for (let i = 0; i < 16; i++) {
    const r = (i * 97 + t / 25) % 360;
    const x = (Math.sin((t / 1200) + i) + 1) / 2 * WIDTH;
    const y = (Math.cos((t / 900) + i) + 1) / 2 * HEIGHT;
    ctx.fillStyle = `hsl(${r}, 80%, 60%)`;
    drawRoundedRect(ctx, x - 80, y - 80, 160, 160, 36);
    ctx.fill();
  }
  ctx.restore();
}

function totalDuration(beats: Beat[]): number {
  return beats.reduce((a, b) => a + b.durationSec, 0);
}

export default function VideoRenderer(props: { script: ViralScript | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [recording, setRecording] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  // Draw preview loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let start = performance.now();
    const loop = () => {
      const now = performance.now();
      const t = now - start;
      drawBackground(ctx, t);
      if (props.script) {
        drawCaption(ctx, props.script.hook);
        drawFooter(ctx, 0, props.script.title);
      } else {
        ctx.fillStyle = "rgba(255,255,255,0.88)";
        ctx.font = "bold 60px Inter, system-ui, -apple-system";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("Ready to generate video", WIDTH / 2, HEIGHT / 2);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [props.script]);

  const generate = useCallback(async () => {
    if (!props.script) return;
    setError(null);
    setVideoUrl(null);
    setRecording(true);
    try {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext("2d")!;
      const stream = canvas.captureStream(FPS);
      const chunks: BlobPart[] = [];
      const mr = new MediaRecorder(stream, { mimeType: "video/webm;codecs=vp9" });
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      const done: Promise<Blob> = new Promise((resolve) => {
        mr.onstop = () => resolve(new Blob(chunks, { type: "video/webm" }));
      });
      mr.start();

      // Render timeline
      const beats: Beat[] = [{ text: props.script.hook, durationSec: 2.2 }, ...props.script.beats, { text: props.script.cta, durationSec: 2.0 }];
      const total = totalDuration(beats);
      const start = performance.now();
      let elapsed = 0;
      let currentIndex = 0;
      let beatStart = 0;

      const renderFrame = () => {
        const now = performance.now();
        elapsed = (now - start) / 1000;
        // find current beat
        let sum = 0;
        for (let i = 0; i < beats.length; i++) {
          sum += beats[i].durationSec;
          if (elapsed <= sum) {
            currentIndex = i;
            beatStart = sum - beats[i].durationSec;
            break;
          }
        }
        const localT = elapsed - beatStart;
        drawBackground(ctx, now);
        // Pop-in scale effect for captions
        ctx.save();
        const scale = Math.min(1, 0.85 + localT * 0.2);
        ctx.translate(WIDTH / 2, HEIGHT / 2);
        ctx.scale(scale, scale);
        ctx.translate(-WIDTH / 2, -HEIGHT / 2);
        drawCaption(ctx, beats[currentIndex]?.text ?? "");
        ctx.restore();
        drawFooter(ctx, Math.min(1, elapsed / total), props.script!.title);
      };

      // Frame loop tied to FPS
      const interval = 1000 / FPS;
      let last = performance.now();
      await new Promise<void>((resolve) => {
        const tick = () => {
          const now = performance.now();
          if (now - last >= interval) {
            last = now;
            renderFrame();
            setProgress(Math.min(1, elapsed / total));
          }
          if (elapsed >= total) {
            resolve();
            return;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      mr.stop();
      const blob = await done;
      const url = URL.createObjectURL(blob);
      setVideoUrl(url);
    } catch (e: any) {
      setError(e?.message ?? "Failed to render");
    } finally {
      setRecording(false);
      setProgress(0);
    }
  }, [props.script]);

  return (
    <div className="card">
      <div className="title">Auto-Caption Video Builder</div>
      <div className="subtitle">Generates a vertical WebM with animated captions. Best in Chrome.</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
        <canvas ref={canvasRef} className="video" width={WIDTH} height={HEIGHT} />
        <button onClick={generate} disabled={!props.script || recording}>
          {recording ? `Rendering? ${(progress * 100).toFixed(0)}%` : "Generate Video"}
        </button>
        {error && <div className="pill" style={{ borderColor: "#ff6767", color: "#ff9b9b" }}>Error: {error}</div>}
        {videoUrl && (
          <div className="card" style={{ background: "rgba(255,255,255,0.02)" }}>
            <video className="video" src={videoUrl} controls playsInline loop />
            <div className="footer">
              <span className="muted">WebM ? {FPS}fps ? 1080?1920</span>
              <a href={videoUrl} download={`viral-video-${Date.now()}.webm`} className="pill">Download</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

