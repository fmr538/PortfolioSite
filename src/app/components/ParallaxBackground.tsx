import * as THREE from "three";
import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

type ParallaxBackgroundProps = {
    /** Higher = more movement per scroll */
    intensity?: number;
    /** Optional: if you want an image layer behind everything (put the file in /public) */
    imageUrl?: string;
    /** Canvas z-index (your content should be > this) */
    zIndex?: number;
};

export function ParallaxBackground({
    intensity = 0.6,
    imageUrl,
    zIndex = 0,
}: ParallaxBackgroundProps) {
    return (
        <div
        style={{
            position: "fixed",
            inset: 0,
            zIndex,
            pointerEvents: "none",
        }}
        aria-hidden="true"
        >
        <Canvas
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
        camera={{ position: [0, 0, 8], fov: 45, near: 0.1, far: 200 }}
        >
        <Scene intensity={intensity} imageUrl={imageUrl} />
        </Canvas>
        </div>
    );
}

function Scene({ intensity, imageUrl }: { intensity: number; imageUrl?: string }) {
    const { camera, viewport } = useThree();

    // Scroll tracking (smooth)
    const target = useRef(0);
    const current = useRef(0);

    useEffect(() => {
        const onScroll = () => {
            // 1 unit per viewport height scrolled
            target.current = window.scrollY / Math.max(1, window.innerHeight);
        };
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // Procedural textures (no assets needed)
    const gridTex = useMemo(() => makeGridTexture(1024, 1024), []);
    const noiseTex = useMemo(() => makeNoiseTexture(512, 512), []);

    // Optional background image
    const bgTex = useMemo(() => {
        if (!imageUrl) return null;
        const loader = new THREE.TextureLoader();
        const t = loader.load(imageUrl);
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
        t.minFilter = THREE.LinearMipmapLinearFilter;
        t.magFilter = THREE.LinearFilter;
        return t;
    }, [imageUrl]);

    useFrame((_, dt) => {
        // Smooth scroll
        const lerp = 1 - Math.pow(0.001, dt); // framerate independent
        current.current = THREE.MathUtils.lerp(current.current, target.current, lerp);

        // Move camera with scroll (parallax comes from different Z layers)
        camera.position.y = -current.current * intensity * 1.4;

        // Small extra motion so it feels alive
        camera.position.x = Math.sin(current.current * 0.15) * 0.2 * intensity;
        camera.lookAt(0, camera.position.y, 0);
    });

    // Scale big planes to cover viewport at any scroll position
    const coverW = viewport.width * 1.4;
    const coverH = viewport.height * 1.4;

    return (
        <>
        {/* Subtle dark base */}
        <color attach="background" args={["#000000"]} />

        {/* Stars (far) */}
        <Stars count={1800} radius={80} />

        {/* Optional image layer behind everything (very far) */}
        {bgTex && (
            <mesh position={[0, 0, -70]}>
            <planeGeometry args={[coverW * 6, coverH * 6, 1, 1]} />
            <meshBasicMaterial map={bgTex} transparent opacity={0.25} />
            </mesh>
        )}

        {/* Noise fog layer (far-mid) */}
        <mesh position={[0, 0, -35]}>
        <planeGeometry args={[coverW * 4, coverH * 4, 1, 1]} />
        <meshBasicMaterial
        map={noiseTex}
        transparent
        opacity={0.18}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        />
        </mesh>

        {/* “Data grid” layer (mid) */}
        <GridPlane texture={gridTex} size={[coverW * 3, coverH * 3]} z={-18} />

        {/* Foreground faint overlay (near) */}
        <mesh position={[0, 0, -8]}>
        <planeGeometry args={[coverW * 2.4, coverH * 2.4, 1, 1]} />
        <meshBasicMaterial
        map={noiseTex}
        transparent
        opacity={0.10}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        />
        </mesh>

        {/* Dim light haze */}
        <ambientLight intensity={0.5} />
        </>
    );
}

function GridPlane({
    texture,
    size,
    z,
}: {
    texture: THREE.Texture;
    size: [number, number];
    z: number;
}) {
    const meshRef = useRef<THREE.Mesh>(null);

    useFrame((state, dt) => {
        const m = meshRef.current;
        if (!m) return;
        // slow drift/tilt so grid feels 3D
        m.rotation.z += dt * 0.02;
        m.rotation.x = THREE.MathUtils.lerp(m.rotation.x, 0.15, 1 - Math.pow(0.001, dt));
        // animate texture offset
        texture.offset.y = (texture.offset.y + dt * 0.02) % 1;
        texture.offset.x = (texture.offset.x + dt * 0.01) % 1;
    });

    return (
        <mesh ref={meshRef} position={[0, 0, z]}>
        <planeGeometry args={[size[0], size[1], 1, 1]} />
        <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.22}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        />
        </mesh>
    );
}

function Stars({ count, radius }: { count: number; radius: number }) {
    const geom = useMemo(() => {
        const g = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const rng = mulberry32(1337);

        for (let i = 0; i < count; i++) {
            // random sphere shell
            const r = radius * (0.3 + 0.7 * rng());
            const theta = 2 * Math.PI * rng();
            const phi = Math.acos(2 * rng() - 1);

            positions[i * 3 + 0] = r * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = -r * Math.cos(phi) - 10; // push behind
        }

        g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        return g;
    }, [count, radius]);

    const mat = useMemo(() => {
        return new THREE.PointsMaterial({
            size: 0.06,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.8,
            depthWrite: false,
        });
    }, []);

    const ref = useRef<THREE.Points>(null);

    useFrame((_, dt) => {
        if (!ref.current) return;
        ref.current.rotation.y += dt * 0.01;
        ref.current.rotation.x += dt * 0.005;
    });

    return <points ref={ref} geometry={geom} material={mat} position={[0, 0, -40]} />;
}

// ---------- Procedural textures ----------

function makeGridTexture(w: number, h: number) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable");

    // base transparent
    ctx.clearRect(0, 0, w, h);

    // big grid
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(0, 200, 255, 0.12)";
    const big = 64;
    for (let x = 0; x <= w; x += big) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
    }
    for (let y = 0; y <= h; y += big) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
    }

    // small grid
    ctx.strokeStyle = "rgba(0, 200, 255, 0.05)";
    const small = 16;
    for (let x = 0; x <= w; x += small) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, h);
        ctx.stroke();
    }
    for (let y = 0; y <= h; y += small) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
    }

    // random “data points”
    const rng = mulberry32(42);
    for (let i = 0; i < 600; i++) {
        const x = Math.floor(rng() * w);
        const y = Math.floor(rng() * h);
        const r = 1 + Math.floor(rng() * 2);
        ctx.fillStyle = `rgba(0, 255, 200, ${0.05 + rng() * 0.15})`;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.6, 1.6);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
}

function makeNoiseTexture(w: number, h: number) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable");

    const img = ctx.createImageData(w, h);
    const rng = mulberry32(7);

    for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.floor(rng() * 255);
        img.data[i + 0] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = Math.floor(40 + rng() * 60); // alpha
    }

    ctx.putImageData(img, 0, 0);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
}

// deterministic RNG
function mulberry32(seed: number) {
    let t = seed >>> 0;
    return () => {
        t += 0x6d2b79f5;
        let r = Math.imul(t ^ (t >>> 15), 1 | t);
        r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
        return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
}
