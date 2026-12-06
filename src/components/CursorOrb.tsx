'use client';

import { useEffect, useRef } from 'react';

type TrailPoint = { x: number; y: number; time: number };

export default function CursorOrb() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    const pointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!canvas || !context || !pointerQuery.matches || reducedMotionQuery.matches) return;

    const root = document.documentElement;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let pointerVisible = false;
    let pointerX = 0;
    let pointerY = 0;
    let points: TrailPoint[] = [];

    const resize = () => {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(draw);
    };

    const draw = (now: number) => {
      context.clearRect(0, 0, width, height);
      points = points.filter((point) => now - point.time < 170);

      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.globalCompositeOperation = 'source-over';
      for (let i = 1; i < points.length; i += 1) {
        const point = points[i];
        const previous = points[i - 1];
        const life = Math.max(0, 1 - (now - point.time) / 170);
        context.beginPath();
        context.moveTo(previous.x, previous.y);
        context.lineTo(point.x, point.y);
        context.strokeStyle = `rgba(115, 119, 128, ${life * 0.20})`;
        context.lineWidth = 0.5 + life * 2.5;
        context.shadowColor = 'rgba(115, 119, 128, 0.28)';
        context.shadowBlur = 5 * life;
        context.stroke();
      }
      context.shadowBlur = 0;

      if (pointerVisible) {
        context.fillStyle = '#737780';
        context.beginPath();
        context.arc(pointerX, pointerY, 6.5, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = 'source-over';

      if (points.length > 1) frame = window.requestAnimationFrame(draw);
      else frame = 0;
    };

    const scheduleDraw = () => {
      if (!frame) frame = window.requestAnimationFrame(draw);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      if (!pointerQuery.matches || reducedMotionQuery.matches) return;
      root.classList.add('has-cursor-orb');
      pointerX = event.clientX;
      pointerY = event.clientY;
      const target = event.target;
      const editing = target instanceof Element && Boolean(target.closest('input, textarea, [contenteditable="true"]'));
      pointerVisible = !editing;
      if (editing) {
        points = [];
        scheduleDraw();
        return;
      }
      points.push({ x: pointerX, y: pointerY, time: performance.now() });
      if (points.length > 24) points.shift();
      scheduleDraw();
    };

    const onPointerLeave = () => {
      root.classList.remove('has-cursor-orb');
      pointerVisible = false;
      points = [];
      scheduleDraw();
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('blur', onPointerLeave);
    pointerQuery.addEventListener('change', onPointerLeave);
    reducedMotionQuery.addEventListener('change', onPointerLeave);

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('blur', onPointerLeave);
      pointerQuery.removeEventListener('change', onPointerLeave);
      reducedMotionQuery.removeEventListener('change', onPointerLeave);
      root.classList.remove('has-cursor-orb');
    };
  }, []);

  return <canvas ref={canvasRef} className="cursor-orb-canvas" aria-hidden="true" />;
}
