'use client';

import { useEffect, useRef, useState } from 'react';

type Status = 'loading' | 'ready' | 'static' | 'unsupported';

/**
 * Cinematic hero scene: metallic gold icosahedron, particle field, atmospheric
 * lighting and controlled pointer parallax.
 *
 * Reliability contract:
 *  - three.js is imported lazily so it never blocks first paint
 *  - WebGL failure falls back to an art-directed static composition
 *  - prefers-reduced-motion renders a single frame with no animation loop
 *  - every geometry, material, texture, listener and RAF handle is disposed
 */
export function HeroScene() {
  const mountRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    let disposed = false;
    let cleanup: (() => void) | undefined;

    const boot = async () => {
      const mount = mountRef.current;
      if (!mount) return;

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      let THREE: typeof import('three');
      try {
        THREE = await import('three');
      } catch {
        if (!disposed) setStatus('unsupported');
        return;
      }
      if (disposed) return;

      let renderer: import('three').WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        if (!renderer.getContext()) throw new Error('no context');
      } catch {
        if (!disposed) setStatus('unsupported');
        return;
      }

      try {
        const width = mount.clientWidth || 640;
        const height = mount.clientHeight || 640;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);
        mount.appendChild(renderer.domElement);
        renderer.domElement.setAttribute('aria-hidden', 'true');
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x070707, 0.055);

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 120);
        camera.position.set(0, 0.35, 6.4);

        // --- Lighting -----------------------------------------------------
        scene.add(new THREE.AmbientLight(0xffffff, 0.22));
        const key = new THREE.PointLight(0xf4d58a, 46, 24, 2);
        key.position.set(3.4, 4.2, 4.6);
        scene.add(key);
        const rim = new THREE.PointLight(0xd6ad55, 30, 22, 2);
        rim.position.set(-4.2, -2.4, -3.4);
        scene.add(rim);
        const fill = new THREE.DirectionalLight(0xfff4dd, 0.55);
        fill.position.set(-1.5, 3, 2);
        scene.add(fill);

        // --- Metallic geometry --------------------------------------------
        const group = new THREE.Group();
        scene.add(group);

        const coreGeometry = new THREE.IcosahedronGeometry(1.62, 1);
        const coreMaterial = new THREE.MeshStandardMaterial({
          color: 0xd6ad55,
          metalness: 1,
          roughness: 0.24,
          flatShading: true,
          emissive: 0x2a1f08,
          emissiveIntensity: 0.5,
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        group.add(core);

        const wireGeometry = new THREE.IcosahedronGeometry(1.72, 1);
        const wireMaterial = new THREE.MeshBasicMaterial({ color: 0xf4d58a, wireframe: true, transparent: true, opacity: 0.16 });
        const wire = new THREE.Mesh(wireGeometry, wireMaterial);
        group.add(wire);

        const ringGeometry = new THREE.TorusGeometry(2.65, 0.012, 8, 160);
        const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xd6ad55, transparent: true, opacity: 0.4 });
        const ring = new THREE.Mesh(ringGeometry, ringMaterial);
        ring.rotation.x = Math.PI / 2.6;
        ring.rotation.y = 0.35;
        group.add(ring);

        const ring2Geometry = new THREE.TorusGeometry(3.15, 0.008, 8, 180);
        const ring2Material = new THREE.MeshBasicMaterial({ color: 0xf4d58a, transparent: true, opacity: 0.2 });
        const ring2 = new THREE.Mesh(ring2Geometry, ring2Material);
        ring2.rotation.x = Math.PI / 1.8;
        ring2.rotation.z = 0.6;
        group.add(ring2);

        // --- Particle field -----------------------------------------------
        const particleCount = window.innerWidth < 720 ? 420 : 900;
        const positions = new Float32Array(particleCount * 3);
        for (let i = 0; i < particleCount; i += 1) {
          const radius = 4.2 + Math.random() * 7.4;
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos(2 * Math.random() - 1);
          positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
          positions[i * 3 + 1] = radius * Math.cos(phi) * 0.6;
          positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
        }
        const particleGeometry = new THREE.BufferGeometry();
        particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const particleMaterial = new THREE.PointsMaterial({
          color: 0xf4d58a,
          size: 0.028,
          transparent: true,
          opacity: 0.75,
          depthWrite: false,
          sizeAttenuation: true,
        });
        const particles = new THREE.Points(particleGeometry, particleMaterial);
        scene.add(particles);

        // --- Interaction ---------------------------------------------------
        const pointer = { x: 0, y: 0 };
        const target = { x: 0, y: 0 };
        const onPointerMove = (event: PointerEvent) => {
          const rect = mount.getBoundingClientRect();
          target.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          target.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        if (!reducedMotion) mount.addEventListener('pointermove', onPointerMove, { passive: true });

        let frame = 0;
        const clock = new THREE.Clock();
        const renderFrame = () => {
          const elapsed = clock.getElapsedTime();
          pointer.x += (target.x - pointer.x) * 0.045;
          pointer.y += (target.y - pointer.y) * 0.045;

          if (!reducedMotion) {
            group.rotation.y = elapsed * 0.14 + pointer.x * 0.28;
            group.rotation.x = Math.sin(elapsed * 0.22) * 0.12 + pointer.y * 0.16;
            ring.rotation.z = elapsed * 0.08;
            ring2.rotation.y = -elapsed * 0.06;
            particles.rotation.y = elapsed * 0.02 + pointer.x * 0.05;
            coreMaterial.emissiveIntensity = 0.45 + Math.sin(elapsed * 0.9) * 0.12;
            camera.position.x = pointer.x * 0.32;
            camera.position.y = 0.35 + pointer.y * 0.18;
            camera.lookAt(0, 0, 0);
            frame = requestAnimationFrame(renderFrame);
          }
          renderer.render(scene, camera);
        };
        renderFrame();
        setStatus(reducedMotion ? 'static' : 'ready');

        // --- Resize --------------------------------------------------------
        const resize = () => {
          const w = mount.clientWidth;
          const h = mount.clientHeight;
          if (!w || !h) return;
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);
        };
        const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
        observer?.observe(mount);
        window.addEventListener('resize', resize, { passive: true });

        // --- Teardown ------------------------------------------------------
        cleanup = () => {
          cancelAnimationFrame(frame);
          observer?.disconnect();
          window.removeEventListener('resize', resize);
          mount.removeEventListener('pointermove', onPointerMove);
          coreGeometry.dispose();
          coreMaterial.dispose();
          wireGeometry.dispose();
          wireMaterial.dispose();
          ringGeometry.dispose();
          ringMaterial.dispose();
          ring2Geometry.dispose();
          ring2Material.dispose();
          particleGeometry.dispose();
          particleMaterial.dispose();
          scene.clear();
          renderer.dispose();
          renderer.forceContextLoss?.();
          if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
        };
      } catch (error) {
        console.error('[hero-scene] initialisation failed', error);
        if (!disposed) setStatus('unsupported');
      }
    };

    boot();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="absolute inset-0" data-testid="hero-scene-canvas" />

      {status === 'loading' && (
        <div className="absolute inset-0 grid place-items-center" aria-hidden="true">
          <div className="h-24 w-24 rounded-full border border-gold/20 skeleton" />
        </div>
      )}

      {(status === 'unsupported' || status === 'static') && (
        <div
          className="absolute inset-0 grid place-items-center"
          aria-label="Decorative brand composition"
          role="img"
        >
          <div className="relative grid h-[78%] w-[78%] max-w-[420px] place-items-center">
            <div
              className="absolute inset-0 rounded-full border border-gold/25"
              style={{ transform: 'rotateX(62deg)' }}
            />
            <div className="absolute inset-6 rounded-full border border-gold/15" />
            <div
              className="h-40 w-40 rotate-12 border border-gold/50"
              style={{
                background: 'linear-gradient(140deg, #f4d58a 0%, #d6ad55 42%, #6d5227 100%)',
                boxShadow: '0 0 90px -20px rgba(214,173,85,.55)',
                clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
              }}
            />
          </div>
        </div>
      )}

      {status === 'static' && (
        <p className="absolute bottom-3 right-3 text-[0.62rem] uppercase tracking-[0.2em] text-text-secondary/70">
          Reduced motion — static composition
        </p>
      )}
      {status === 'unsupported' && (
        <p className="absolute bottom-3 right-3 text-[0.62rem] uppercase tracking-[0.2em] text-text-secondary/70">
          WebGL unavailable — static composition
        </p>
      )}
    </div>
  );
}
