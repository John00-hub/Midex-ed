"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { ACESFilmicToneMapping, ExtrudeGeometry, Group, MathUtils, Shape } from "three";
import { FontLoader, type FontData } from "three/addons/loaders/FontLoader.js";
import { TextGeometry } from "three/addons/geometries/TextGeometry.js";
import helvetikerBold from "three/examples/fonts/helvetiker_bold.typeface.json";

type SculptureProps = { reducedMotion: boolean };
type OrbCanvasProps = SculptureProps & { isInView: boolean };
type DragState = { active: boolean; lastX: number; lastY: number; rotationX: number; rotationY: number };

function MonogramShape() {
  const geometry = useMemo(() => {
    const shape = new Shape();
    shape.moveTo(-1.12, -1.02);
    shape.lineTo(-1.12, 1.02);
    shape.lineTo(-0.76, 1.02);
    shape.lineTo(0, 0.08);
    shape.lineTo(0.76, 1.02);
    shape.lineTo(1.12, 1.02);
    shape.lineTo(1.12, -1.02);
    shape.lineTo(0.67, -1.02);
    shape.lineTo(0.67, 0.15);
    shape.lineTo(0, -0.67);
    shape.lineTo(-0.67, 0.15);
    shape.lineTo(-0.67, -1.02);
    shape.closePath();
    return new ExtrudeGeometry(shape, {
      depth: 0.48,
      bevelEnabled: true,
      bevelSegments: 7,
      steps: 1,
      bevelSize: 0.085,
      bevelThickness: 0.09,
      curveSegments: 10,
    });
  }, []);

  return (
    <>
      <mesh geometry={geometry} position={[0.045, 0.11, -0.34]} scale={1.055} castShadow>
        <meshStandardMaterial color="#0b1220" metalness={0.48} roughness={0.3} />
      </mesh>
      <mesh geometry={geometry} position={[0, 0.17, -0.23]} castShadow>
        <meshStandardMaterial attach="material-0" color="#775a2d" metalness={0.88} roughness={0.26} />
        <meshPhysicalMaterial attach="material-1" color="#dfc37f" metalness={0.82} roughness={0.21} clearcoat={1} clearcoatRoughness={0.13} />
      </mesh>
    </>
  );
}

function RaisedWordmark() {
  const font = useMemo(() => new FontLoader().parse(helvetikerBold as FontData), []);
  const wordGeometry = useMemo(() => {
    const geometry = new TextGeometry("MIDEX", {
      font,
      size: 0.42,
      depth: 0.1,
      curveSegments: 10,
      bevelEnabled: true,
      bevelSegments: 4,
      bevelThickness: 0.018,
      bevelSize: 0.013,
    });
    geometry.computeBoundingBox();
    if (geometry.boundingBox) geometry.translate(-(geometry.boundingBox.min.x + geometry.boundingBox.max.x) / 2, 0, 0);
    return geometry;
  }, [font]);
  const descriptorGeometry = useMemo(() => {
    const geometry = new TextGeometry("DIGITAL STUDIO", {
      font,
      size: 0.115,
      depth: 0.055,
      curveSegments: 8,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelThickness: 0.008,
      bevelSize: 0.004,
    });
    geometry.computeBoundingBox();
    if (geometry.boundingBox) geometry.translate(-(geometry.boundingBox.min.x + geometry.boundingBox.max.x) / 2, 0, 0);
    return geometry;
  }, [font]);

  return (
    <group>
      <mesh geometry={wordGeometry} position={[0.018, -1.53, 0.105]} scale={[1.035, 1.025, 1]} castShadow>
        <meshStandardMaterial color="#111622" metalness={0.48} roughness={0.31} />
      </mesh>
      <mesh geometry={wordGeometry} position={[0, -1.5, 0.16]} castShadow>
        <meshStandardMaterial attach="material-0" color="#806239" metalness={0.82} roughness={0.26} />
        <meshPhysicalMaterial attach="material-1" color="#eedaa1" metalness={0.83} roughness={0.2} clearcoat={1} clearcoatRoughness={0.13} />
      </mesh>
      <mesh geometry={descriptorGeometry} position={[0.01, -1.82, 0.11]} scale={[1.035, 1.02, 1]}>
        <meshStandardMaterial color="#101622" metalness={0.45} roughness={0.32} />
      </mesh>
      <mesh geometry={descriptorGeometry} position={[0, -1.795, 0.15]}>
        <meshStandardMaterial attach="material-0" color="#806239" metalness={0.8} roughness={0.25} />
        <meshPhysicalMaterial attach="material-1" color="#d8c28f" metalness={0.78} roughness={0.22} clearcoat={0.8} clearcoatRoughness={0.16} />
      </mesh>
    </group>
  );
}

