import React, { useEffect, useRef } from "react";
import * as THREE from "three";

const CubeGroup = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);

  useEffect(() => {
    if (sceneRef.current) return;

    const width = mountRef.current.clientWidth;
    const height = mountRef.current.clientHeight;

    // Scene setup
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0f);
    scene.fog = new THREE.Fog(0x0a0a0f, 20, 100);

    // Camera with smooth controls
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.set(15, 15, 15);
    camera.lookAt(0, 0, 0);

    // Enhanced renderer
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;

    mountRef.current.innerHTML = '';
    mountRef.current.appendChild(renderer.domElement);

    // Pure white lighting setup - NO COLOR TINTS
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

    // Pure white rim lighting
    const rimLight = new THREE.DirectionalLight(0xffffff, 0.6);
    rimLight.position.set(-10, 5, -10);
    scene.add(rimLight);

    // Pure white point lights - NO COLOR TINTS
    const pointLight1 = new THREE.PointLight(0xffffff, 0.4, 30);
    pointLight1.position.set(8, 8, 8);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xffffff, 0.4, 30);
    pointLight2.position.set(-8, -8, 8);
    scene.add(pointLight2);

    // Interaction system
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let selectedCube = null;
    let isDraggingCube = false;
    let isOrbitingGroup = false;
    let previousMousePosition = { x: 0, y: 0 };
    let cameraTarget = new THREE.Vector3(0, 0, 0);

    // Smooth camera controls for orbiting
    let cameraControls = {
      azimuth: Math.PI / 4,
      elevation: Math.PI / 6,
      distance: 25,
      targetAzimuth: Math.PI / 4,
      targetElevation: Math.PI / 6,
      targetDistance: 25,
      dampingFactor: 0.05
    };

    // Create main cube group
    const cubeGroup = new THREE.Group();
    const cubes = [];
    const spacing = 1;

    // Create advanced rounded cube geometry
    const createRoundedBoxGeometry = (width, height, depth, radius, segments = 12) => {
      const geometry = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
      
      const positionAttribute = geometry.getAttribute('position');
      const positions = positionAttribute.array;
      
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const y = positions[i + 1];
        const z = positions[i + 2];
        
        const maxX = width / 2 - radius;
        const maxY = height / 2 - radius;
        const maxZ = depth / 2 - radius;
        
        const clampedX = Math.max(-maxX, Math.min(maxX, x));
        const clampedY = Math.max(-maxY, Math.min(maxY, y));
        const clampedZ = Math.max(-maxZ, Math.min(maxZ, z));
        
        const dx = x - clampedX;
        const dy = y - clampedY;
        const dz = z - clampedZ;
        const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
        
        if (distance > 0) {
          const factor = radius / distance;
          positions[i] = clampedX + dx * factor;
          positions[i + 1] = clampedY + dy * factor;
          positions[i + 2] = clampedZ + dz * factor;
        }
      }
      
      geometry.computeVertexNormals();
      return geometry;
    };

    // Create SVG texture with specified color
    const createSVGTexture = (svgColor = "white") => {
      const canvas = document.createElement("canvas");
      canvas.width = 256;
      canvas.height = 256;
      const ctx = canvas.getContext("2d");

      // Pure black background
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, 256, 256);

      ctx.globalAlpha = 1;

      // Add a subtle dark grey background to make logo more visible
      ctx.fillStyle = "#111111";
      ctx.fillRect(64, 64, 128, 128);

      // Create texture
      const texture = new THREE.CanvasTexture(canvas);
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;

      // SVG overlay with specified color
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

    // Create materials for each face
    const whiteSvgTexture = createSVGTexture("white");
    const blueSvgTexture = createSVGTexture("#4A90E2"); // Nice blue color
    
    const whiteSvgMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.3,
      roughness: 0.2,
      map: whiteSvgTexture,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95
    });

    const blueSvgMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.3,
      roughness: 0.2,
      map: blueSvgTexture,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95
    });

    const plainMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      metalness: 0.3,
      roughness: 0.2,
      envMapIntensity: 1,
      transparent: true,
      opacity: 0.95
    });

    // Define which cubes should have blue SVG (using cube indices)
    const blueCubeIndices = [25,26];

    // Create 3x3x3 cube formation
    for (let y = 0; y < 3; y++) {
      for (let x = 0; x < 3; x++) {
        for (let z = 0; z < 3; z++) {
          const index = y * 9 + x * 3 + z;
          const geometry = createRoundedBoxGeometry(1, 1, 1, 0.15, 16);

          // Determine if this cube should have blue or white SVG
          const shouldHaveBlueSvg = blueCubeIndices.includes(index);
          const svgMaterial = shouldHaveBlueSvg ? blueSvgMaterial : whiteSvgMaterial;

          // Create array of materials for each face of the cube
          // BoxGeometry faces: [right, left, top, bottom, front, back]
          const materials = [
            plainMaterial.clone(), // right (+X)
            plainMaterial.clone(), // left (-X)
            plainMaterial.clone(), // top (+Y)
            plainMaterial.clone(), // bottom (-Y)
            svgMaterial.clone(),   // front (+Z) - SVG face (white or blue)
            plainMaterial.clone()  // back (-Z)
          ];

          const cube = new THREE.Mesh(geometry, materials);
          cube.position.set((x - 1) * spacing, (y - 1) * spacing, (z - 1) * spacing);
          
          // Enhanced user data
          cube.userData = {
            index: index,
            originalPosition: cube.position.clone(),
            targetPosition: cube.position.clone(),
            velocity: new THREE.Vector3(),
            originalScale: new THREE.Vector3(1, 1, 1),
            targetScale: new THREE.Vector3(1, 1, 1),
            isSelected: false,
            animationPhase: Math.random() * Math.PI * 2,
            hasBlueSvg: shouldHaveBlueSvg
          };

          cube.castShadow = true;
          cube.receiveShadow = true;
          cubeGroup.add(cube);
          cubes.push(cube);
        }
      }
    }

    scene.add(cubeGroup);

    // Mouse interaction handlers
    const updateMousePosition = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onMouseDown = (event) => {
      updateMousePosition(event);
      previousMousePosition = { x: event.clientX, y: event.clientY };
      
      // Check for individual cube selection first
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cubes);
      
      if (intersects.length > 0) {
        // Individual cube interaction
        selectedCube = intersects[0].object;
        selectedCube.userData.isSelected = true;
        isDraggingCube = true;
        
        // Visual feedback - update all materials since we have an array
        if (Array.isArray(selectedCube.material)) {
          selectedCube.material.forEach(mat => mat.emissive.setHex(0x444444));
        } else {
          selectedCube.material.emissive.setHex(0x444444);
        }
        selectedCube.userData.targetScale.set(1.1, 1.1, 1.1);
        mountRef.current.style.cursor = 'grabbing';
      } else {
        // Group orbital control
        isOrbitingGroup = true;
        mountRef.current.style.cursor = 'grabbing';
      }
      
      event.preventDefault();
    };

    const onMouseMove = (event) => {
      updateMousePosition(event);
      
      if (isDraggingCube && selectedCube) {
        // Individual cube movement
        raycaster.setFromCamera(mouse, camera);
        const cameraDirection = new THREE.Vector3();
        camera.getWorldDirection(cameraDirection);
        const plane = new THREE.Plane(cameraDirection, 0);
        plane.setFromNormalAndCoplanarPoint(cameraDirection, selectedCube.getWorldPosition(new THREE.Vector3()));
        
        const intersection = new THREE.Vector3();
        if (raycaster.ray.intersectPlane(plane, intersection)) {
          const localPosition = cubeGroup.worldToLocal(intersection.clone());
          selectedCube.userData.targetPosition.copy(localPosition);
        }
      } else if (isOrbitingGroup) {
        // Group orbital controls
        const deltaX = event.clientX - previousMousePosition.x;
        const deltaY = event.clientY - previousMousePosition.y;
        
        cameraControls.targetAzimuth += deltaX * 0.01;
        cameraControls.targetElevation = Math.max(-Math.PI/2 + 0.1, 
          Math.min(Math.PI/2 - 0.1, cameraControls.targetElevation - deltaY * 0.01));
      } else {
        // Hover effects for individual cubes
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(cubes);
        
        cubes.forEach(cube => {
          if (!cube.userData.isSelected) {
            if (Array.isArray(cube.material)) {
              cube.material.forEach(mat => mat.emissive.setHex(0x000000));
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
              hoveredCube.material.forEach(mat => mat.emissive.setHex(0x222222));
            } else {
              hoveredCube.material.emissive.setHex(0x222222);
            }
            hoveredCube.userData.targetScale.set(1.05, 1.05, 1.05);
          }
          mountRef.current.style.cursor = 'grab';
        } else {
          mountRef.current.style.cursor = 'default';
        }
      }
      
      previousMousePosition = { x: event.clientX, y: event.clientY };
      event.preventDefault();
    };

    const onMouseUp = () => {
      if (selectedCube) {
        selectedCube.userData.isSelected = false;
        if (Array.isArray(selectedCube.material)) {
          selectedCube.material.forEach(mat => mat.emissive.setHex(0x000000));
        } else {
          selectedCube.material.emissive.setHex(0x000000);
        }
        selectedCube.userData.targetScale.set(1, 1, 1);
        selectedCube = null;
      }
      
      isDraggingCube = false;
      isOrbitingGroup = false;
      mountRef.current.style.cursor = 'default';
    };

    const onWheel = (event) => {
      event.preventDefault();
      const delta = event.deltaY * 0.01;
      cameraControls.targetDistance = Math.max(5, Math.min(50, cameraControls.targetDistance + delta));
    };

    // Event listeners
    renderer.domElement.addEventListener("mousedown", onMouseDown);
    renderer.domElement.addEventListener("mousemove", onMouseMove);
    renderer.domElement.addEventListener("mouseup", onMouseUp);
    renderer.domElement.addEventListener("mouseleave", onMouseUp);
    renderer.domElement.addEventListener("wheel", onWheel);
    renderer.domElement.addEventListener("contextmenu", (e) => e.preventDefault());

    // Advanced animation loop
    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const deltaTime = Math.min(clock.getDelta(), 0.016);
      const elapsedTime = clock.getElapsedTime();

      // Update camera controls with smooth interpolation
      cameraControls.azimuth += (cameraControls.targetAzimuth - cameraControls.azimuth) * cameraControls.dampingFactor;
      cameraControls.elevation += (cameraControls.targetElevation - cameraControls.elevation) * cameraControls.dampingFactor;
      cameraControls.distance += (cameraControls.targetDistance - cameraControls.distance) * cameraControls.dampingFactor;

      // Update camera position
      camera.position.x = cameraTarget.x + Math.cos(cameraControls.azimuth) * Math.cos(cameraControls.elevation) * cameraControls.distance;
      camera.position.y = cameraTarget.y + Math.sin(cameraControls.elevation) * cameraControls.distance;
      camera.position.z = cameraTarget.z + Math.sin(cameraControls.azimuth) * Math.cos(cameraControls.elevation) * cameraControls.distance;
      camera.lookAt(cameraTarget);

      // Sin wave animation for the entire cube group
      if (!isOrbitingGroup) {
        // Rotation animation
        cubeGroup.rotation.y += 0.008; // Continuous rotation
        
        // Up and down sin wave movement
        const amplitude = 2; // How high/low it moves
        const frequency = 0.5; // How fast it oscillates
        cubeGroup.position.y = Math.sin(elapsedTime * frequency) * amplitude;
        
        // Optional: Add some X-axis movement for more interesting motion
        cubeGroup.position.x = Math.cos(elapsedTime * frequency * 0.7) * 0.5;
      }

      // Advanced cube animations
      cubes.forEach((cube, index) => {
        // Smooth position interpolation
        if (!cube.userData.isSelected || !isDraggingCube) {
          const springForce = 0.15;
          const damping = 0.85;
          
          const positionDiff = cube.userData.targetPosition.clone().sub(cube.position);
          cube.userData.velocity.add(positionDiff.multiplyScalar(springForce));
          cube.userData.velocity.multiplyScalar(damping);
          cube.position.add(cube.userData.velocity.clone().multiplyScalar(deltaTime * 60));

          // Individual floating animation (relative to their target position)
          const floatOffset = Math.sin(elapsedTime * 2 + cube.userData.animationPhase) * 0.03;
          if (cube.position.distanceTo(cube.userData.originalPosition) < 0.1) {
            cube.position.y = cube.userData.targetPosition.y + floatOffset;
          }
        }

        // Smooth scale interpolation
        const scaleDiff = cube.userData.targetScale.clone().sub(cube.scale);
        cube.scale.add(scaleDiff.multiplyScalar(0.1));

        // Subtle individual cube rotation for visual interest
        cube.rotation.x = Math.sin(elapsedTime * 0.5 + index * 0.1) * 0.02;
        cube.rotation.z = Math.cos(elapsedTime * 0.3 + index * 0.1) * 0.02;
      });

      // Dynamic pure white lighting positions - NO COLOR TINTS
      pointLight1.position.x = Math.sin(elapsedTime * 0.5) * 10;
      pointLight1.position.z = Math.cos(elapsedTime * 0.5) * 10;
      
      pointLight2.position.x = Math.cos(elapsedTime * 0.3) * -8;
      pointLight2.position.z = Math.sin(elapsedTime * 0.3) * -8;

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      const newWidth = mountRef.current.clientWidth;
      const newHeight = mountRef.current.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener("resize", handleResize);

    sceneRef.current = { scene, cubes, renderer, camera };

    return () => {
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("mousedown", onMouseDown);
      renderer.domElement.removeEventListener("mousemove", onMouseMove);
      renderer.domElement.removeEventListener("mouseup", onMouseUp);
      renderer.domElement.removeEventListener("mouseleave", onMouseUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("contextmenu", (e) => e.preventDefault());
      
      cubes.forEach(cube => {
        cube.geometry.dispose();
        if (Array.isArray(cube.material)) {
          cube.material.forEach(mat => {
            if (mat.map) mat.map.dispose();
            mat.dispose();
          });
        } else {
          if (cube.material.map) cube.material.map.dispose();
          cube.material.dispose();
        }
      });
      whiteSvgTexture.dispose();
      blueSvgTexture.dispose();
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
      
      {/* Enhanced UI */}
      <div style={{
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
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
      }}>

      </div>
    </div>
  );
};

export default CubeGroup;