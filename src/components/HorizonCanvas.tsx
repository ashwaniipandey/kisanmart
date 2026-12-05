"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  z: number;
  size: number;
  speedY: number;
  speedX: number;
  alpha: number;
  hue: "emerald" | "teal";
}

export default function HorizonCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let mouseX = 0;
    let mouseY = 0;
    let targetMouseX = 0;
    let targetMouseY = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const particleCount = Math.min(75, Math.max(36, Math.floor(width / 22)));
    const particles: Particle[] = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.7,
      size: 1 + Math.random() * 2.2,
      speedY: -(0.18 + Math.random() * 0.45),
      speedX: (Math.random() - 0.5) * 0.25,
      alpha: 0.2 + Math.random() * 0.55,
      hue: Math.random() > 0.45 ? "emerald" : "teal",
    }));

    const handleMouseMove = (e: MouseEvent) => {
      targetMouseX = (e.clientX / width - 0.5) * 2;
      targetMouseY = (e.clientY / height - 0.5) * 2;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    let gridOffset = 0;

    const render = () => {
      mouseX += (targetMouseX - mouseX) * 0.04;
      mouseY += (targetMouseY - mouseY) * 0.04;

      // Base background
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, width, height);

      const horizonY = height * 0.44 + mouseY * 14;
      const vanishX = width * 0.5 + mouseX * 36;

      // Atmospheric horizon glow
      const horizonGlow = ctx.createRadialGradient(
        vanishX,
        horizonY,
        10,
        vanishX,
        horizonY,
        Math.max(width, height) * 0.65
      );
      horizonGlow.addColorStop(0, "rgba(16, 185, 129, 0.16)");
      horizonGlow.addColorStop(0.35, "rgba(20, 184, 166, 0.07)");
      horizonGlow.addColorStop(0.7, "rgba(2, 6, 23, 0)");
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle horizon line
      const lineGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      lineGrad.addColorStop(0, "rgba(16, 185, 129, 0)");
      lineGrad.addColorStop(0.25, "rgba(16, 185, 129, 0.22)");
      lineGrad.addColorStop(0.5, "rgba(45, 212, 191, 0.45)");
      lineGrad.addColorStop(0.75, "rgba(16, 185, 129, 0.22)");
      lineGrad.addColorStop(1, "rgba(16, 185, 129, 0)");

      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // 3D Perspective Grid below horizon
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, width, height - horizonY);
      ctx.clip();

      const numVerticalLines = 28;
      const spreadWidth = width * 2.4;

      for (let i = -numVerticalLines / 2; i <= numVerticalLines / 2; i++) {
        const bottomX = vanishX + (i / (numVerticalLines / 2)) * (spreadWidth * 0.5);
        const distFromCenter = Math.abs(i) / (numVerticalLines / 2);
        const alpha = Math.max(0.04, 0.24 - distFromCenter * 0.18);

        const vGrad = ctx.createLinearGradient(vanishX, horizonY, bottomX, height);
        vGrad.addColorStop(0, `rgba(20, 184, 166, ${alpha * 0.25})`);
        vGrad.addColorStop(0.35, `rgba(16, 185, 129, ${alpha})`);
        vGrad.addColorStop(1, `rgba(16, 185, 129, ${alpha * 1.15})`);

        ctx.strokeStyle = vGrad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(vanishX, horizonY);
        ctx.lineTo(bottomX, height);
        ctx.stroke();
      }

      // Animated horizontal depth lines
      gridOffset = (gridOffset + 0.008) % 1;
      const numHorizontalLines = 18;
      const gridHeight = height - horizonY;

      for (let i = 0; i < numHorizontalLines; i++) {
        const t = (i + gridOffset) / numHorizontalLines;
        // Exponential perspective curve so lines accelerate as they approach camera
        const perspectiveT = Math.pow(t, 2.35);
        const y = horizonY + perspectiveT * gridHeight;
        const alpha = Math.min(0.32, perspectiveT * 0.42);

        ctx.strokeStyle = `rgba(16, 185, 129, ${alpha})`;
        ctx.lineWidth = 0.75 + perspectiveT * 0.75;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // Floating luminous particles
      for (const p of particles) {
        p.y += p.speedY * p.z;
        p.x += p.speedX * p.z;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const px = p.x + mouseX * 18 * p.z;
        const py = p.y + mouseY * 14 * p.z;

        const color =
          p.hue === "emerald"
            ? `rgba(52, 211, 153, ${p.alpha})`
            : `rgba(45, 212, 191, ${p.alpha})`;

        // Soft outer glow
        const glowRadius = p.size * 4.5;
        const pGlow = ctx.createRadialGradient(px, py, 0, px, py, glowRadius);
        pGlow.addColorStop(0, color);
        pGlow.addColorStop(1, "rgba(16, 185, 129, 0)");

        ctx.fillStyle = pGlow;
        ctx.beginPath();
        ctx.arc(px, py, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // Core dot
        ctx.fillStyle = `rgba(236, 253, 245, ${Math.min(0.9, p.alpha + 0.25)})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    animationFrameId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