function KineticMonogram({ reducedMotion }: SculptureProps) {
  const sculpture = useRef<Group>(null);
  const drag = useRef<DragState>({ active: false, lastX: 0, lastY: 0, rotationX: 0, rotationY: 0 });
  const invalidate = useThree((state) => state.invalidate);
  const canvas = useThree((state) => state.gl.domElement);

  useEffect(() => {
    const handleKeyboardRotate = (event: Event) => {
      const detail = (event as CustomEvent<{ x: number; y: number }>).detail;
      if (!detail || !sculpture.current) return;
      drag.current.rotationY = MathUtils.clamp(drag.current.rotationY + detail.x, -0.68, 0.68);
      drag.current.rotationX = MathUtils.clamp(drag.current.rotationX + detail.y, -0.85, 0.85);
      invalidate();
    };
    window.addEventListener("midex-orb-keyboard-rotate", handleKeyboardRotate);
    return () => window.removeEventListener("midex-orb-keyboard-rotate", handleKeyboardRotate);
  }, [invalidate]);

  const beginDrag = (event: ThreeEvent<PointerEvent>) => {
    if (event.nativeEvent.button !== 0) return;
    event.stopPropagation();
    drag.current.active = true;
    drag.current.lastX = event.nativeEvent.clientX;
    drag.current.lastY = event.nativeEvent.clientY;
    canvas.setPointerCapture(event.pointerId);
    invalidate();
  };

  const moveDrag = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    event.stopPropagation();
    const deltaX = event.nativeEvent.clientX - drag.current.lastX;
    const deltaY = event.nativeEvent.clientY - drag.current.lastY;
    drag.current.lastX = event.nativeEvent.clientX;
    drag.current.lastY = event.nativeEvent.clientY;
    drag.current.rotationY = MathUtils.clamp(drag.current.rotationY + deltaX * 0.007, -0.68, 0.68);
    drag.current.rotationX = MathUtils.clamp(drag.current.rotationX + deltaY * 0.007, -0.85, 0.85);
    invalidate();
  };

  const endDrag = (event: ThreeEvent<PointerEvent>) => {
    if (!drag.current.active) return;
    drag.current.active = false;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    invalidate();
  };

  useFrame((state, delta) => {
    if (!sculpture.current) return;
    const time = state.clock.elapsedTime;
    const pointerX = reducedMotion ? 0 : state.pointer.x * 0.2;
    const pointerY = reducedMotion ? 0 : state.pointer.y * 0.14;
    const idleX = reducedMotion ? 0 : Math.sin(time * 0.27) * 0.055;
    const idleY = reducedMotion ? 0 : time * 0.085;
    const idleZ = reducedMotion ? 0 : Math.cos(time * 0.2) * 0.025;
    const scrollAmount = typeof window === "undefined" ? 0 : Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);

    sculpture.current.rotation.x = MathUtils.damp(sculpture.current.rotation.x, pointerY + idleX + drag.current.rotationX, 4, delta);
    sculpture.current.rotation.y = MathUtils.damp(sculpture.current.rotation.y, pointerX + idleY + drag.current.rotationY + (reducedMotion ? 0 : scrollAmount * 0.22), 3, delta);
    sculpture.current.rotation.z = MathUtils.damp(sculpture.current.rotation.z, idleZ, 3, delta);
    sculpture.current.position.y = reducedMotion ? 0 : Math.sin(time * 0.68) * 0.04 - scrollAmount * 0.045;
  });

  return (
    <group
      ref={sculpture}
      onPointerDown={beginDrag}
      onPointerMove={moveDrag}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={() => { drag.current.active = false; }}
    >
      <KineticRings />
      <MonogramShape />
      <RaisedWordmark />
      <mesh position={[1.42, 0.85, 0.18]}>
        <sphereGeometry args={[0.095, 32, 32]} />
        <meshPhysicalMaterial color="#fff0bc" metalness={0.86} roughness={0.12} clearcoat={1} />
      </mesh>
      <mesh position={[-1.38, -0.84, 0.2]}>
        <sphereGeometry args={[0.065, 24, 24]} />
        <meshStandardMaterial color="#a4d6d3" emissive="#347980" emissiveIntensity={0.38} metalness={0.66} roughness={0.19} />
      </mesh>
    </group>
  );
}

function KineticRings() {
  return (
    <group position={[0, 0.12, -0.45]}>
      <mesh rotation={[1.14, 0.24, 0.52]}>
        <torusGeometry args={[1.66, 0.016, 10, 192]} />
        <meshStandardMaterial color="#f5e7bf" metalness={0.82} roughness={0.18} transparent opacity={0.95} />
      </mesh>
      <mesh rotation={[-0.55, 0.68, -0.32]}>
        <torusGeometry args={[1.84, 0.01, 8, 192]} />
        <meshBasicMaterial color="#98afd6" transparent opacity={0.52} />
      </mesh>
    </group>
  );
}

export default function OrbCanvas({ reducedMotion, isInView }: OrbCanvasProps) {
  return (
    <Canvas
      className="orb-canvas"
      frameloop={isInView && !reducedMotion ? "always" : "demand"}
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 5.9], fov: 39 }}
      gl={{ alpha: true, antialias: true, powerPreference: "low-power", toneMapping: ACESFilmicToneMapping, toneMappingExposure: 1.13 }}
      fallback={<div className="webgl-message">A point of view, built in three dimensions.</div>}
    >
      <ambientLight intensity={0.88} />
      <directionalLight position={[2.7, 3.8, 4.8]} intensity={4.4} color="#fff2cd" />
      <directionalLight position={[-3.5, 0.7, 2.6]} intensity={2.2} color="#b9d2f2" />
      <pointLight position={[-2.7, 1.1, 2.2]} intensity={12} distance={7} color="#d8e5ff" />
      <pointLight position={[2.9, -1.8, -2]} intensity={17} distance={7} color="#e7b867" />
      <pointLight position={[0.2, 2.3, -1.4]} intensity={7} distance={6} color="#ffe2aa" />
      <KineticMonogram reducedMotion={reducedMotion} />
    </Canvas>
  );
}
