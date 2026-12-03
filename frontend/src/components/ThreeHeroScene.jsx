import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { getProject, types } from '@theatre/core';

export default function ThreeHeroScene({ enrolledCount = 0 }) {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 180;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 4.2;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambient);

    const keyLight = new THREE.PointLight(0xffa116, 3.2, 20);
    keyLight.position.set(3, 3, 4);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0x00b8a3, 2.6, 20);
    rimLight.position.set(-3, -2, 3);
    scene.add(rimLight);

    // 3D XP Crystal (Icosahedron)
    const crystalGeo = new THREE.IcosahedronGeometry(0.95, 0);
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0xffa116,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.25 + Math.min(enrolledCount * 0.1, 0.6),
      roughness: 0.2,
      metalness: 0.75,
      flatShading: true,
    });
    const crystal = new THREE.Mesh(crystalGeo, crystalMat);
    scene.add(crystal);

    // Orbiting Mastery Ring
    const ringGeo = new THREE.TorusGeometry(1.45, 0.045, 16, 64);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0x00b8a3,
      emissive: 0x00b8a3,
      emissiveIntensity: 0.35,
      roughness: 0.3,
      metalness: 0.8,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = Math.PI / 3;
    scene.add(ring);

    // Theatre.js choreography
    const project = getProject('CourseCode3D');
    const sheet = project.sheet('HeroCrystal');
    const crystalObj = sheet.object('Crystal', {
      bobAmplitude: types.number(0.14, { range: [0, 0.5] }),
      spinSpeed: types.number(0.012 + enrolledCount * 0.003, { range: [0.002, 0.05] }),
      ringTilt: types.number(0.55, { range: [0, 1.5] }),
    });

    let params = {
      bobAmplitude: 0.14,
      spinSpeed: 0.012 + enrolledCount * 0.003,
      ringTilt: 0.55,
    };

    const unsubscribe = crystalObj.onValuesChange((values) => {
      params = values;
    });

    let frameId;
    let t = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      t += 0.03;
      crystal.rotation.y += params.spinSpeed;
      crystal.rotation.x += params.spinSpeed * 0.4;
      crystal.position.y = Math.sin(t) * params.bobAmplitude;
      ring.rotation.z -= params.spinSpeed * 1.4;
      ring.rotation.y = Math.sin(t * 0.5) * params.ringTilt;
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 320;
      const h = container.clientHeight || 180;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(frameId);
      unsubscribe();
      resizeObserver.disconnect();
      crystalGeo.dispose();
      crystalMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [enrolledCount]);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: 180,
        borderRadius: 10,
        overflow: 'hidden',
        background: 'radial-gradient(circle at center, rgba(79, 70, 229, 0.18), transparent 70%)',
      }}
      aria-label="3D Gamified XP Crystal"
    />
  );
}
