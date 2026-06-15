"use client";

import { useEffect, useRef, memo } from "react";

interface ECGBackgroundProps {
  color?: string;
  speed?: number;
  amplitude?: number;
  opacity?: number;
  className?: string;
}

export default memo(function ECGBackground({
  color = "#DC2626",
  speed = 2,
  amplitude = 60,
  opacity = 0.15,
  className = "",
}: ECGBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let offset = 0;
    let animationId: number;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = opacity;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Draw multiple ECG lines
      for (let line = 0; line < 3; line++) {
        const lineY = h * 0.3 + line * h * 0.25;
        const lineOffset = offset + line * 200;

        ctx.beginPath();
        for (let x = 0; x < w; x++) {
          const t = (x + lineOffset) * 0.03;
          const beatPhase = (t % 6.283) / 6.283; // normalized 0-1
          let y = lineY;

          // QRS complex simulation
          if (beatPhase > 0.05 && beatPhase < 0.08) {
            y += -amplitude * 0.3 * Math.sin((beatPhase - 0.05) * 33.3 * Math.PI);
          } else if (beatPhase > 0.08 && beatPhase < 0.12) {
            y += amplitude * Math.sin((beatPhase - 0.08) * 25 * Math.PI);
          } else if (beatPhase > 0.12 && beatPhase < 0.16) {
            y += -amplitude * 0.4 * Math.sin((beatPhase - 0.12) * 25 * Math.PI);
          } else if (beatPhase > 0.22 && beatPhase < 0.28) {
            y += amplitude * 0.15 * Math.sin((beatPhase - 0.22) * 16.7 * Math.PI);
          } else if (beatPhase > 0.5 && beatPhase < 0.55) {
            y += -amplitude * 0.1 * Math.sin((beatPhase - 0.5) * 20 * Math.PI);
          }

          // Add some noise for realism
          y += (Math.random() - 0.5) * 2;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw grid dots
      ctx.globalAlpha = opacity * 0.3;
      ctx.fillStyle = color;
      const gridSize = 40;
      for (let gx = 0; gx < w; gx += gridSize) {
        for (let gy = 0; gy < h; gy += gridSize) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      offset += speed;
      animationId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, [color, speed, amplitude, opacity]);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
});
