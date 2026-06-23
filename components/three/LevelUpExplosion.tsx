"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

function ExplosionParticles({ color, count = 300 }: { color: string; count?: number }) {
  const ref = useRef<THREE.Points>(null!);
  const startTime = useRef(Date.now());

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = pos[i * 3 + 1] = pos[i * 3 + 2] = 0;
      const theta = Math.random() * Math.PI * 2;
      const phi   = Math.acos(2 * Math.random() - 1);
      const spd   = 0.8 + Math.random() * 2.5;
      vel[i * 3 + 0] = spd * Math.sin(phi) * Math.cos(theta);
      vel[i * 3 + 1] = spd * Math.cos(phi) + 0.5;
      vel[i * 3 + 2] = spd * Math.sin(phi) * Math.sin(theta);
    }
    return { positions: pos, velocities: vel };
  }, [count]);

  useFrame(() => {
    const elapsed = (Date.now() - startTime.current) / 1000;
    const geo = ref.current.geometry;
    const pos = geo.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = velocities[i * 3 + 0] * elapsed * 0.8;
      pos[i * 3 + 1] = velocities[i * 3 + 1] * elapsed * 0.8 - 4.9 * elapsed * elapsed;
      pos[i * 3 + 2] = velocities[i * 3 + 2] * elapsed * 0.8;
    }
    geo.attributes.position.needsUpdate = true;
    (ref.current.material as THREE.PointsMaterial).opacity = Math.max(0, 1 - elapsed * 0.55);
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={color}
        size={0.08}
        sizeAttenuation
        transparent
        opacity={1}
        depthWrite={false}
      />
    </points>
  );
}

function ShockwaveRing({ color }: { color: string }) {
  const ref = useRef<THREE.Mesh>(null!);
  const startTime = useRef(Date.now());

  useFrame(() => {
    const elapsed = (Date.now() - startTime.current) / 1000;
    ref.current.scale.setScalar(1 + elapsed * 4);
    (ref.current.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.8 - elapsed * 0.7);
  });

  return (
    <mesh ref={ref}>
      <torusGeometry args={[0.5, 0.04, 8, 64]} />
      <meshBasicMaterial color={color} transparent opacity={0.8} />
    </mesh>
  );
}

export default function LevelUpExplosion({
  rankColor = "#7b5cff",
  visible = true,
}: {
  rankColor?: string;
  visible?: boolean;
}) {
  if (!visible) return null;

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 70 }}
      gl={{ antialias: true, alpha: true }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    >
      <ExplosionParticles color={rankColor} count={400} />
      <ShockwaveRing color={rankColor} />
      <pointLight position={[0, 0, 2]} color={rankColor} intensity={5} distance={8} decay={2} />
    </Canvas>
  );
}
