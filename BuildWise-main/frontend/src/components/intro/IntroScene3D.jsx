import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Grid } from '@react-three/drei';
import * as THREE from 'three';

function clamp01(val) {
  return Math.max(0, Math.min(1, val));
}

function segmentProgress(scroll, start, end) {
  const t = clamp01((scroll - start) / (end - start));
  return 1 - (1 - t) ** 3;
}

/**
 * Scroll-assembled modern architectural villa.
 * Reads scrollProgressRef directly inside useFrame for 60fps zero-re-render motion.
 */
function ModernVilla({ scrollProgressRef }) {
  const villaRootRef = useRef(null);
  const plinthRef = useRef(null);
  const poolRef = useRef(null);
  const groundFloorRef = useRef(null);
  const pergolaRef = useRef(null);
  const upperSuiteRef = useRef(null);
  const roofRef = useRef(null);
  const landscapeRef = useRef(null);

  useFrame((state, delta) => {
    const p = clamp01(scrollProgressRef.current ?? 0);
    const dt = Math.min(delta, 0.05);

    // Subtle overall turntable rotation driven by scroll
    if (villaRootRef.current) {
      const targetRotY = -0.35 + p * 0.95;
      villaRootRef.current.rotation.y = THREE.MathUtils.lerp(
        villaRootRef.current.rotation.y,
        targetRotY,
        dt * 6
      );
    }

    // Stage 1: Foundation plinth & pool (0.0 -> 0.25)
    const s1 = segmentProgress(p, 0.0, 0.22);
    if (plinthRef.current) {
      plinthRef.current.position.y = THREE.MathUtils.lerp(-0.4, 0, s1);
      plinthRef.current.scale.setScalar(THREE.MathUtils.lerp(0.88, 1, s1));
    }
    if (poolRef.current) {
      poolRef.current.scale.set(1, Math.max(0.05, s1), 1);
    }

    // Stage 2: Ground floor pavilion & timber pergola (0.16 -> 0.50)
    const s2 = segmentProgress(p, 0.14, 0.46);
    if (groundFloorRef.current) {
      groundFloorRef.current.position.y = THREE.MathUtils.lerp(1.4, 0, s2);
      groundFloorRef.current.scale.y = Math.max(0.01, s2);
      groundFloorRef.current.visible = s2 > 0.01;
    }
    if (pergolaRef.current) {
      pergolaRef.current.position.x = THREE.MathUtils.lerp(-3.4, -2.15, s2);
      pergolaRef.current.position.y = THREE.MathUtils.lerp(1.8, 0, s2);
      pergolaRef.current.visible = s2 > 0.04;
    }

    // Stage 3: Cantilevered upper floor suite (0.42 -> 0.76)
    const s3 = segmentProgress(p, 0.40, 0.74);
    if (upperSuiteRef.current) {
      upperSuiteRef.current.position.y = THREE.MathUtils.lerp(3.2, 1.52, s3);
      upperSuiteRef.current.position.x = THREE.MathUtils.lerp(1.8, 0.25, s3);
      upperSuiteRef.current.scale.y = Math.max(0.01, s3);
      upperSuiteRef.current.visible = s3 > 0.01;
    }

    // Stage 4: Architectural roof canopy & landscaping (0.68 -> 0.96)
    const s4 = segmentProgress(p, 0.66, 0.95);
    if (roofRef.current) {
      roofRef.current.position.y = THREE.MathUtils.lerp(4.9, 2.95, s4);
      roofRef.current.scale.setScalar(THREE.MathUtils.lerp(0.85, 1, s4));
      roofRef.current.visible = s4 > 0.01;
    }
    if (landscapeRef.current) {
      landscapeRef.current.position.y = THREE.MathUtils.lerp(-0.6, 0, s4);
      landscapeRef.current.scale.setScalar(Math.max(0.01, s4));
      landscapeRef.current.visible = s4 > 0.02;
    }

    // Scroll-coupled camera orbit + mouse parallax
    const cam = state.camera;
    const angle = 0.65 + p * 0.72 + state.pointer.x * 0.16;
    const radius = THREE.MathUtils.lerp(9.6, 8.2, Math.sin(p * Math.PI) * 0.4 + p * 0.35);
    const camY = THREE.MathUtils.lerp(3.8, 4.6, p) + state.pointer.y * 0.35;

    cam.position.x = THREE.MathUtils.lerp(cam.position.x, Math.sin(angle) * radius, dt * 4);
    cam.position.z = THREE.MathUtils.lerp(cam.position.z, Math.cos(angle) * radius, dt * 4);
    cam.position.y = THREE.MathUtils.lerp(cam.position.y, camY, dt * 4);
    cam.lookAt(0, 1.25, 0);
  });

  return (
    <group ref={villaRootRef}>
      {/* Stage 1: Foundation Plinth & Courtyard Deck */}
      <group ref={plinthRef}>
        <mesh position={[0, 0.1, 0]} receiveShadow castShadow>
          <boxGeometry args={[6.8, 0.2, 5.2]} />
          <meshStandardMaterial color="#e5e2d9" roughness={0.85} />
        </mesh>

        {/* Warm teak patio deck */}
        <mesh position={[-1.75, 0.22, 1.1]} receiveShadow>
          <boxGeometry args={[2.7, 0.06, 2.5]} />
          <meshStandardMaterial color="#b07d4f" roughness={0.7} />
        </mesh>

        {/* Entry steps */}
        <mesh position={[1.2, 0.12, 2.85]} receiveShadow>
          <boxGeometry args={[1.4, 0.08, 0.5]} />
          <meshStandardMaterial color="#d6d3cb" roughness={0.85} />
        </mesh>

        {/* Courtyard reflection pool */}
        <mesh ref={poolRef} position={[-1.75, 0.2, -1.05]} receiveShadow>
          <boxGeometry args={[2.5, 0.08, 1.9]} />
          <meshPhysicalMaterial
            color="#0e7490"
            roughness={0.08}
            metalness={0.15}
            transparent
            opacity={0.78}
          />
        </mesh>
      </group>

      {/* Stage 2: Ground Floor Living Pavilion */}
      <group ref={groundFloorRef}>
        {/* Main stone/plaster living volume */}
        <mesh position={[0.75, 0.85, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[3.9, 1.3, 3.3]} />
          <meshStandardMaterial color="#faf9f6" roughness={0.65} />
        </mesh>

        {/* Floor-to-ceiling glass curtain wall (front & side) */}
        <mesh position={[0.75, 0.85, 1.42]}>
          <boxGeometry args={[3.4, 1.12, 0.06]} />
          <meshPhysicalMaterial
            color="#0f766e"
            roughness={0.1}
            metalness={0.2}
            transparent
            opacity={0.48}
          />
        </mesh>
        <mesh position={[-1.22, 0.85, -0.25]}>
          <boxGeometry args={[0.06, 1.12, 2.7]} />
          <meshPhysicalMaterial
            color="#0f766e"
            roughness={0.1}
            metalness={0.2}
            transparent
            opacity={0.48}
          />
        </mesh>

        {/* Charcoal window frames & columns */}
        {[-0.95, 0.75, 2.45].map((x) => (
          <mesh key={x} position={[x, 0.85, 1.44]} castShadow>
            <boxGeometry args={[0.1, 1.3, 0.1]} />
            <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.35} />
          </mesh>
        ))}

        {/* Warm interior core glow */}
        <mesh position={[0.75, 0.85, 0.4]}>
          <boxGeometry args={[2.8, 0.9, 1.4]} />
          <meshStandardMaterial
            color="#fde68a"
            emissive="#f59e0b"
            emissiveIntensity={0.22}
          />
        </mesh>
      </group>

      {/* Stage 2b: Timber Pergola over Patio */}
      <group ref={pergolaRef} position={[-2.15, 0, 1.1]}>
        {/* Support columns */}
        <mesh position={[-0.9, 0.82, 0.95]} castShadow>
          <boxGeometry args={[0.11, 1.24, 0.11]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        <mesh position={[-0.9, 0.82, -0.95]} castShadow>
          <boxGeometry args={[0.11, 1.24, 0.11]} />
          <meshStandardMaterial color="#78350f" roughness={0.6} />
        </mesh>
        {/* Side beam */}
        <mesh position={[0, 1.42, 0]} castShadow>
          <boxGeometry args={[2.1, 0.09, 2.1]} />
          <meshStandardMaterial color="#92400e" roughness={0.65} wireframe={false} />
        </mesh>
        {/* Louver slats */}
        {[-0.75, -0.45, -0.15, 0.15, 0.45, 0.75].map((z) => (
          <mesh key={z} position={[0, 1.48, z]} castShadow>
            <boxGeometry args={[2.0, 0.05, 0.08]} />
            <meshStandardMaterial color="#b45309" roughness={0.6} />
          </mesh>
        ))}
      </group>

      {/* Stage 3: Cantilevered Upper Suite */}
      <group ref={upperSuiteRef} position={[0.25, 1.52, -0.15]}>
        {/* Cantilevered floor slab */}
        <mesh position={[-0.25, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.16, 3.6]} />
          <meshStandardMaterial color="#e2e8f0" roughness={0.6} />
        </mesh>

        {/* Upper bedroom suite */}
        <mesh position={[0.35, 0.72, -0.25]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.26, 2.8]} />
          <meshStandardMaterial color="#f5f4f0" roughness={0.7} />
        </mesh>

        {/* Upper panoramic glass */}
        <mesh position={[0.35, 0.72, 1.16]}>
          <boxGeometry args={[2.9, 1.02, 0.06]} />
          <meshPhysicalMaterial
            color="#0f766e"
            roughness={0.1}
            metalness={0.2}
            transparent
            opacity={0.5}
          />
        </mesh>

        {/* Timber louver accent wall */}
        {[-1.25, -1.05, -0.85, -0.65].map((x) => (
          <mesh key={x} position={[x, 0.72, 1.2]} castShadow>
            <boxGeometry args={[0.06, 1.2, 0.12]} />
            <meshStandardMaterial color="#b45309" roughness={0.55} />
          </mesh>
        ))}

        {/* Glass balcony balustrade */}
        <mesh position={[-1.95, 0.34, 0]}>
          <boxGeometry args={[0.05, 0.48, 3.5]} />
          <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.32} roughness={0.1} />
        </mesh>
        <mesh position={[-0.25, 0.34, 1.78]}>
          <boxGeometry args={[3.4, 0.48, 0.05]} />
          <meshPhysicalMaterial color="#38bdf8" transparent opacity={0.32} roughness={0.1} />
        </mesh>
      </group>

      {/* Stage 4: Architectural Overhang Roof */}
      <group ref={roofRef} position={[0.45, 2.95, -0.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[4.4, 0.16, 3.7]} />
          <meshStandardMaterial color="#1e293b" roughness={0.45} metalness={0.25} />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[4.15, 0.05, 3.45]} />
          <meshStandardMaterial color="#b45309" roughness={0.6} />
        </mesh>
      </group>

      {/* Stage 4b: Minimalist Courtyard Trees & Planters */}
      <group ref={landscapeRef}>
        {[
          { x: 2.9, z: 1.9, h: 1.05 },
          { x: -2.95, z: -2.0, h: 1.25 },
        ].map((tree, idx) => (
          <group key={idx} position={[tree.x, 0.2, tree.z]}>
            <mesh position={[0, 0.15, 0]} castShadow>
              <boxGeometry args={[0.62, 0.3, 0.62]} />
              <meshStandardMaterial color="#78716c" roughness={0.85} />
            </mesh>
            <mesh position={[0, 0.45, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.08, 0.5, 8]} />
              <meshStandardMaterial color="#78350f" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.55 + tree.h * 0.35, 0]} castShadow>
              <sphereGeometry args={[0.42, 16, 16]} />
              <meshStandardMaterial color="#4d7c0f" roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export default function IntroScene3D({ scrollProgressRef }) {
  return (
    <Canvas
      dpr={[1, 2]}
      shadows
      camera={{ position: [5.8, 3.8, 7.6], fov: 42, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: 'high-performance', alpha: false }}
      className="h-full w-full"
    >
      <color attach="background" args={['#f2f0e9']} />
      <fog attach="fog" args={['#f2f0e9', 14, 30]} />

      <ambientLight intensity={0.85} color="#fffbf5" />
      <hemisphereLight args={['#f8fafc', '#d6d3cb', 0.65]} />
      <directionalLight
        position={[8, 12, 7]}
        intensity={1.75}
        color="#fff7ed"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-6, 6, -5]} intensity={0.45} color="#e0f2fe" />

      {/* Ground shadow receiver + drafting grid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#f2f0e9" roughness={1} />
      </mesh>

      <Grid
        position={[0, 0, 0]}
        args={[36, 36]}
        cellSize={0.75}
        cellThickness={0.55}
        cellColor="#d6d3cb"
        sectionSize={3.0}
        sectionThickness={0.95}
        sectionColor="#a8a29e"
        fadeDistance={20}
        fadeStrength={1.3}
        infiniteGrid
      />

      <ModernVilla scrollProgressRef={scrollProgressRef} />
    </Canvas>
  );
}
