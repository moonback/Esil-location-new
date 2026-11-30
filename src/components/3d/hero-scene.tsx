"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import { Group, Mesh } from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function EventTent() {
  const group = useRef<Group>(null);
  const canopy = useRef<Mesh>(null);
  useFrame((state, delta) => {
    if (!group.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    group.current.rotation.y += delta * 0.035;
    if (canopy.current) canopy.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.25) * 0.025;
  });

  return (
    <group ref={group} position={[0, -0.65, 0]} scale={1.12}>
      {/* Stylised, original procedural marquee: no external model or asset required. */}
      <mesh position={[0, 1.55, 0]} rotation={[0, Math.PI / 4, 0]} ref={canopy}>
        <coneGeometry args={[2.35, 1.05, 4]} />
        <meshStandardMaterial color="#e8dcc5" roughness={0.78} metalness={0.05} side={2} />
      </mesh>
      <mesh position={[0, 0.95, 0]}>
        <cylinderGeometry args={[1.72, 1.72, 1.15, 4, 1, true]} />
        <meshStandardMaterial color="#f4ead8" roughness={0.86} side={2} transparent opacity={0.72} />
      </mesh>
      {[-1.55, 1.55].flatMap((x) => [-1.55, 1.55].map((z) => (
        <group key={`${x}-${z}`}>
          <mesh position={[x, 0.55, z]}>
            <cylinderGeometry args={[0.035, 0.045, 1.1, 12]} />
            <meshStandardMaterial color="#c9a24b" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[x, 1.16, z]}>
            <sphereGeometry args={[0.075, 16, 16]} />
            <meshBasicMaterial color="#ffd98a" />
          </mesh>
        </group>
      )))}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[2.5, 64]} />
        <meshStandardMaterial color="#29231b" roughness={0.9} />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} position={[-1.05 + i * 0.52, 0.35, 0.15]}>
          <cylinderGeometry args={[0.16, 0.2, 0.42, 24]} />
          <meshStandardMaterial color="#c9a24b" metalness={0.35} roughness={0.42} />
        </mesh>
      ))}
    </group>
  );
}

function SceneContents() {
  return (
    <>
      <ambientLight intensity={1.15} />
      <spotLight position={[4, 7, 5]} intensity={85} angle={0.55} penumbra={1} color="#ffe0a3" />
      <pointLight position={[-4, 2, -2]} intensity={22} color="#c99a45" />
      <Float speed={0.45} rotationIntensity={0.035} floatIntensity={0.12}>
        <EventTent />
      </Float>
      <Sparkles count={70} scale={[8, 4.5, 6]} size={2.1} speed={0.18} opacity={0.48} color="#e7c47b" />
    </>
  );
}

export function HeroScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!host.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.to(host.current, {
        yPercent: 12,
        scale: 0.94,
        opacity: 0.72,
        ease: "none",
        scrollTrigger: { trigger: host.current, start: "top top", end: "bottom top", scrub: 0.7 },
      });
    }, host);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={host} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 opacity-90">
      <Canvas camera={{ position: [0, 2.2, 7.4], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
        <Suspense fallback={null}><SceneContents /></Suspense>
      </Canvas>
    </div>
  );
}
