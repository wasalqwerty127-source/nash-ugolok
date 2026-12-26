import React, { useEffect, useRef } from "react";
import { playSound } from "../utils/sound";
import { triggerHaptic } from "../utils/telegram";

export default function ScratchCardCanvas({ onReveal, isNight = false }) {
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const doneRef = useRef(false);
  const movesRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(120, Math.round(rect.height));
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    const grad = ctx.createLinearGradient(0, 0, w, h);
    if (isNight) {
      grad.addColorStop(0, "#7E6799");
      grad.addColorStop(0.5, "#9A7FB5");
      grad.addColorStop(1, "#6E588A");
    } else {
      grad.addColorStop(0, "#F3C6D6");
      grad.addColorStop(0.5, "#F9DEE7");
      grad.addColorStop(1, "#DFB8D9");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Лёгкие блестки на фольге
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    for (let i = 0; i < 24; i++) {
      const x = ((i * 53) % w);
      const y = ((i * 37) % h);
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = isNight ? "rgba(255,248,255,0.9)" : "rgba(116,66,89,0.78)";
    ctx.font = "700 13px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Сотри пальцем ✨", w / 2, h / 2);
  }, [isNight]);

  const checkProgress = (canvas) => {
    const ctx = canvas.getContext("2d");
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let transparent = 0;
    const step = 16;
    const total = Math.floor(data.length / (4 * step));
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 128) transparent++;
    }
    if (total > 0 && transparent / total >= 0.42 && !doneRef.current) {
      doneRef.current = true;
      onReveal?.();
    }
  };

  const scratchAt = (e) => {
    const canvas = canvasRef.current;
    if (!canvas || doneRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    playSound("scratch");
    movesRef.current += 1;
    if (movesRef.current % 8 === 0) {
      checkProgress(canvas);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        drawingRef.current = true;
        triggerHaptic(10);
        scratchAt(e);
      }}
      onPointerMove={(e) => {
        if (!drawingRef.current) return;
        scratchAt(e);
      }}
      onPointerUp={() => {
        if (!drawingRef.current) return;
        drawingRef.current = false;
        if (canvasRef.current && !doneRef.current) checkProgress(canvasRef.current);
      }}
      onPointerCancel={() => {
        drawingRef.current = false;
      }}
      className="absolute inset-0 z-10 h-full w-full cursor-pointer touch-none rounded-3xl"
    />
  );
}
