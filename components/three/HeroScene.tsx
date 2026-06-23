"use client";
import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import * as THREE from "three";

function ShadowParticles({ rankColor }: { rankColor: string }) {
  const ref = useRef<THREE.Points>(null!);
  const count = 1200;

  const positions = useMemo<Float32Array>(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * 0.04;
    ref.current.rotation.x = Math.sin(t * 0.02) * 0.15;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color={rankColor}
        size={0.04}
        sizeAttenuation
        depthWrite={false}
        opacity={0.7}
      />
    </Points>
  );
}

function GatePortal({ rankColor }: { rankColor: string }) {
  const outerRef = useRef<THREE.Mesh>(null!);
  const innerRef = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    outerRef.current.rotation.z = t * 0.3;
    outerRef.current.rotation.x = Math.sin(t * 0.5) * 0.2;
    innerRef.current.rotation.z = -t * 0.6;
    innerRef.current.scale.setScalar(1 + Math.sin(t * 2) * 0.05);
  });

  return (
    <group position={[0, 0, -2]}>
      <mesh ref={outerRef}>
        <torusGeometry args={[2.2, 0.03, 8, 80]} />
        <meshBasicMaterial color={rankColor} transparent opacity={0.6} />
      </mesh>
      <mesh rotation={[0.5, 0, 0]}>
        <torusGeometry args={[1.8, 0.015, 8, 60]} />
        <meshBasicMaterial color={rankColor} transparent opacity={0.35} />
      </mesh>
      <mesh ref={innerRef}>
        <circleGeometry args={[1.6, 64]} />
        <meshBasicMaterial color={rankColor} transparent opacity={0.04} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshBasicMaterial color={rankColor} />
      </mesh>
    </group>
  );
}

function MagicalDumbbell({
  position,
  color,
  speed,
}: {
  position: [number, number, number];
  color: string;
  speed: number;
}) {
  const meshRef = useRef<THREE.Group>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * speed;
    meshRef.current.position.y = position[1] + Math.sin(t) * 0.3;
    meshRef.current.rotation.y = t * 0.5;
    meshRef.current.rotation.x = t * 0.3;
    meshRef.current.rotation.z = t * 0.2;
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Handle */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.02, 0.02, 0.4, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.6} />
      </mesh>
      {/* Left Plate */}
      <mesh position={[-0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.06, 6]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.8} />
      </mesh>
      {/* Right Plate */}
      <mesh position={[0.15, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.12, 0.12, 0.06, 6]} />
        <meshBasicMaterial color={color} wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
}

function GridLines() {
  const lineRef = useRef<THREE.LineSegments>(null!);

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const verts: number[] = [];
    const size = 12;
    const step = 2;
    for (let i = -size; i <= size; i += step) {
      verts.push(i, -4, -8, i, -4, 8);
      verts.push(-size, -4, i, size, -4, i);
    }
    geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
    return geo;
  }, []);

  useFrame(({ clock }) => {
    lineRef.current.position.z = (clock.getElapsedTime() * 0.3) % 2;
  });

  return (
    <lineSegments ref={lineRef} geometry={geometry}>
      <lineBasicMaterial color="#131326" transparent opacity={0.6} />
    </lineSegments>
  );
}

export default function HeroScene({ rankColor = "#7b5cff" }: { rankColor?: string }) {
  const dumbbells = useMemo(
    () => [
      { position: [-3.5, 1.2, -1]   as [number, number, number], color: "#7b5cff", speed: 0.8 },
      { position: [3.2,  0.8, -0.5]  as [number, number, number], color: "#4d9fff", speed: 1.1 },
      { position: [-2.8, -1.5, -1.5] as [number, number, number], color: "#c9a227", speed: 0.6 },
      { position: [4.0, -0.5, -2]    as [number, number, number], color: "#cc44ff", speed: 0.9 },
      { position: [0.5,  2.2, -1.8]  as [number, number, number], color: rankColor, speed: 1.2 },
    ],
    [rankColor]
  );

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
    >
      <GridLines />
      <ShadowParticles rankColor={rankColor} />
      <GatePortal rankColor={rankColor} />
      {dumbbells.map((c, i) => (
        <MagicalDumbbell key={i} {...c} />
      ))}
    </Canvas>
  );
}
