"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Component, useRef } from "react";
import type { ReactNode } from "react";
import type { Group, Mesh } from "three";

export interface SceneCanvasProps {
  spaceId: string;
  onSelect: (id: string) => void;
  resolvedObjects?: string[];
  liminalEnv?: "morning-corridor" | "rain-courtyard" | "stillwater-room";
  breathingActive?: boolean;
  reframedCount?: number;
}

function ClickableMesh({
  position,
  size,
  color,
  emissive = "#000000",
  emissiveIntensity = 0,
  onPick,
  sphere = false,
  rotation = [0, 0, 0] as [number, number, number],
  opacity = 1,
}: {
  position: [number, number, number];
  size: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  onPick: () => void;
  sphere?: boolean;
  rotation?: [number, number, number];
  opacity?: number;
}) {
  return (
    <mesh
      position={position}
      rotation={rotation}
      onClick={(event) => {
        event.stopPropagation();
        onPick();
      }}
      castShadow
      receiveShadow
    >
      {sphere ? <sphereGeometry args={[size[0], 28, 28]} /> : <boxGeometry args={size} />}
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={emissiveIntensity}
        roughness={0.5}
        metalness={0.08}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  );
}

function BreathingOrb({ active, color, onPick }: { active: boolean; color: string; onPick: () => void }) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const scale = active ? 1 + 0.28 * Math.sin(t * 0.63) : 1 + 0.05 * Math.sin(t * 0.9);
    ref.current.scale.set(scale, scale, scale);
    ref.current.position.y = 0.55 + 0.14 * Math.sin(t * 0.63);
  });
  return (
    <mesh
      ref={ref}
      position={[0, 0.55, 0.8]}
      onClick={(e) => {
        e.stopPropagation();
        onPick();
      }}
      castShadow
    >
      <sphereGeometry args={[0.62, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={active ? 0.65 : 0.25}
        roughness={0.25}
        metalness={0.1}
      />
    </mesh>
  );
}

function FloatingCrystal({
  position,
  color,
  stabilized,
  speed,
  onPick,
}: {
  position: [number, number, number];
  color: string;
  stabilized: boolean;
  speed: number;
  onPick: () => void;
}) {
  const ref = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.rotation.y = t * (stabilized ? 0.3 : speed);
    ref.current.rotation.x = stabilized ? 0 : Math.sin(t * speed) * 0.45;
    ref.current.position.y = position[1] + Math.sin(t * 1.1 + position[0]) * 0.14;
  });
  return (
    <mesh
      ref={ref}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onPick();
      }}
      castShadow
    >
      {stabilized ? <octahedronGeometry args={[0.62, 0]} /> : <icosahedronGeometry args={[0.68, 0]} />}
      <meshStandardMaterial
        color={stabilized ? "#e8c882" : color}
        emissive={stabilized ? "#c99a42" : color}
        emissiveIntensity={stabilized ? 0.45 : 0.28}
        roughness={0.3}
        metalness={0.2}
      />
    </mesh>
  );
}

function OrbitingRing() {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = clock.getElapsedTime() * 0.14;
  });
  return (
    <group ref={ref} position={[0, -1.05, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.5, 3.65, 64]} />
        <meshStandardMaterial color="#70b8c8" emissive="#42859c" emissiveIntensity={0.4} side={2} />
      </mesh>
    </group>
  );
}

