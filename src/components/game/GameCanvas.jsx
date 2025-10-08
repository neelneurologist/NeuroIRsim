
import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { Card } from "@/components/ui/card";

export default function GameCanvas({ level, onMetricsUpdate, onComplete }) {
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const catheterRef = useRef([]);
  const vesselsDataRef = useRef([]);
  const vesselMeshesRef = useRef([]);
  const keyStatesRef = useRef({ left: false, right: false, up: false, down: false });
  const hasCompletedRef = useRef(false);
  const pulseTimeRef = useRef(0);
  const activeVesselRef = useRef(null);
  const wireRotationRef = useRef(0);

  useEffect(() => {
    if (!canvasRef.current) return;

    hasCompletedRef.current = false;
    activeVesselRef.current = null;
    wireRotationRef.current = 0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0f1e);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      60,
      canvasRef.current.clientWidth / canvasRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 18);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(canvasRef.current.clientWidth, canvasRef.current.clientHeight);
    canvasRef.current.appendChild(renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0x404040, 1.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);

    const pointLight = new THREE.PointLight(0xff6666, 0.4);
    pointLight.position.set(0, 0, 5);
    scene.add(pointLight);

    const backLight = new THREE.PointLight(0xff4444, 0.3);
    backLight.position.set(0, 0, -10);
    scene.add(backLight);

    const { vesselCurves, vesselMeshes } = createAnatomicalVasculature(scene, level);
    vesselsDataRef.current = vesselCurves;
    vesselMeshesRef.current = vesselMeshes;

    const aortaVessel = vesselCurves.find(v => v.name === "Aorta");
    const aortaEntryPoint = aortaVessel.curve.getPoint(0);
    const { catheter, catheterLine } = createCatheter(scene, aortaEntryPoint);
    catheterRef.current = catheter;
    
    activeVesselRef.current = aortaVessel;

    let wallContacts = 0;
    let lastPositions = [];
    let progress = 0;

    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") {
        keyStatesRef.current.left = true;
        e.preventDefault();
      } else if (e.key === "ArrowRight") {
        keyStatesRef.current.right = true;
        e.preventDefault();
      } else if (e.key === "ArrowUp") {
        keyStatesRef.current.up = true;
        e.preventDefault();
      } else if (e.key === "ArrowDown") {
        keyStatesRef.current.down = true;
        e.preventDefault();
      }
    };

    const handleKeyUp = (e) => {
      if (e.key === "ArrowLeft") {
        keyStatesRef.current.left = false;
      } else if (e.key === "ArrowRight") {
        keyStatesRef.current.right = false;
      } else if (e.key === "ArrowUp") {
        keyStatesRef.current.up = false;
      } else if (e.key === "ArrowDown") {
        keyStatesRef.current.down = false;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const clock = new THREE.Clock();
    const animate = () => {
      requestAnimationFrame(animate);
      const deltaTime = Math.min(clock.getDelta(), 0.033);
      pulseTimeRef.current += deltaTime;

      const heartRate = 1.2;
      
      vesselMeshesRef.current.forEach((vesselMesh, index) => {
        if (vesselMesh && vesselMesh.material) {
          const phaseDelay = index * 0.05;
          const localPulse = Math.sin((pulseTimeRef.current - phaseDelay) * heartRate * Math.PI * 2);
          
          if (vesselMesh.material.emissiveIntensity !== undefined) {
            vesselMesh.material.emissiveIntensity = 0.2 + localPulse * 0.1;
          }
        }
      });

      if (catheterRef.current.length > 0) {
        const segments = catheterRef.current;
        
        const rotationSpeed = 4.0;
        let rotationDelta = 0;
        
        if (keyStatesRef.current.up) {
          rotationDelta = -rotationSpeed * deltaTime;
        }
        if (keyStatesRef.current.down) {
          rotationDelta = rotationSpeed * deltaTime;
        }
        
        if (rotationDelta !== 0) {
          wireRotationRef.current += rotationDelta;
          
          // Calculate the tip direction for consistent rotation axis
          const tip = segments[0];
          const secondSegment = segments[1];
          const tipDirection = new THREE.Vector3().subVectors(tip.position, secondSegment.position).normalize();
          
          for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            
            // Use the tip direction as the rotation axis for all segments
            // This ensures the entire catheter rotates as a unified system
            const axis = tipDirection.clone();
            
            // Apply minimal damping - only slight reduction toward the base
            const dampingFactor = 1.0 - (i / segments.length) * 0.05;
            const localRotation = rotationDelta * dampingFactor;
            
            const rotationMatrix = new THREE.Matrix4().makeRotationAxis(axis, localRotation);
            
            if (i > 0) {
              const prevPos = segments[i - 1].position.clone();
              const currentOffset = segment.position.clone().sub(prevPos);
              currentOffset.applyMatrix4(rotationMatrix);
              segment.position.copy(prevPos).add(currentOffset);
            } else {
              // Rotate the tip around its own position
              const basePos = segment.position.clone();
              segment.position.sub(basePos);
              segment.position.applyMatrix4(rotationMatrix);
              segment.position.add(basePos);
            }
          }
        }
        
        const advanceSpeed = 1.0;
        let advanceDelta = 0;
        
        if (keyStatesRef.current.left) {
          advanceDelta = advanceSpeed * deltaTime;
        }
        if (keyStatesRef.current.right) {
          advanceDelta = -advanceSpeed * deltaTime;
        }
        
        if (advanceDelta !== 0) {
          const tip = segments[0];
          const secondSegment = segments[1];
          const tipDirection = new THREE.Vector3().subVectors(tip.position, secondSegment.position).normalize();
          
          for (let i = 0; i < segments.length; i++) {
            const segment = segments[i];
            
            let localDirection;
            if (i === 0) {
              localDirection = tipDirection.clone();
            } else {
              const previousSegment = segments[i - 1];
              localDirection = new THREE.Vector3().subVectors(previousSegment.position, segment.position).normalize();
            }
            
            const compressionFactor = 1.0 - (i / segments.length) * 0.5;
            const movement = localDirection.multiplyScalar(advanceDelta * compressionFactor);
            
            segment.position.add(movement);
          }
        }
        
        for (let i = 0; i < segments.length; i++) {
          const segment = segments[i];
          
          // Check all vessels for the best match
          let bestVessel = null;
          let bestDistance = Infinity;
          let bestClosestPoint = new THREE.Vector3();

          // Check all vessels to find the closest one
          for (const vessel of vesselsDataRef.current) {
            const curvePoints = vessel.curve.getPoints(100);
            let minDist = Infinity;
            let closestPt = new THREE.Vector3();
            
            for (let j = 0; j < curvePoints.length - 1; j++) {
              const line = new THREE.Line3(curvePoints[j], curvePoints[j + 1]);
              const closest = new THREE.Vector3();
              line.closestPointToPoint(segment.position, true, closest);
              
              const dist = segment.position.distanceTo(closest);
              if (dist < minDist) {
                minDist = dist;
                closestPt.copy(closest);
              }
            }

            // Only apply a small preference to the active vessel (reduced from 0.4 to 0.1)
            const isActiveVessel = vessel === activeVesselRef.current;
            const preferenceBonus = isActiveVessel ? 0.1 : 0;
            const adjustedDist = minDist - preferenceBonus;
            
            // Consider vessels within reasonable distance
            if (minDist <= vessel.radius + 0.5) {
              if (adjustedDist < bestDistance) {
                bestDistance = adjustedDist;
                bestVessel = vessel;
                bestClosestPoint.copy(closestPt);
              }
            }
          }

          if (bestVessel) {
            const actualDistance = segment.position.distanceTo(bestClosestPoint);
            const maxAllowedDist = bestVessel.radius - 0.12;
            
            if (actualDistance > maxAllowedDist) {
              const direction = segment.position.clone().sub(bestClosestPoint).normalize();
              const correctionStrength = 0.8;
              const correctedPos = bestClosestPoint.clone().add(direction.multiplyScalar(maxAllowedDist));
              segment.position.lerp(correctedPos, correctionStrength);
              
              if (i === 0) {
                wallContacts++;
                // Update the color of the visible tip marker
                segment.material.color.setHex(0xff0000);
                setTimeout(() => segment.material.color.setHex(0xffd700), 100);
              }
            }
            
            // Update active vessel for the tip segment
            if (i === 0) {
              activeVesselRef.current = bestVessel;
            }
          }
        }
        
        const segmentLength = 0.15;
        const stiffness = 0.3;
        
        for (let iter = 0; iter < 3; iter++) {
          for (let i = 0; i < segments.length - 1; i++) {
            const current = segments[i];
            const next = segments[i + 1];
            
            const direction = new THREE.Vector3().subVectors(current.position, next.position);
            const distance = direction.length();
            
            if (distance > 0.001) {
              const diff = distance - segmentLength;
              direction.normalize();
              
              const adjustment = direction.multiplyScalar(diff * stiffness);
              current.position.sub(adjustment.clone().multiplyScalar(0.5));
              next.position.add(adjustment.multiplyScalar(0.5));
            }
          }
        }

        // Update the visible tip marker's position
        if (segments[0].tipMarker) {
          segments[0].tipMarker.position.copy(segments[0].position);
        }
        
        const tip = segments[0];
        lastPositions.push({ x: tip.position.x, y: tip.position.y, z: tip.position.z });
        if (lastPositions.length > 20) lastPositions.shift();

        let smoothness = 100;
        if (lastPositions.length > 1) {
          let totalVariation = 0;
          for (let i = 1; i < lastPositions.length; i++) {
            const dx = lastPositions[i].x - lastPositions[i - 1].x;
            const dy = lastPositions[i].y - lastPositions[i - 1].y;
            const dz = lastPositions[i].z - lastPositions[i - 1].z;
            totalVariation += Math.sqrt(dx * dx + dy * dy + dz * dz);
          }
          smoothness = Math.max(0, 100 - totalVariation * 10);
        }

        const targetVessel = vesselsDataRef.current.find(v => v.isTarget);
        if (targetVessel) {
          let minTargetDist = Infinity;
          const curvePoints = targetVessel.curve.getPoints(100);
          for (let i = 0; i < curvePoints.length - 1; i++) {
            const line = new THREE.Line3(curvePoints[i], curvePoints[i + 1]);
            const closest = new THREE.Vector3();
            line.closestPointToPoint(tip.position, true, closest);
            minTargetDist = Math.min(minTargetDist, tip.position.distanceTo(closest));
          }

          progress = Math.max(0, Math.min(100, 100 - minTargetDist * 10));
          
          if (minTargetDist < targetVessel.radius * 0.9 && !hasCompletedRef.current) {
            hasCompletedRef.current = true;
            onComplete(true);
          }
        }

        onMetricsUpdate(prev => ({
          ...prev,
          wallContacts,
          smoothness: Math.round(smoothness),
          progress: Math.round(progress)
        }));
      }

      // Update catheter line geometry
      if (catheterRef.current.length > 0 && catheterLine) {
        const positions = [];
        for (let i = 0; i < catheterRef.current.length; i++) {
          positions.push(
            catheterRef.current[i].position.x,
            catheterRef.current[i].position.y,
            catheterRef.current[i].position.z
          );
        }
        catheterLine.geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        catheterLine.geometry.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      renderer.dispose();
      if (canvasRef.current?.contains(renderer.domElement)) {
        canvasRef.current.removeChild(renderer.domElement);
      }
    };
  }, [level, onComplete, onMetricsUpdate]);

  return (
    <Card className="overflow-hidden bg-slate-900/50 border-cyan-500/20">
      <div 
        ref={canvasRef} 
        className="w-full h-[600px]"
        style={{ touchAction: 'none' }}
      />
      
      <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur px-4 py-2 rounded-lg border border-cyan-500/30">
        <p className="text-xs text-cyan-400 mb-2 font-semibold">Catheter Controls:</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-300">
          <div>← Left: <span className="text-cyan-400">Advance Wire</span></div>
          <div>→ Right: <span className="text-cyan-400">Retract Wire</span></div>
          <div>↑ Up: <span className="text-cyan-400">Rotate CW</span></div>
          <div>↓ Down: <span className="text-cyan-400">Rotate CCW</span></div>
        </div>
      </div>
      
      <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-lg border border-red-500/30">
        <p className="text-xs text-red-400 flex items-center gap-2">
          <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
          Heart Rate: 72 bpm
        </p>
      </div>
    </Card>
  );
}

