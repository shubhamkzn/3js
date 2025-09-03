import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";


const CubeGroup2 = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (sceneRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0f);
    scene.fog = new THREE.Fog(0x0a0a0f, 20, 100);

    // Camera (front-on default)
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(0, 2, 10);
    const cameraTarget = new THREE.Vector3(0, 0, 0);
    camera.lookAt(cameraTarget);

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    mountRef.current.innerHTML = "";
    mountRef.current.appendChild(renderer.domElement);

    // Ultra-smooth OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false; // no panning — keeps camera centered on group
    controls.enableRotate = true;
    controls.enableZoom = true;
    
    // Enhanced damping for ultra-smooth motion
    controls.enableDamping = true;
    controls.dampingFactor = 0.02; // Lower = smoother, more fluid motion
    
    // Smoother rotation speeds
    controls.rotateSpeed = 0.3; // Slower, more controlled rotation
    controls.zoomSpeed = 0.5; // Smoother zoom
    
    // Enable auto-rotate for continuous smooth motion (optional)
    controls.autoRotate = false; // Set to true for automatic rotation
    controls.autoRotateSpeed = 0.5; // Very gentle auto-rotation if enabled
    
    // Full 360-degree rotation freedom
    // Remove azimuth constraints for unlimited horizontal rotation
    controls.minAzimuthAngle = -Infinity;
    controls.maxAzimuthAngle = Infinity;

    // Full vertical rotation range (0° to 180°)
    controls.minPolarAngle = 0; // Allow looking straight down
    controls.maxPolarAngle = Math.PI; // Allow looking straight up

    // Smoother zoom limits
    controls.minDistance = 6; // Slightly closer minimum
    controls.maxDistance = 40; // Slightly closer maximum for more intimate feel
    
    // Additional smoothness settings
    controls.screenSpacePanning = false;
    controls.keyPanSpeed = 7.0;
    controls.target.copy(cameraTarget); // Ensure target is set
    
    // Mouse buttons configuration for smoother interaction
    controls.mouseButtons = {
      LEFT: THREE.MOUSE.ROTATE,
      MIDDLE: THREE.MOUSE.DOLLY,
      RIGHT: THREE.MOUSE.ROTATE // Allow right-click rotation too
    };

    // Lights (pure white)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.5);
    directionalLight.position.set(10, 20, 10);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 4096;
    directionalLight.shadow.mapSize.height = 4096;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 50;
    directionalLight.shadow.camera.left = -20;
    directionalLight.shadow.camera.right = 20;
    directionalLight.shadow.camera.top = 20;
    directionalLight.shadow.camera.bottom = -20;
    scene.add(directionalLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(-10, 5, -10);
    scene.add(rimLight);

    const pointLight1 = new THREE.PointLight(0xffffff, 0.4, 30);
    pointLight1.position.set(8, 8, 8);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 0.4, 30);
    pointLight2.position.set(-8, -8, 8);
    scene.add(pointLight2);

    // Interaction / picking
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let selectedCube = null;
    let isDraggingCube = false;
    let previousMousePosition = { x: 0, y: 0 };

    // Cube group setup
    const cubeGroup = new THREE.Group();
    const cubes = [];
    const spacing = 1;

    const createRoundedBoxGeometry = (w, h, d, radius, segments = 12) => {
      const geometry = new THREE.BoxGeometry(w, h, d, segments, segments, segments);
      const attr = geometry.getAttribute("position");
      const positions = attr.array;

      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i],
          y = positions[i + 1],
          z = positions[i + 2];

        const maxX = w / 2 - radius;
        const maxY = h / 2 - radius;
        const maxZ = d / 2 - radius;

        const clampedX = Math.max(-maxX, Math.min(maxX, x));
        const clampedY = Math.max(-maxY, Math.min(maxY, y));
        const clampedZ = Math.max(-maxZ, Math.min(maxZ, z));

        const dx = x - clampedX;
        const dy = y - clampedY;
        const dz = z - clampedZ;
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

        if (dist > 0) {
          const factor = radius / dist;
          positions[i] = clampedX + dx * factor;
          positions[i + 1] = clampedY + dy * factor;
          positions[i + 2] = clampedZ + dz * factor;
        }
      }

      geometry.computeVertexNormals();
      return geometry;
    };

    const createSVGTexture = (svgColor = "white") => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 256, 256);

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#111111";
      ctx.fillRect(64, 64, 128, 128);

      const texture = new THREE.CanvasTexture(canvas);
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      const svgString = `
        <svg width="128" height="128" viewBox="0 0 72 66" xmlns="http://www.w3.org/2000/svg">
          <path d="M69.772 2V64H53.192C53.192 64 52.789 63.6235 52.789 63.5971V30.8466L25.6995 64H4.00018L41.7379 17.3646H10.467V2H69.772Z"
                fill="${svgColor}"
                stroke="${svgColor}"
                stroke-width="1"
                opacity="1"/>
        </svg>
      `;

      const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        ctx.globalAlpha = 1;
        ctx.drawImage(img, 64, 64, 128, 128);
        texture.needsUpdate = true;
        URL.revokeObjectURL(url);
      };
      img.src = url;

      return texture;
    };

    // Materials & textures
    const whiteSvgTexture = createSVGTexture("white");
    const blueSvgTexture = createSVGTexture("#4A90E2");

    const whiteSvgMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.3,
      roughness: 0.2,
      map: whiteSvgTexture,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95,
    });

    const blueSvgMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.3,
      roughness: 0.2,
      map: blueSvgTexture,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95,
    });

    const plainMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.3,
      roughness: 0.2,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95,
    });

    const blueCubeIndices = [25, 26];

    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        for (let z = 0; z < 3; z++) {
          const index = y * 9 + x * 3 + z;
          const geometry = createRoundedBoxGeometry(1, 1, 1, 0.15, 16);
          const shouldHaveBlueSvg = blueCubeIndices.includes(index);
          const svgMaterial = shouldHaveBlueSvg ? blueSvgMaterial : whiteSvgMaterial;

          const materials = [
            plainMaterial.clone(),
            plainMaterial.clone(),
            plainMaterial.clone(),
            plainMaterial.clone(),
            svgMaterial.clone(),
            plainMaterial.clone(),
          ];

          const cube = new THREE.Mesh(geometry, materials);
          cube.position.set((x - 1) * spacing, (y - 1) * spacing, (z - 1) * spacing);

          cube.userData = {
            index,
            originalPosition: cube.position.clone(),
            targetPosition: cube.position.clone(),
            velocity: new THREE.Vector3(),
            originalScale: new THREE.Vector3(1, 1, 1),
            targetScale: new THREE.Vector3(1, 1, 1),
            isSelected: false,
            hasBlueSvg: shouldHaveBlueSvg,
          };

          cube.castShadow = true;
          cube.receiveShadow = true;
          cubeGroup.add(cube);
          cubes.push(cube);
        }
      }
    }

    cubeGroup.position.set(0, 0, 0);
    cubeGroup.rotation.set(0, 0, 0);
    scene.add(cubeGroup);

    // Mouse helpers
    const updateMousePosition = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onMouseDown = (event) => {
      updateMousePosition(event);
      previousMousePosition = { x: event.clientX, y: event.clientY };

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cubes);

      if (intersects.length > 0) {
        selectedCube = intersects[0].object;
        selectedCube.userData.isSelected = true;
        isDraggingCube = true;

        // Temporarily disable orbit controls during cube dragging for smoother interaction
        controls.enabled = false;

        if (Array.isArray(selectedCube.material)) {
          selectedCube.material.forEach((mat) => mat.emissive.setHex(0x444444));
        } else {
          selectedCube.material.emissive.setHex(0x444444);
        }
        selectedCube.userData.targetScale.set(1.1, 1.1, 1.1);
        mountRef.current.style.cursor = "grabbing";
      } else {
        mountRef.current.style.cursor = "grabbing";
      }

      event.preventDefault();
    };

    const onMouseMove = (event) => {
      updateMousePosition(event);

      if (isDraggingCube && selectedCube) {
        raycaster.setFromCamera(mouse, camera);
        const cameraDirection = new THREE.Vector3();
        camera.getWorldDirection(cameraDirection);
        const plane = new THREE.Plane(cameraDirection, 0);
        plane.setFromNormalAndCoplanarPoint(
          cameraDirection,
          selectedCube.getWorldPosition(new THREE.Vector3())
        );

        const intersection = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(plane, intersection)) {
          const localPosition = cubeGroup.worldToLocal(intersection.clone());
          selectedCube.userData.targetPosition.copy(localPosition);
        }
      } else {
        // hover logic
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(cubes);

        cubes.forEach((cube) => {
          if (!cube.userData.isSelected) {
            if (Array.isArray(cube.material)) {
              cube.material.forEach((mat) => mat.emissive.setHex(0x000000));
            } else {
              cube.material.emissive.setHex(0x000000);
            }
            cube.userData.targetScale.set(1, 1, 1);
          }
        });

        if (intersects.length > 0) {
          const hoveredCube = intersects[0].object;
          if (!hoveredCube.userData.isSelected) {
            if (Array.isArray(hoveredCube.material)) {
              hoveredCube.material.forEach((mat) => mat.emissive.setHex(0x222222));
            } else {
              hoveredCube.material.emissive.setHex(0x222222);
            }
            hoveredCube.userData.targetScale.set(1.05, 1.05, 1.05);
          }
          mountRef.current.style.cursor = "grab";
        } else {
          mountRef.current.style.cursor = "default";
        }
      }

      previousMousePosition = { x: event.clientX, y: event.clientY };
      event.preventDefault();
    };

    const onMouseUp = () => {
      if (selectedCube) {
        selectedCube.userData.isSelected = false;
        if (Array.isArray(selectedCube.material)) {
          selectedCube.material.forEach((mat) => mat.emissive.setHex(0x000000));
        } else {
          selectedCube.material.emissive.setHex(0x000000);
        }
        selectedCube.userData.targetScale.set(1, 1, 1);
        selectedCube = null;
        
        // Re-enable orbit controls after cube dragging
        controls.enabled = true;
      }

      isDraggingCube = false;
      mountRef.current.style.cursor = "default";
    };

    // prevent context menu (for right-click UX) and keep reference
    const preventContext = (e) => e.preventDefault();

    // Add listeners (note: OrbitControls handles wheel by default)
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    renderer.domElement.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("mouseleave", onMouseUp);
    renderer.domElement.addEventListener("contextmenu", preventContext);

    // High-performance animation loop optimized for smooth controls
    const clock = new THREE.Clock();
    let animationId;
    
    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const deltaTime = Math.min(clock.getDelta(), 0.016); // Cap delta time for consistent performance

      // Smooth cube motion toward targetPosition (drag)
      cubes.forEach((cube) => {
        const positionDiff = cube.userData.targetPosition.clone().sub(cube.position);
        const springForce = 0.15;
        const damping = 0.85;
        cube.userData.velocity.add(positionDiff.multiplyScalar(springForce));
        cube.userData.velocity.multiplyScalar(damping);
        cube.position.add(cube.userData.velocity.clone().multiplyScalar(deltaTime * 60));

        // lock Y to exact grid position (no float)
        cube.position.y = cube.userData.targetPosition.y;

        // smooth scale
        const scaleDiff = cube.userData.targetScale.clone().sub(cube.scale);
        cube.scale.add(scaleDiff.multiplyScalar(0.1));
      });

      // Critical: Update controls every frame for ultra-smooth motion
      if (controls.enabled) {
        controls.update();
      }

      // Ensure camera always looks at center for consistent orbit behavior
      camera.lookAt(cameraTarget);

      // Subtle light motion for visual interest
      const elapsedTime = clock.getElapsedTime();
      pointLight1.position.x = Math.sin(elapsedTime * 0.5) * 10;
      pointLight1.position.z = Math.cos(elapsedTime * 0.5) * 10;
      pointLight2.position.x = Math.cos(elapsedTime * 0.3) * -8;
      pointLight2.position.z = Math.sin(elapsedTime * 0.3) * -8;

      renderer.render(scene, camera);
    };

    animate();

    // Resize
    const handleResize = () => {
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    sceneRef.current = { scene, cubes, renderer, camera, controls };

    // Cleanup
    return () => {
      // Cancel animation frame
      if (animationId) {
        cancelAnimationFrame(animationId);
      }
      
      window.removeEventListener("resize", handleResize);

      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      renderer.domElement.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("mouseleave", onMouseUp);
      renderer.domElement.removeEventListener("contextmenu", preventContext);

      // dispose cubes
      cubes.forEach((cube) => {
        if (cube.geometry) cube.geometry.dispose();
        if (Array.isArray(cube.material)) {
          cube.material.forEach((mat) => {
            if (mat.map) mat.map.dispose();
            mat.dispose();
          });
        } else {
          if (cube.material && cube.material.map) cube.material.map.dispose();
          if (cube.material) cube.material.dispose();
        }
      });

      // dispose textures
      if (whiteSvgTexture) whiteSvgTexture.dispose();
      if (blueSvgTexture) blueSvgTexture.dispose();

      // dispose controls and renderer
      controls.dispose();
      renderer.dispose();

      if (mountRef.current?.contains(renderer.domElement)) {
        mountRef.current.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative", overflow: "hidden" }}>
      <div ref={mountRef} style={{ width: "100%", height: "100%", cursor: "grab" }} />

      <div
        style={{
          position: "absolute",
          top: "20px",
          left: "20px",
          color: "#ffffff",
          fontFamily: "'Segoe UI', monospace",
          fontSize: "14px",
          background: "linear-gradient(135deg, rgba(0,0,0,0.8), rgba(20,20,40,0.8))",
          padding: "15px",
          borderRadius: "10px",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255,255,255,0.1)",
          userSelect: "none",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        }}
      >
   
      </div>
    </div>
  );
};

export default CubeGroup2;

