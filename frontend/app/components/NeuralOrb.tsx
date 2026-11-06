"use client";

import { useEffect, useRef } from "react";

export default function NeuralOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let animationFrameId: number;
    let rotation = 0;

    const particleCount = 200; // Density of the orb
    const radius = 250; // Size of the orb
    const connectionDist = 60; // Max distance for lines

    type Point3D = { x: number; y: number; z: number };

    const points: Point3D[] = [];
    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = i * Math.PI * (3 - Math.sqrt(5));

      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      points.push({
        x: x * radius,
        y: y * radius,
        z: z * radius,
      });
    }

    const getCSSColor = (varName: string) => {
      return getComputedStyle(document.documentElement)
        .getPropertyValue(varName)
        .trim();
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        width = parent.clientWidth;
        height = parent.clientHeight;
        canvas.width = width;
        canvas.height = height;
      }
    };

    const animate = () => {
      if (!ctx) return;
      ctx.fillStyle = getCSSColor("--color-primary");
      ctx.clearRect(0, 0, width, height);

      rotation += 0.002;

      const cx = width / 2;
      const cy = height / 2;

      const projectedPoints: { x: number; y: number; z: number }[] = [];

      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";

      for (let i = 0; i < points.length; i++) {
        const p = points[i];

        const cos = Math.cos(rotation);
        const sin = Math.sin(rotation);

        const x = p.x * cos - p.z * sin;
        let z = p.x * sin + p.z * cos;
        let y = p.y;

        const tiltAngle = 0.3;
        const cosT = Math.cos(tiltAngle);
        const sinT = Math.sin(tiltAngle);
        const yTemp = y * cosT - z * sinT;
        const zTemp = y * sinT + z * cosT;
        y = yTemp;
        z = zTemp;

        const scale = 400 / (400 + z);
        const x2d = x * scale + cx;
        const y2d = y * scale + cy;

        projectedPoints.push({ x: x2d, y: y2d, z: z });

        const normalizedAlpha = 0.2 + 0.8 * ((z + radius) / (2 * radius));

        ctx.globalAlpha = normalizedAlpha;
        ctx.beginPath();
        ctx.arc(x2d, y2d, 1.5 * scale, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.lineWidth = 0.5;

      for (let i = 0; i < projectedPoints.length; i++) {
        const p1 = projectedPoints[i];

        for (let j = i + 1; j < projectedPoints.length; j++) {
          const p2 = projectedPoints[j];

          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < connectionDist) {
            const depthAlpha1 = 0.2 + 0.8 * ((p1.z + radius) / (2 * radius));
            const depthAlpha2 = 0.2 + 0.8 * ((p2.z + radius) / (2 * radius));
            const avgDepthAlpha = (depthAlpha1 + depthAlpha2) / 2;

            const distAlpha = 1 - dist / connectionDist;

            ctx.strokeStyle = `rgba(255, 255, 255, ${avgDepthAlpha * distAlpha * 0.4})`;
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
      animationFrameId = requestAnimationFrame(animate);
    };

    window.addEventListener("resize", resize);
    resize();
    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none opacity-60"
    />
  );
}
