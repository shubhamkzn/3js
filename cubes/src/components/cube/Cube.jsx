import React, { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { TransformControls, OrbitControls } from "@react-three/drei";

function SpinningCube() {
  const meshRef = useRef(null);
  const transformRef = useRef(null);

  useFrame(() => {
    if (meshRef.current) {
      const pos = meshRef.current.position;
      const rot = meshRef.current.rotation;
      console.log(
        "Position:",
        pos.x.toFixed(2),
        pos.y.toFixed(2),
        pos.z.toFixed(2),
        "| Rotation (rad):",
        rot.x.toFixed(2),
        rot.y.toFixed(2),
        rot.z.toFixed(2)
      );
    }
  });

  return (
    <TransformControls ref={transformRef} mode="rotate">
      <mesh
        ref={meshRef}
        position={[0, 0, 0]}
        rotation={[0, 0, Math.PI / 4]} // initial rotation
      >
        <boxGeometry args={[2, 2, 2]} />
        {["red", "blue", "green", "yellow", "purple", "orange"].map(
          (color, i) => (
            <meshStandardMaterial attach={`material-${i}`} color={color} key={i} />
          )
        )}
      </mesh>
    </TransformControls>
  );
}

export default function Cube() {
  return (
    <Canvas camera={{ position: [0, 0, 6], fov: 75 }}>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />

      <SpinningCube />

      {/* Orbit controls for camera */}
      <OrbitControls enableDamping dampingFactor={0.05} />
    </Canvas>
  );
}