function createAnatomicalVasculature(scene, level) {
  const vesselCurves = [];
  const vesselMeshes = [];

  const showAnterior = ["tutorial", "ICA", "MCA", "ACA"].includes(level);
  const showPosterior = ["basilar", "expert"].includes(level);

  const createVessel = (points, radius, color, isTarget, name, shouldShow) => {
    if (!shouldShow) return;

    const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.3);
    const tubeGeometry = new THREE.TubeGeometry(curve, 64, radius, 16, false);
    const material = new THREE.MeshPhongMaterial({
      color: isTarget ? 0x00ff88 : color,
      transparent: true,
      opacity: isTarget ? 0.7 : 0.4,
      emissive: isTarget ? 0x00ff88 : color,
      emissiveIntensity: isTarget ? 0.6 : 0.2,
      shininess: 90,
      specular: 0x666666
    });
    const mesh = new THREE.Mesh(tubeGeometry, material);
    mesh.userData.vesselName = name;
    scene.add(mesh);
    vesselMeshes.push(mesh);

    vesselCurves.push({ curve, radius, isTarget, name });
  };

  const aorta1 = new THREE.Vector3(0.5, -9, 0);
  const aorta2 = new THREE.Vector3(0.5, -8, 0);
  const aorta3 = new THREE.Vector3(0.4, -7, 0);
  const aorta4 = new THREE.Vector3(0.2, -6, 0);
  const aorta5 = new THREE.Vector3(-0.2, -5.5, 0);
  const aorta6 = new THREE.Vector3(-0.8, -5.2, 0);
  const aorta7 = new THREE.Vector3(-1.5, -5.3, 0);
  const aorta8 = new THREE.Vector3(-2.0, -5.8, 0);
  const aorta9 = new THREE.Vector3(-2.3, -6.5, 0);
  const aorta10 = new THREE.Vector3(-2.4, -7.5, 0);
  const aorta11 = new THREE.Vector3(-2.4, -8.5, 0);
  
  createVessel([aorta1, aorta2, aorta3, aorta4, aorta5, aorta6, aorta7, aorta8, aorta9, aorta10, aorta11], 0.65, 0x8B0000, false, "Aorta", true);

  const branchPoint = aorta7;

  if (showAnterior) {
    const lcca1 = branchPoint;
    const lcca2 = new THREE.Vector3(-1.3, -4.8, 0);
    const lcca3 = new THREE.Vector3(-1.2, -4, 0);
    const lcca4 = new THREE.Vector3(-1.2, -3, 0);
    const lcca5 = new THREE.Vector3(-1.3, -2, 0);
    const lcca6 = new THREE.Vector3(-1.4, -1, 0);
    const lcca7 = new THREE.Vector3(-1.5, 0, 0);
    const lcca8 = new THREE.Vector3(-1.6, 1, 0);
    const lcca9 = new THREE.Vector3(-1.65, 2, 0);
    const lcca10 = new THREE.Vector3(-1.7, 3, 0);
    const lcca11 = new THREE.Vector3(-1.75, 3.5, 0.1);
    createVessel([lcca1, lcca2, lcca3, lcca4, lcca5, lcca6, lcca7, lcca8, lcca9, lcca10, lcca11], 0.4, 0xCD5C5C, level === "tutorial", "L Common Carotid", true);

    const leca1 = lcca11;
    const leca2 = new THREE.Vector3(-1.9, 4.5, 0.3);
    const leca3 = new THREE.Vector3(-2.0, 5.5, 0.5);
    const leca4 = new THREE.Vector3(-2.1, 6.3, 0.7);
    createVessel([leca1, leca2, leca3, leca4], 0.28, 0xFA8072, false, "L External Carotid", true);

    const lica1 = lcca11;
    const lica2 = new THREE.Vector3(-1.65, 4.8, 0.2);
    const lica3 = new THREE.Vector3(-1.5, 6, 0.4);
    const lica4 = new THREE.Vector3(-1.3, 6.8, 0.6);
    const lica5 = new THREE.Vector3(-1.0, 7.3, 0.8);
    const lica6 = new THREE.Vector3(-0.7, 7.6, 1.0);
    const lica7 = new THREE.Vector3(-0.4, 7.7, 1.2);
    createVessel([lica1, lica2, lica3, lica4, lica5, lica6, lica7], 0.35, 0x4682B4, level === "ICA", "L ICA", true);

    const lmca1 = lica7;
    const lmca2 = new THREE.Vector3(0.2, 7.8, 1.4);
    const lmca3 = new THREE.Vector3(1.0, 7.9, 1.6);
    const lmca4 = new THREE.Vector3(1.8, 8.0, 1.8);
    const lmca5 = new THREE.Vector3(2.6, 8.0, 2.0);
    const lmca6 = new THREE.Vector3(3.4, 7.9, 2.2);
    const lmca7 = new THREE.Vector3(4.2, 7.8, 2.3);
    createVessel([lmca1, lmca2, lmca3, lmca4, lmca5, lmca6, lmca7], 0.3, 0x9370DB, level === "MCA", "L MCA", true);

    const laca1 = lica7;
    const laca2 = new THREE.Vector3(-0.2, 8.3, 1.1);
    const laca3 = new THREE.Vector3(-0.05, 8.9, 1.0);
    const laca4 = new THREE.Vector3(0, 9.5, 0.9);
    const laca5 = new THREE.Vector3(0, 10.0, 0.8);
    createVessel([laca1, laca2, laca3, laca4, laca5], 0.24, 0xFFD700, level === "ACA", "L ACA", true);
  }

  if (showPosterior) {
    const rsubclavian1 = branchPoint;
    const rsubclavian2 = new THREE.Vector3(-2.2, -4.8, -0.3);
    const rsubclavian3 = new THREE.Vector3(-2.8, -4.0, -0.6);
    const rsubclavian4 = new THREE.Vector3(-3.5, -3.0, -0.8);
    createVessel([rsubclavian1, rsubclavian2, rsubclavian3, rsubclavian4], 0.38, 0x8FBC8F, false, "R Subclavian", true);

    const rvertebral1 = rsubclavian4;
    const rvertebral2 = new THREE.Vector3(-3.4, -2.0, -0.9);
    const rvertebral3 = new THREE.Vector3(-3.2, -1.0, -1.0);
    const rvertebral4 = new THREE.Vector3(-2.8, 0.0, -1.1);
    const rvertebral5 = new THREE.Vector3(-2.2, 1.0, -1.2);
    const rvertebral6 = new THREE.Vector3(-1.5, 2.0, -1.2);
    const rvertebral7 = new THREE.Vector3(-0.8, 2.8, -1.2);
    createVessel([rvertebral1, rvertebral2, rvertebral3, rvertebral4, rvertebral5, rvertebral6, rvertebral7], 0.26, 0x8B4513, false, "R Vertebral", true);

    const lsubclavian1 = new THREE.Vector3(-1.0, -5.0, 0.3);
    const lsubclavian2 = new THREE.Vector3(-0.5, -4.0, 0.6);
    const lsubclavian3 = new THREE.Vector3(0.0, -3.0, 0.8);
    createVessel([branchPoint, lsubclavian1, lsubclavian2, lsubclavian3], 0.38, 0x8FBC8F, false, "L Subclavian", true);

    const lvertebral1 = lsubclavian3;
    const lvertebral2 = new THREE.Vector3(0.0, -2.0, 0.9);
    const lvertebral3 = new THREE.Vector3(0.0, -1.0, 1.0);
    const lvertebral4 = new THREE.Vector3(0.0, 0.0, 1.1);
    const lvertebral5 = new THREE.Vector3(0.0, 1.0, 1.2);
    const lvertebral6 = new THREE.Vector3(0.0, 2.0, 1.2);
    const lvertebral7 = new THREE.Vector3(0.0, 2.8, 1.2);
    createVessel([lvertebral1, lvertebral2, lvertebral3, lvertebral4, lvertebral5, lvertebral6, lvertebral7], 0.26, 0x8B4513, false, "L Vertebral", true);

    const basilar1 = rvertebral7;
    const basilar2 = new THREE.Vector3(-0.4, 3.5, 0);
    const basilar3 = new THREE.Vector3(0.0, 4.0, 0);
    const basilar4 = new THREE.Vector3(0.4, 3.5, 0);
    createVessel([basilar1, basilar2, basilar3, lvertebral7, basilar4], 0.35, 0xBA55D3, level === "basilar", "Basilar Artery", true);

    const pca1 = basilar3;
    const pca2 = new THREE.Vector3(0.5, 4.5, 0.2);
    const pca3 = new THREE.Vector3(1.0, 5.0, 0.4);
    const pca4 = new THREE.Vector3(1.5, 5.5, 0.6);
    createVessel([pca1, pca2, pca3, pca4], 0.25, 0xDAA520, level === "expert", "PCA", true);
  }

  const gridHelper = new THREE.GridHelper(20, 20, 0x00ffff, 0x1a1a2e);
  gridHelper.position.y = -9.5;
  gridHelper.material.opacity = 0.15;
  gridHelper.material.transparent = true;
  scene.add(gridHelper);

  return { vesselCurves, vesselMeshes };
}

