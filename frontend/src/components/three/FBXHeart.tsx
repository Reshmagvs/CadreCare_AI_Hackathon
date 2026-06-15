"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useFBX } from "@react-three/drei";
import * as THREE from "three";

function prepareModel(source: THREE.Group) {
  const clone = source.clone();
  clone.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const material = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      material.forEach((mat, index) => {
        material[index] = new THREE.MeshStandardMaterial({
          color: new THREE.Color("#b71c1c"),
          metalness: 0.25,
          roughness: 0.35,
          emissive: new THREE.Color("#400000"),
          emissiveIntensity: 0.45,
          flatShading: false,
        });
      });
    }
  });

  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const center = new THREE.Vector3();
  const size = new THREE.Vector3();
  box.getCenter(center);
  box.getSize(size);
  clone.position.sub(center);
  const maxDimension = Math.max(size.x, size.y, size.z);
  const targetSize = 2.4;
  const scale = maxDimension > 0 ? targetSize / maxDimension : 1;

  return { model: clone, scale };
}

export default function FBXHeart() {
  const rawModel = useFBX("/models/heart.fbx");
  const { model, scale } = useMemo(() => prepareModel(rawModel), [rawModel]);
  const groupRef = useRef<THREE.Group>(null);

  useEffect(() => {
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    box.getSize(size);
    console.log("Heart FBX size", size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3), "scale", scale);
  }, [model, scale]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.35;
    groupRef.current.rotation.x = Math.sin(t * 0.2) * 0.08;
    const beat = Math.sin(t * 2.2) * 0.08 + 1;
    groupRef.current.scale.setScalar(scale * beat);
  });

  return (
    <>
      <ambientLight intensity={1.8} />
      <hemisphereLight args={["#ffffff", "#ff8a8a", 0.6]} />
      <directionalLight position={[6, 6, 6]} intensity={3.5} color="#fff8f5" castShadow />
      <pointLight position={[-4, 3, 2]} intensity={2} color="#ffe0e0" />
      <pointLight position={[3, -1, -2]} intensity={1.6} color="#c4f1ff" />
      <group ref={groupRef} position={[0, -0.3, 0]}>
        <primitive object={model} />
      </group>
    </>
  );
}

useFBX.preload("/models/heart.fbx");
