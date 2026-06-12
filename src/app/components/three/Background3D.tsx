import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/**
 * Fixed full-screen 3D background.
 * Parallax comes from two sources:
 *  - scroll: layer groups translate vertically at different speeds (depth illusion)
 *  - mouse: camera drifts slightly toward the pointer
 */
export function Background3D() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
      <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 12], fov: 50, near: 0.1, far: 200 }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}

/** Smoothly tracked scroll (in viewport-height units) and pointer (-1..1). */
function useScrollPointer() {
  const scroll = useRef({ target: 0, current: 0 });
  const pointer = useRef({ tx: 0, ty: 0, x: 0, y: 0 });

  useEffect(() => {
    const onScroll = () => {
      scroll.current.target = window.scrollY / Math.max(1, window.innerHeight);
    };
    const onMove = (e: PointerEvent) => {
      pointer.current.tx = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.ty = (e.clientY / window.innerHeight) * 2 - 1;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return { scroll, pointer };
}

function Scene() {
  const { camera } = useThree();
  const { scroll, pointer } = useScrollPointer();

  // parallax layers: slower = farther away
  const far = useRef<THREE.Group>(null);
  const mid = useRef<THREE.Group>(null);
  const near = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    const k = 1 - Math.pow(0.001, dt); // framerate-independent lerp factor
    const s = scroll.current;
    const p = pointer.current;

    s.current = THREE.MathUtils.lerp(s.current, s.target, k);
    p.x = THREE.MathUtils.lerp(p.x, p.tx, k * 0.6);
    p.y = THREE.MathUtils.lerp(p.y, p.ty, k * 0.6);

    if (far.current) far.current.position.y = s.current * 0.6;
    if (mid.current) mid.current.position.y = s.current * 1.6;
    if (near.current) near.current.position.y = s.current * 3.2;

    camera.position.x = p.x * 0.7;
    camera.position.y = -p.y * 0.5;
    camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <fog attach="fog" args={["#04060f", 18, 60]} />
      <ambientLight intensity={0.4} />
      <pointLight position={[8, 6, 8]} intensity={120} color="#22d3ee" />
      <pointLight position={[-8, -4, 6]} intensity={80} color="#a78bfa" />

      <group ref={far} position={[0, 0, -25]}>
        <ParticleField count={2500} spread={60} color="#5eead4" size={0.09} />
      </group>

      <group ref={mid} position={[0, 0, -10]}>
        <NeuralNetwork position={[6.5, 0.5, 0]} />
        <FloatingShape
          position={[-8, 2, -4]}
          color="#a78bfa"
          geometry="icosahedron"
          scale={2.2}
          speed={0.15}
        />
        <ParticleField count={900} spread={35} color="#22d3ee" size={0.06} />
      </group>

      <group ref={near} position={[0, 0, -2]}>
        <FloatingShape
          position={[-7, -6, -2]}
          color="#22d3ee"
          geometry="torusKnot"
          scale={1.1}
          speed={0.25}
        />
        <FloatingShape
          position={[8, -14, -3]}
          color="#f472b6"
          geometry="octahedron"
          scale={1.4}
          speed={0.2}
        />
      </group>
    </>
  );
}

function FloatingShape({
  position,
  color,
  geometry,
  scale = 1,
  speed = 0.2,
}: {
  position: [number, number, number];
  color: string;
  geometry: "icosahedron" | "torusKnot" | "octahedron";
  scale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const t0 = useMemo(() => Math.random() * 100, []);

  useFrame(({ clock }) => {
    const m = ref.current;
    if (!m) return;
    const t = clock.elapsedTime + t0;
    m.rotation.x = t * speed;
    m.rotation.y = t * speed * 0.7;
    m.position.y = position[1] + Math.sin(t * 0.5) * 0.4;
  });

  return (
    <mesh ref={ref} position={position} scale={scale}>
      {geometry === "icosahedron" && <icosahedronGeometry args={[1, 1]} />}
      {geometry === "torusKnot" && <torusKnotGeometry args={[0.8, 0.25, 96, 16]} />}
      {geometry === "octahedron" && <octahedronGeometry args={[1, 0]} />}
      <meshStandardMaterial
        color={color}
        wireframe
        transparent
        opacity={0.35}
        emissive={color}
        emissiveIntensity={0.4}
      />
    </mesh>
  );
}

function ParticleField({
  count,
  spread,
  color,
  size,
}: {
  count: number;
  spread: number;
  color: string;
  size: number;
}) {
  const ref = useRef<THREE.Points>(null);

  const geom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const rng = mulberry32(count); // deterministic per layer
    for (let i = 0; i < count; i++) {
      pos[i * 3 + 0] = (rng() - 0.5) * spread;
      pos[i * 3 + 1] = (rng() - 0.5) * spread * 2.5; // tall so it covers full scroll
      pos[i * 3 + 2] = (rng() - 0.5) * spread * 0.4;
    }
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  }, [count, spread]);

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.015;
  });

  return (
    <points ref={ref} geometry={geom}>
      <pointsMaterial
        size={size}
        color={color}
        transparent
        opacity={0.55}
        sizeAttenuation
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Abstract MLP: 4 layers of glowing nodes with connecting edges and a pulse. */
function NeuralNetwork({ position }: { position: [number, number, number] }) {
  const group = useRef<THREE.Group>(null);
  const pulseMat = useRef<THREE.LineBasicMaterial>(null);

  const { nodes, edges } = useMemo(() => {
    const layers = [4, 6, 6, 3];
    const gapX = 2.2;
    const gapY = 1.1;
    const nodes: THREE.Vector3[] = [];
    const layerStart: number[] = [];
    layers.forEach((n, li) => {
      layerStart.push(nodes.length);
      for (let i = 0; i < n; i++) {
        nodes.push(
          new THREE.Vector3(
            (li - (layers.length - 1) / 2) * gapX,
            (i - (n - 1) / 2) * gapY,
            0
          )
        );
      }
    });
    const pts: number[] = [];
    for (let li = 0; li < layers.length - 1; li++) {
      for (let a = 0; a < layers[li]; a++) {
        for (let b = 0; b < layers[li + 1]; b++) {
          const va = nodes[layerStart[li] + a];
          const vb = nodes[layerStart[li + 1] + b];
          pts.push(va.x, va.y, va.z, vb.x, vb.y, vb.z);
        }
      }
    }
    const edges = new THREE.BufferGeometry();
    edges.setAttribute("position", new THREE.BufferAttribute(new Float32Array(pts), 3));
    return { nodes, edges };
  }, []);

  useFrame(({ clock }) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.elapsedTime * 0.2) * 0.35 + 0.4;
    }
    if (pulseMat.current) {
      pulseMat.current.opacity = 0.12 + 0.1 * (0.5 + 0.5 * Math.sin(clock.elapsedTime * 2));
    }
  });

  return (
    <group ref={group} position={position}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial
          ref={pulseMat}
          color="#22d3ee"
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
      {nodes.map((v, i) => (
        <mesh key={i} position={v}>
          <sphereGeometry args={[0.11, 12, 12]} />
          <meshStandardMaterial
            color="#67e8f9"
            emissive="#22d3ee"
            emissiveIntensity={1.2}
            transparent
            opacity={0.9}
          />
        </mesh>
      ))}
    </group>
  );
}

function mulberry32(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}
