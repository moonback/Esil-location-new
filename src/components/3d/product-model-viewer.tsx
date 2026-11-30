"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, OrbitControls, useGLTF } from "@react-three/drei";
import { Suspense } from "react";
import Image from "next/image";
import type { Group } from "three";

function Model({ src }: { src: string }) {
  const { scene } = useGLTF(src);
  return <primitive object={scene as Group} />;
}

/** Use only when a real GLB/GLTF asset URL exists; otherwise keep the image gallery. */
export function ProductModelViewer({ src, fallbackImage, alt }: { src?: string | null; fallbackImage?: string | null; alt: string }) {
  if (!src) {
    return fallbackImage ? (
      <div className="relative aspect-square overflow-hidden rounded-lg bg-linen">
        <Image src={fallbackImage} alt={alt} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
      </div>
    ) : <div className="grid aspect-square place-items-center rounded-lg bg-linen text-sm text-muted-foreground">Aperçu produit indisponible</div>;
  }

  return (
    <div className="relative aspect-square overflow-hidden rounded-lg bg-[#15130f]" aria-label={`Modèle 3D interactif : ${alt}`}>
      <Canvas camera={{ position: [0, 0.8, 3.8], fov: 38 }} dpr={[1, 1.5]}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[4, 5, 3]} intensity={2.1} />
        <Suspense fallback={null}>
          <Model src={src} />
          <Environment preset="studio" />
          <ContactShadows position={[0, -1, 0]} opacity={0.35} scale={5} blur={2.5} />
        </Suspense>
        <OrbitControls makeDefault enablePan={false} minDistance={2} maxDistance={7} />
      </Canvas>
      <span className="absolute bottom-3 left-3 rounded bg-black/60 px-3 py-1 text-xs text-white">Glisser pour tourner · Molette pour zoomer</span>
    </div>
  );
}