function createCatheter(scene, entryPosition) {
  const segments = [];
  const segmentCount = 133;
  const segmentLength = 0.15;

  // Create invisible control points
  for (let i = 0; i < segmentCount; i++) {
    const geometry = new THREE.SphereGeometry(0.001, 4, 4); // Very small, almost invisible
    const material = new THREE.MeshBasicMaterial({ visible: false }); // Make them invisible
    const segment = new THREE.Mesh(geometry, material);
    
    segment.position.set(
      entryPosition.x,
      entryPosition.y - (i * segmentLength),
      entryPosition.z
    );
    
    scene.add(segment);
    segments.push(segment);
  }

  // Create visible catheter line
  const linePositions = [];
  for (let i = 0; i < segmentCount; i++) {
    linePositions.push(
      entryPosition.x,
      entryPosition.y - (i * segmentLength),
      entryPosition.z
    );
  }

  const lineGeometry = new THREE.BufferGeometry();
  lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
  
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0xffd700, // Golden color
    linewidth: 3 // Thicker line
  });
  
  const catheterLine = new THREE.Line(lineGeometry, lineMaterial);
  scene.add(catheterLine);

  // Add bright tip marker
  const tipGeometry = new THREE.SphereGeometry(0.12, 12, 12); // Slightly larger sphere
  const tipMaterial = new THREE.MeshPhongMaterial({
    color: 0xffd700, // Golden color
    emissive: 0xffd700, // Golden emissive color
    emissiveIntensity: 1.0, // Brighter
    shininess: 100
  });
  const tipMarker = new THREE.Mesh(tipGeometry, tipMaterial);
  tipMarker.position.copy(segments[0].position);
  scene.add(tipMarker);
  
  // Store tip marker reference on the first segment for wall contact color changes
  // By assigning tipMaterial to segments[0].material, any color change to segments[0].material.color
  // will directly affect the visible tipMarker's color.
  segments[0].material = tipMaterial;
  segments[0].tipMarker = tipMarker; // Also store a direct ref for position updates if needed

  return { catheter: segments, catheterLine };
}