function RoomScene({
  spaceId,
  onSelect,
  resolvedObjects = [],
  liminalEnv = "morning-corridor",
  breathingActive = false,
  reframedCount = 0,
}: SceneCanvasProps) {
  const isLiminal = spaceId === "liminal-chamber";
  const isObservatory = spaceId === "cognitive-observatory";

  const has = (id: string) => resolvedObjects.includes(id);
  const lampCalm = has("lamp");
  const screenOff = has("screen");
  const clockTurned = has("clock");
  const deskCleared = has("desk");

  const liminalPalette =
    liminalEnv === "rain-courtyard"
      ? { bg: "#0d1f26", floor: "#163540", light: "#64b6c9", orb: "#74d4df" }
      : liminalEnv === "stillwater-room"
        ? { bg: "#091724", floor: "#12344d", light: "#7cc8e8", orb: "#8ce0f5" }
        : { bg: "#142236", floor: "#223b54", light: "#e8c496", orb: "#f0d3a5" };

  const bgColor = isLiminal
    ? liminalPalette.bg
    : isObservatory
      ? "#0d1229"
      : lampCalm
        ? "#111a26"
        : "#1a2838";

  return (
    <>
      <color attach="background" args={[bgColor]} />
      <fog attach="fog" args={[bgColor, 9, 23]} />
      <ambientLight intensity={lampCalm ? 0.95 : 1.35} />
      <directionalLight
        position={[4, 7, 5]}
        intensity={lampCalm ? 1.5 : 2.3}
        color={lampCalm ? "#ffd8a8" : "#dceaff"}
        castShadow
      />
      <pointLight
        position={[-3.2, 2.2, -2.5]}
        intensity={isLiminal ? 2.2 : lampCalm ? 2.4 : 1.0}
        color={isLiminal ? liminalPalette.light : lampCalm ? "#ffb969" : "#89b8ff"}
      />

      {/* Floor */}
      <mesh position={[0, -1.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial
          color={isLiminal ? liminalPalette.floor : isObservatory ? "#161b38" : "#2f3d4d"}
          roughness={0.85}
        />
      </mesh>

      {/* ROOM 1: STIMULUS CONTROL BEDROOM */}
      {!isLiminal && !isObservatory && (
        <>
          {/* Back & side architectural walls */}
          <mesh position={[0, 1.4, -3.6]}>
            <boxGeometry args={[9.5, 5.4, 0.2]} />
            <meshStandardMaterial color={lampCalm ? "#1e2e40" : "#263b50"} />
          </mesh>
          {/* Window */}
          <mesh position={[-3.2, 0.7, -3.45]}>
            <boxGeometry args={[2.3, 2.4, 0.08]} />
            <meshStandardMaterial color="#4b728a" emissive="#1c4a63" emissiveIntensity={lampCalm ? 0.2 : 0.45} />
          </mesh>
          {/* Bed & Pillow */}
          <ClickableMesh position={[-1.2, -0.35, -0.4]} size={[2.5, 0.75, 1.55]} color="#687d92" onPick={() => onSelect("bed")} />
          <ClickableMesh position={[-2.0, 0.2, -0.4]} size={[0.7, 0.24, 1.1]} color="#d8e0e6" onPick={() => onSelect("bed")} />
          {/* Warm Bedside Lamp */}
          <ClickableMesh
            position={[-3.0, 0.65, -2.2]}
            size={[0.42, 1.45, 0.42]}
            color={lampCalm ? "#f2b866" : "#d8e6f5"}
            emissive={lampCalm ? "#e89b3c" : "#7ca8db"}
            emissiveIntensity={lampCalm ? 0.8 : 0.35}
            onPick={() => onSelect("lamp")}
          />
          {/* Work Desk (slides away slightly when resolved) */}
          <ClickableMesh
            position={[deskCleared ? 3.2 : 2.1, -0.45, -0.9]}
            size={[1.25, 1.1, 0.65]}
            color={deskCleared ? "#293c4f" : "#3a5570"}
            onPick={() => onSelect("desk")}
          />
          {/* Blue-light Screen / Phone */}
          <ClickableMesh
            position={[deskCleared ? 3.2 : 2.1, 0.3, -0.9]}
            size={[0.85, 0.45, 0.08]}
            color={screenOff ? "#1d2733" : "#4db8ff"}
            emissive={screenOff ? "#000000" : "#2fa8ff"}
            emissiveIntensity={screenOff ? 0 : 1.15}
            onPick={() => onSelect("screen")}
          />
          {/* Glowing Bedside Clock (rotates away when resolved) */}
          <ClickableMesh
            position={[0.8, -0.55, -2.0]}
            size={[0.46, 0.38, 0.36]}
            rotation={[0, clockTurned ? Math.PI : 0, 0]}
            color={clockTurned ? "#475766" : "#c75d52"}
            emissive={clockTurned ? "#000000" : "#e04838"}
            emissiveIntensity={clockTurned ? 0 : 0.9}
            onPick={() => onSelect("clock")}
          />
          {/* Cozy Reading Chair for 15-20 min rule */}
          <ClickableMesh position={[2.8, -0.55, 1.5]} size={[0.95, 0.85, 0.95]} color="#6f8c82" onPick={() => onSelect("bed")} />
        </>
      )}

      {/* ROOM 2: LIMINAL DOWN-REGULATION CHAMBER */}
      {isLiminal && (
        <>
          {/* Reflective water pool */}
          <mesh position={[0, -0.82, -1.3]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[6.8, 4.4]} />
            <meshStandardMaterial color={liminalPalette.light} roughness={0.14} metalness={0.35} transparent opacity={0.65} />
          </mesh>
          {/* Architectural colonnade pillars */}
          {[-3.8, -1.9, 1.9, 3.8].map((x) => (
            <mesh key={x} position={[x, 1.4, -3.5]} castShadow>
              <boxGeometry args={[0.32, 5.2, 0.32]} />
              <meshStandardMaterial color="#36556b" roughness={0.7} />
            </mesh>
          ))}
          <ClickableMesh position={[-2.4, 0.1, -1.2]} size={[0.55, 0.55, 0.55]} sphere color="#6ec5d8" emissive="#3c9ab0" emissiveIntensity={0.35} onPick={() => onSelect("water")} />
          <ClickableMesh position={[2.3, 0.7, -2.5]} size={[0.5, 1.8, 0.5]} color="#e3c99f" emissive="#c49d64" emissiveIntensity={0.35} onPick={() => onSelect("light")} />
          <BreathingOrb active={breathingActive} color={liminalPalette.orb} onPick={() => onSelect("breath")} />
        </>
      )}

      {/* ROOM 3: COGNITIVE REFRAMING OBSERVATORY (CBT + CBT-I) */}
      {isObservatory && (
        <>
          <mesh position={[0, -1.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.9, 64]} />
            <meshStandardMaterial color="#1f2345" roughness={0.65} />
          </mesh>
          <OrbitingRing />
          <FloatingCrystal position={[-2.1, 0.55, -0.9]} color="#d4687a" stabilized={reframedCount >= 1} speed={0.85} onPick={() => onSelect("thought")} />
          <FloatingCrystal position={[0.1, 1.45, -1.8]} color="#78b7d4" stabilized={reframedCount >= 2} speed={0.65} onPick={() => onSelect("evidence")} />
          <FloatingCrystal position={[2.1, 0.6, -0.7]} color="#9d83e0" stabilized={reframedCount >= 3} speed={0.75} onPick={() => onSelect("balance")} />
        </>
      )}
    </>
  );
}

class SceneErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error: Error) {
    console.error("[BiWave 3D scene]", error.message);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-fallback">
          Không gian 3D không thể khởi tạo trên thiết bị này. Bạn vẫn có thể dùng bảng tương tác bên cạnh.
        </div>
      );
    }
    return this.props.children;
  }
}

export function SceneCanvas(props: SceneCanvasProps) {
  return (
    <div className="scene-canvas">
      <SceneErrorBoundary>
        <Canvas
          shadows
          camera={{ position: [6.8, 4.4, 7.8], fov: 42 }}
          dpr={[1, 1.5]}
          fallback={<div className="scene-fallback">Thiết bị chưa hỗ trợ WebGL. Bạn vẫn có thể dùng bảng tương tác bên cạnh.</div>}
        >
          <RoomScene {...props} />
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
