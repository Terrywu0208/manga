'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { useRef, useEffect, useMemo, useState } from 'react';
import { useDemoStore } from '@/store/useDemoStore';
import * as THREE from 'three';
import gsap from 'gsap';
import { PerspectiveCamera, Environment, ContactShadows, useTexture, RoundedBox } from '@react-three/drei';

// --- Assets & Materials ---
const LEATHER_BUMP = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAAAAADhZOFXAAAADklEQVQIW2P4zwACOL4AUYQf4f7wW/4AAAAASUVORK5CYII=";

// 1. Bark Material
const BarkMaterial = new THREE.MeshStandardMaterial({
  color: "#4b3621", // Aged Coffee
  roughness: 0.9,
  metalness: 0.0,
  bumpScale: 0.08,
});

const GoldMaterial = new THREE.MeshStandardMaterial({
  color: "#c5a059", // Aged Bronze
  roughness: 0.3,
  metalness: 0.9,
  emissive: "#aa7700",
  emissiveIntensity: 0.1
});

const PaperMaterial = new THREE.MeshStandardMaterial({
  color: "#e3dac9",
  roughness: 0.9,
  metalness: 0.0,
});

const GemMaterial = new THREE.MeshPhysicalMaterial({
  color: "#4caf50", // Emerald
  emissive: "#2e7d32",
  emissiveIntensity: 2,
  metalness: 0.1,
  roughness: 0,
  transmission: 0.6,
  thickness: 2,
});

const RuneMaterial = new THREE.MeshStandardMaterial({
  color: "#a5d6a7", // Light Green Magic
  emissive: "#66bb6a",
  emissiveIntensity: 2,
  toneMapped: false
});

// --- Components ---

function StaticTableDust() {
    const count = 1500;
    const meshRef = useRef<THREE.InstancedMesh>(null);
    const dummy = useMemo(() => new THREE.Object3D(), []);

    useEffect(() => {
        if (!meshRef.current) return;
        
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 50;
            const z = (Math.random() - 0.5) * 40;
            const scale = Math.random() * 0.015 + 0.005; 
            
            dummy.position.set(x, 0.01, z);
            dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
            dummy.scale.set(scale, scale, scale);
            dummy.updateMatrix();
            meshRef.current.setMatrixAt(i, dummy.matrix);
        }
        meshRef.current.instanceMatrix.needsUpdate = true;
    }, [dummy, count]);

    return (
        <instancedMesh ref={meshRef} args={[undefined, undefined, count]} frustumCulled={false}>
            <dodecahedronGeometry args={[1, 0]} />
            <meshBasicMaterial color="#8d6e63" transparent opacity={0.4} />
        </instancedMesh>
    )
}

