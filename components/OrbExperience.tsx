"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

const OrbCanvas = dynamic(() => import("./OrbCanvas"), { ssr: false });

export default function OrbExperience() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(motionPreference.matches);
    syncMotion();
    motionPreference.addEventListener("change", syncMotion);

    try {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("webgl2") || canvas.getContext("webgl");
      setWebglAvailable(Boolean(context));
    } catch {
      setWebglAvailable(false);
    }

    const stage = stageRef.current;
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver((entries) => setIsInView(entries[0]?.isIntersecting ?? true), { threshold: 0.05 })
      : null;
    if (stage) observer?.observe(stage);

    return () => {
      motionPreference.removeEventListener("change", syncMotion);
      observer?.disconnect();
    };
  }, []);

  function handleKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const directions: Record<string, { x: number; y: number }> = {
      ArrowLeft: { x: -0.14, y: 0 },
      ArrowRight: { x: 0.14, y: 0 },
      ArrowUp: { x: 0, y: -0.14 },
      ArrowDown: { x: 0, y: 0.14 },
    };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    window.dispatchEvent(new CustomEvent("midex-orb-keyboard-rotate", { detail: direction }));
  }

  return (
    <div
      ref={stageRef}
      className="orb-stage"
      role="group"
      aria-label="Interactive three-dimensional Midex Digital Studio logo"
      aria-describedby="orb-instructions"
      tabIndex={0}
      onKeyDown={handleKeyboard}
    >
      <span className="sr-only" id="orb-instructions">Move your pointer over the logo or scroll the page to change its view. Drag to rotate it, or focus this artwork and use the arrow keys.</span>
      <div className="orb-aura orb-aura-one" aria-hidden="true" />
      <div className="orb-aura orb-aura-two" aria-hidden="true" />
      <div className={`orb-css-fallback${webglAvailable ? " is-hidden" : ""}`} aria-hidden="true">
        <span className="fallback-loop loop-one" />
        <span className="fallback-loop loop-two" />
        <span className="fallback-lockup"><span className="fallback-mark">M</span><span className="fallback-wordmark"><strong>MIDEX</strong><small>DIGITAL STUDIO</small></span></span>
      </div>
      {webglAvailable && <OrbCanvas reducedMotion={reducedMotion} isInView={isInView} />}
      <div className="orbit-label orbit-label-top" aria-hidden="true"><span>01</span> website / design</div>
    </div>
  );
}
