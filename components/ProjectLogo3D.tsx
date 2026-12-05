"use client";

import { useEffect, useRef } from "react";
import type { ProjectLogoKind } from "@/lib/projectLogoTypes";
import type { createProjectLogoScene } from "@/lib/projectLogoScene";

export default function ProjectLogo3D({ kind }: { kind: ProjectLogoKind }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    const card = host.closest(".project-card") ?? host;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = { x: 0, y: 0 };
    let scene: ReturnType<typeof createProjectLogoScene> | undefined;
    let disposed = false;
    let loading = false;
    let failed = false;
    let visible = false;
    let contextLost = false;
    let frame = 0;
    let elapsed = 0;
    let previousTime = 0;

    const draw = (time: number) => {
      frame = 0;
      if (!scene || !visible || document.hidden || contextLost) return;
      const delta = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 1 / 60;
      previousTime = time;
      if (!motion.matches) elapsed += delta;
      scene.render(elapsed, delta, pointer, motion.matches);
      host.dataset.ready = "true";
      if (!motion.matches) frame = requestAnimationFrame(draw);
    };

    const schedule = () => {
      if (!disposed && scene && visible && !document.hidden && !contextLost && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    };

    const resize = () => {
      scene?.resize(host.clientWidth, host.clientHeight);
      schedule();
    };

    const initialize = async () => {
      if (scene || loading || failed) return;
      loading = true;
      try {
        // Keep Three.js and the procedural models out of the initial page bundle.
        const { createProjectLogoScene } = await import("@/lib/projectLogoScene");
        if (disposed) return;
        scene = createProjectLogoScene(canvas, kind);
        resize();
      } catch {
        failed = true;
        delete host.dataset.ready;
      } finally {
        loading = false;
      }
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        void initialize();
        schedule();
      } else {
        stop();
      }
    });
    observer.observe(host);
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);

    const move = (event: Event) => {
      const e = event as PointerEvent;
      if (motion.matches || e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - rect.left) / rect.width * 2 - 1));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - rect.top) / rect.height * 2 - 1));
    };
    const resetPointer = () => { pointer.x = 0; pointer.y = 0; };
    const updateMotion = () => {
      stop();
      resetPointer();
      elapsed = 0;
      schedule();
    };
    const updateVisibility = () => { document.hidden ? stop() : schedule(); };
    const loseContext = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      stop();
      delete host.dataset.ready;
    };
    const restoreContext = () => {
      contextLost = false;
      resize();
    };

    card.addEventListener("pointermove", move, { passive: true });
    card.addEventListener("pointerleave", resetPointer);
    document.addEventListener("visibilitychange", updateVisibility);
    motion.addEventListener("change", updateMotion);
    canvas.addEventListener("webglcontextlost", loseContext);
    canvas.addEventListener("webglcontextrestored", restoreContext);

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      card.removeEventListener("pointermove", move);
      card.removeEventListener("pointerleave", resetPointer);
      document.removeEventListener("visibilitychange", updateVisibility);
      motion.removeEventListener("change", updateMotion);
      canvas.removeEventListener("webglcontextlost", loseContext);
      canvas.removeEventListener("webglcontextrestored", restoreContext);
      scene?.dispose();
      delete host.dataset.ready;
    };
  }, [kind]);

  return (
    <div ref={hostRef} className="project-logo-3d" data-logo={kind} aria-hidden="true">
      <span className={`project-logo-fallback project-logo-fallback--${kind}`}>
        {kind === "eaagri" ? <><span>EA</span> Agri</> : kind === "inntech-club" ? <>IN<span>N</span>TECH</> : "API"}
      </span>
      <canvas ref={canvasRef} />
    </div>
  );
}