function ImpactDust({ trigger }: { trigger: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 50;
  
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Use a ref for particles to avoid re-renders and impurity in render
  const particlesRef = useRef<{
      angle: number;
      radius: number;
      speed: number;
      yVel: number;
      life: number;
      scale: number;
  }[]>([]);

  useEffect(() => {
    particlesRef.current = new Array(count).fill(0).map(() => ({
        angle: Math.random() * Math.PI * 2,
        radius: 1.5 + Math.random() * 0.5,
        speed: Math.random() * 4 + 1,
        yVel: Math.random() * 0.5,
        life: 1.0,
        scale: Math.random() * 0.05 + 0.02
    }));
  }, [count]);

  useFrame((state, delta) => {
    if (!trigger || !meshRef.current) return;
    
    particlesRef.current.forEach((p, i) => {
        if (p.life > 0) {
            const moveDist = p.speed * delta;
            p.radius += moveDist;
            
            const x = Math.cos(p.angle) * p.radius;
            const z = Math.sin(p.angle) * p.radius;
            const y = 0.05 + (1.0 - p.life) * p.yVel;

            p.life -= delta * 1.5;
            p.speed *= 0.9;

            const currentScale = p.scale * p.life;
            
            dummy.position.set(x, y, z);
            dummy.scale.set(currentScale, currentScale, currentScale);
            dummy.rotation.set(state.clock.elapsedTime * i, state.clock.elapsedTime, 0);
            dummy.updateMatrix();
            meshRef.current!.setMatrixAt(i, dummy.matrix);
        } else {
             dummy.scale.set(0,0,0);
             dummy.updateMatrix();
             meshRef.current!.setMatrixAt(i, dummy.matrix);
        }
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  if (!trigger) return null;

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#d7ccc8" transparent opacity={0.6} depthWrite={false} />
    </instancedMesh>
  );
}

function DetailedBook({ innerRef, glowIntensity, ...props }: { innerRef: React.RefObject<THREE.Group | null>, glowIntensity: number } & React.ComponentProps<'group'>) {
  // Use texture for bump map
  const rawBumpTexture = useTexture(LEATHER_BUMP);
  // Clone and configure in useMemo to avoid side-effects
  const bumpTexture = useMemo(() => {
      const t = rawBumpTexture.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(2, 8); // Vertical stretch for Bark look
      t.needsUpdate = true;
      return t;
  }, [rawBumpTexture]);
  
  useEffect(() => {
     BarkMaterial.bumpMap = bumpTexture;
     BarkMaterial.needsUpdate = true;
  }, [bumpTexture]);

  const effectiveGlow = glowIntensity * 5 + 0.2;

  return (
    <group ref={innerRef} {...props}>
        {/* --- BOOK SPINE (Rounded) --- */}
        <group position={[-1.6, 0, 0]}>
            <RoundedBox args={[0.5, 4.4, 0.8]} radius={0.05} smoothness={4} castShadow receiveShadow>
                <primitive object={BarkMaterial} attach="material" />
            </RoundedBox>
        </group>

        {/* --- FRONT COVER (Rounded) --- */}
        <group position={[0, 0.26, 0]}>
            <RoundedBox args={[3.4, 4.4, 0.15]} radius={0.05} smoothness={4} castShadow receiveShadow>
                <primitive object={BarkMaterial} attach="material" />
            </RoundedBox>
            
            {/* Gold Border Frame (Bronze) */}
            <mesh position={[0, 0, 0.02]} castShadow>
                <boxGeometry args={[3.0, 4.0, 0.12]} />
                <primitive object={BarkMaterial} attach="material" /> 
            </mesh>

            {/* Central Magic Gemstone (Emerald) */}
            <group position={[0, 0.2, 0.1]}>
                <mesh castShadow>
                    <dodecahedronGeometry args={[0.5, 0]} />
                    <primitive object={GemMaterial} attach="material" emissiveIntensity={effectiveGlow} />
                </mesh>
                <pointLight intensity={effectiveGlow * 20} distance={4} color="#00ff00" decay={2} />
            </group>

            {/* Rune Ring */}
            <mesh position={[0, 0.2, 0.08]} rotation={[0, 0, Math.PI / 4]}>
                <torusGeometry args={[0.8, 0.05, 16, 100]} />
                <primitive object={RuneMaterial} attach="material" emissiveIntensity={effectiveGlow * 0.5} />
            </mesh>

            {/* Corners (Bronze) */}
            {[[-1.5, 2.0], [1.5, 2.0], [-1.5, -2.0], [1.5, -2.0]].map((pos, i) => (
               <group key={i} position={[pos[0], pos[1], 0.08]}>
                  <mesh rotation={[0, 0, i % 2 === 0 ? Math.PI/4 : -Math.PI/4]}>
                      <boxGeometry args={[0.6, 0.6, 0.05]} />
                      <primitive object={GoldMaterial} attach="material" />
                  </mesh>
                  <mesh position={[0, 0, 0.05]}>
                      <sphereGeometry args={[0.1, 8, 8]} />
                      <primitive object={GoldMaterial} attach="material" />
                  </mesh>
               </group>
            ))}
        </group>
        
        {/* --- BACK COVER (Rounded) --- */}
        <group position={[0, -0.26, 0]}>
            <RoundedBox args={[3.4, 4.4, 0.15]} radius={0.05} smoothness={4} castShadow receiveShadow>
                <primitive object={BarkMaterial} attach="material" />
            </RoundedBox>
        </group>

        {/* --- PAGES --- */}
        <mesh position={[0.1, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 4.1, 0.4]} />
            <primitive object={PaperMaterial} attach="material" />
        </mesh>
        
        <pointLight intensity={glowIntensity * 100} distance={8} color="#00ff00" />
    </group>
  );
}

function Scene({ onComplete }: { onComplete: () => void }) {
  const bookRef = useRef<THREE.Group>(null);
  const [glow, setGlow] = useState(0);
  const [dustTrigger, setDustTrigger] = useState(false);
  
  // Use independent texture for wood to allow different repeat settings
  const rawWoodTexture = useTexture(LEATHER_BUMP);
  const woodTexture = useMemo(() => {
      const t = rawWoodTexture.clone();
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(20, 1); // Stretch horizontally for grain
      t.needsUpdate = true;
      return t;
  }, [rawWoodTexture]);
  
  // useEffect removed as configuration is done in useMemo
  
  useEffect(() => {
    if (!bookRef.current) return;

    const tl = gsap.timeline({
        onComplete: onComplete
    });

    const endHeight = 0.22; // Book is already on the table via props

    // 2. Physics Simulation Constants
    const elasticity = 0.6; // Bounciness
    const bounceCount = 3;

    // -- COLLISION 1 (Initial Impact) --
    // Book is already flat on the table, so we trigger dust and start the first bounce.
    tl.call(() => setDustTrigger(true)); 

    // Step 2: Bounces
    let currentHeight = 2.0; // Initial bounce height relative to table
    let currentDuration = 0.3;

    for (let i = 0; i < bounceCount; i++) {
        // UP (Decelerate)
        tl.to(bookRef.current.position, {
            y: endHeight + currentHeight,
            duration: currentDuration,
            ease: "power2.out"
        });

        // DOWN (Accelerate)
        tl.to(bookRef.current.position, {
            y: endHeight,
            duration: currentDuration,
            ease: "power2.in"
        });

        // Decay physics
        currentHeight *= elasticity;
        currentDuration *= Math.sqrt(elasticity); // Time reduces with sqrt of height
    }

    // Small settle
    tl.to(bookRef.current.position, {
        y: endHeight, 
        duration: 0.1
    });

    // 4. Trigger Absorption of pages - REMOVED
    // 5. Shake Book during absorption - REMOVED

    // 6. Glow Up
    tl.to({}, {
        duration: 1.5,
        onUpdate: function() {
            setGlow(this.progress());
        }
    }, "+=0.5"); // Wait a bit after bounce before glowing

    // 7. Flash White out
    tl.to(bookRef.current.scale, {
        x: 1.5, y: 1.5, z: 1.5,
        duration: 0.2,
        yoyo: true,
        repeat: 1
    });

  }, [onComplete]);

  return (
    <>
        <PerspectiveCamera 
            makeDefault 
            position={[0, 6, 8]} 
            fov={35} 
            onUpdate={(c) => c.lookAt(0, 0, 0)}
        />
        
        {/* -- Cinematic Lighting -- */}
        <ambientLight intensity={0.3} />
        {/* Main warm desk lamp */}
        <spotLight 
            position={[5, 12, 5]} 
            angle={0.4} 
            penumbra={0.4} 
            castShadow 
            intensity={80} 
            color="#ffe0b2" 
            shadow-bias={-0.0001}
        />
        {/* Fill light cool */}
        <pointLight position={[-5, 3, -5]} intensity={5} color="#90caf9" />
        {/* Rim light */}
        <spotLight position={[0, 5, -5]} intensity={10} color="#ffb74d" />

        <DetailedBook 
            innerRef={bookRef} 
            glowIntensity={glow} 
            position={[0, 0.22, 0]} 
            rotation={[-Math.PI / 2, 0, 0]} 
        />
        <ImpactDust trigger={dustTrigger} />
        <StaticTableDust />
        
        {/* Ancient Wood Desk Surface */}
        <group position={[0, -0.15, 0]}>
             <mesh receiveShadow rotation={[0, 0, 0]}>
                {/* 2mm Thickness (0.2 units relative) Slab */}
                <boxGeometry args={[60, 0.2, 40]} />
                <meshStandardMaterial 
                    color="#3e2723"  // Coffee / Dark Wood
                    roughness={0.9}  // Matte
                    metalness={0.0}
                    bumpMap={woodTexture}
                    bumpScale={0.1}
                />
            </mesh>
        </group>

        <ContactShadows opacity={0.7} scale={15} blur={2.5} far={2} color="black" />
        <Environment preset="city" />
    </>
  );
}

export default function BookDrop() {
  const setStage = useDemoStore((state) => state.setStage);

  const handleComplete = () => {
     const flash = document.getElementById('transition-flash');
     if (flash) {
         gsap.to(flash, { opacity: 1, duration: 0.5, onComplete: () => setStage('READER') });
     } else {
         setStage('READER');
     }
  };

  return (
    <div className="h-full w-full bg-[#1a100c] relative">
      <div id="transition-flash" className="absolute inset-0 bg-white opacity-0 pointer-events-none z-50" />
      
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
        <Scene onComplete={handleComplete} />
      </Canvas>
    </div>
  );
}
