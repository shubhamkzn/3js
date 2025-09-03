import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";

const Cube = ({ position, color, texture }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      50,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(3, 3, 5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight
    );
    mountRef.current.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    // Cube geometry
    const geometry = new THREE.BoxGeometry(1, 1, 1);

    // Texture
    let material;
    if (texture) {
      const loader = new THREE.TextureLoader();
      const tex = loader.load(texture);
      material = new THREE.MeshStandardMaterial({ map: tex, color });
    } else {
      material = new THREE.MeshStandardMaterial({ color });
    }

    const cube = new THREE.Mesh(geometry, material);
    cube.position.copy(position);
    scene.add(cube);

    // OrbitControls for this cube only
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;

    const clock = new THREE.Clock();

    const animate = () => {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Smooth floating animation
      cube.position.y = position.y + Math.sin(t + position.x + position.z) * 0.1;
      cube.rotation.y += 0.005;

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      renderer.dispose();
      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
    };
  }, [position, color, texture]);

  return <div ref={mountRef} style={{ width: "100%", height: "100%" }} />;
};

export default Cube;
