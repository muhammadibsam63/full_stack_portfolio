'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Variant =
  | 'webgl-metal'
  | 'webgl-orbital'
  | 'webgl-shader'
  | 'webgl-particles'
  | 'canvas-particles'
  | 'canvas-motion'
  | 'canvas-visual'
  | 'css-dimension'
  | 'css-typography';

type Params = { intensity: number; speed: number; complexity: number };

const DEFAULTS: Record<Variant, Params> = {
  'webgl-metal': { intensity: 0.85, speed: 0.5, complexity: 4 },
  'webgl-orbital': { intensity: 0.7, speed: 0.6, complexity: 5 },
  'webgl-shader': { intensity: 0.9, speed: 0.4, complexity: 6 },
  'webgl-particles': { intensity: 0.8, speed: 0.5, complexity: 2400 },
  'canvas-particles': { intensity: 0.75, speed: 0.6, complexity: 220 },
  'canvas-motion': { intensity: 0.6, speed: 0.7, complexity: 5 },
  'canvas-visual': { intensity: 0.7, speed: 0.45, complexity: 14 },
  'css-dimension': { intensity: 0.65, speed: 0.5, complexity: 9 },
  'css-typography': { intensity: 0.7, speed: 0.5, complexity: 5 },
};

export const VARIANT_BY_SLUG: Record<string, Variant> = {
  'particle-dimension': 'webgl-particles',
  'liquid-metallic-world': 'webgl-metal',
  'orbital-engine': 'webgl-orbital',
  'shader-playground': 'webgl-shader',
  '3d-typography-studio': 'css-typography',
  'motion-lab': 'canvas-motion',
  'creative-css-dimension': 'css-dimension',
  'visual-playground': 'canvas-visual',
};

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(query.matches);
    const onChange = () => setReduced(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Compiles GLSL in a throwaway context so failures surface as a readable state. */
function validateShader(gl: WebGLRenderingContext, vertex: string, fragment: string): string | null {
  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) return { shader: null, error: 'Unable to allocate shader' };
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      return { shader: null, error: gl.getShaderInfoLog(shader) ?? 'Shader compile failed' };
    }
    return { shader, error: null };
  };
  const vs = compile(gl.VERTEX_SHADER, vertex);
  if (vs.error) return vs.error;
  const fs = compile(gl.FRAGMENT_SHADER, fragment);
  if (fs.error) return fs.error;
  const program = gl.createProgram();
  if (!program) return 'Unable to create program';
  gl.attachShader(program, vs.shader!);
  gl.attachShader(program, fs.shader!);
  gl.linkProgram(program);
  const linked = gl.getProgramParameter(program, gl.LINK_STATUS);
  const error = linked ? null : (gl.getProgramInfoLog(program) ?? 'Shader link failed');
  gl.deleteProgram(program);
  gl.deleteShader(vs.shader!);
  gl.deleteShader(fs.shader!);
  return error;
}

export function LabRunner({ slug, title }: { slug: string; title: string }) {
  const variant = VARIANT_BY_SLUG[slug] ?? 'canvas-visual';
  const defaults = DEFAULTS[variant];
  const [params, setParams] = useState<Params>(defaults);
  const [generation, setGeneration] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [message, setMessage] = useState('');
  const host = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();

  const reset = useCallback(() => {
    setParams(DEFAULTS[variant]);
    setGeneration((value) => value + 1);
    setStatus('loading');
    setMessage('');
  }, [variant]);

  const isWebgl = variant.startsWith('webgl');

  /* ------------------------------------------------------------- WebGL path */
  useEffect(() => {
    if (!isWebgl) return;
    const element = host.current;
    if (!element) return;
    let disposed = false;
    let cleanup: (() => void) | null = null;

    (async () => {
      try {
        const THREE = await import('three');
        if (disposed || !element) return;

        const width = element.clientWidth || 640;
        const height = element.clientHeight || 420;
        let renderer: import('three').WebGLRenderer;
        try {
          renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
        } catch {
          setStatus('error');
          setMessage('WebGL is unavailable on this device. A static composition is shown instead.');
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x070707, 1);
        element.replaceChildren(renderer.domElement);
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';

        const scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x070707, 0.045);
        const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 200);
        camera.position.set(0, 0.6, 7);

        const key = new THREE.DirectionalLight(0xf4d58a, 2.4);
        key.position.set(4, 6, 5);
        const rim = new THREE.DirectionalLight(0xd6ad55, 1.2);
        rim.position.set(-5, -2, -4);
        scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.25));

        const disposables: Array<{ dispose: () => void }> = [];
        const track = <T extends { dispose: () => void }>(item: T) => {
          disposables.push(item);
          return item;
        };

        let update = (_time: number, _pointer: { x: number; y: number }) => {};

        if (variant === 'webgl-metal') {
          const geometry = track(
            new THREE.IcosahedronGeometry(1.55, Math.max(1, Math.round(params.complexity))),
          );
          const material = track(
            new THREE.MeshStandardMaterial({
              color: 0xd6ad55,
              metalness: 0.98,
              roughness: 0.18 + (1 - params.intensity) * 0.5,
              flatShading: params.complexity < 3,
            }),
          );
          const mesh = new THREE.Mesh(geometry, material);
          scene.add(mesh);
          const wire = new THREE.LineSegments(
            track(new THREE.WireframeGeometry(geometry)),
            track(new THREE.LineBasicMaterial({ color: 0xf4d58a, transparent: true, opacity: 0.18 })),
          );
          scene.add(wire);
          update = (time, pointer) => {
            mesh.rotation.y = time * 0.35 * params.speed + pointer.x * 0.5;
            mesh.rotation.x = Math.sin(time * 0.3) * 0.25 + pointer.y * 0.3;
            wire.rotation.copy(mesh.rotation);
            wire.scale.setScalar(1.02);
          };
        }

        if (variant === 'webgl-orbital') {
          const group = new THREE.Group();
          scene.add(group);
          const orbits = Math.max(2, Math.round(params.complexity));
          const bodies: Array<{ mesh: import('three').Mesh; radius: number; phase: number; speed: number }> = [];
          for (let index = 0; index < orbits; index += 1) {
            const radius = 1.1 + index * 0.42;
            const ring = new THREE.Line(
              track(new THREE.BufferGeometry().setFromPoints(
                Array.from({ length: 96 }, (_, step) => {
                  const angle = (step / 96) * Math.PI * 2;
                  return new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
                }),
              )),
              track(new THREE.LineBasicMaterial({ color: 0xd6ad55, transparent: true, opacity: 0.22 })),
            );
            ring.rotation.x = Math.PI / 2.4;
            group.add(ring);
            const mesh = new THREE.Mesh(
              track(new THREE.SphereGeometry(0.1 + (orbits - index) * 0.022, 24, 24)),
              track(new THREE.MeshStandardMaterial({ color: index % 2 ? 0xf4d58a : 0xd6ad55, metalness: 0.9, roughness: 0.25 })),
            );
            group.add(mesh);
            bodies.push({ mesh, radius, phase: (index / orbits) * Math.PI * 2, speed: 0.9 / (index + 1) });
          }
          const core = new THREE.Mesh(
            track(new THREE.SphereGeometry(0.55, 48, 48)),
            track(new THREE.MeshStandardMaterial({ color: 0xf4d58a, emissive: 0xd6ad55, emissiveIntensity: 0.7, metalness: 1, roughness: 0.2 })),
          );
          group.add(core);
          update = (time, pointer) => {
            group.rotation.x = Math.PI / 2.4 + pointer.y * 0.25;
            group.rotation.y = time * 0.12 * params.speed;
            bodies.forEach((body) => {
              const angle = body.phase + time * body.speed * params.speed;
              body.mesh.position.set(Math.cos(angle) * body.radius, Math.sin(angle * 0.7) * 0.16 * params.intensity, Math.sin(angle) * body.radius);
            });
            core.rotation.y = time * 0.2;
          };
        }

        if (variant === 'webgl-particles') {
          const count = Math.max(200, Math.min(6000, Math.round(params.complexity)));
          const positions = new Float32Array(count * 3);
          for (let index = 0; index < count; index += 1) {
            positions[index * 3] = (Math.random() - 0.5) * 9;
            positions[index * 3 + 1] = (Math.random() - 0.5) * 6;
            positions[index * 3 + 2] = (Math.random() - 0.5) * 6;
          }
          const geometry = track(new THREE.BufferGeometry());
          geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
          const points = new THREE.Points(
            geometry,
            track(new THREE.PointsMaterial({ color: 0xf4d58a, size: 0.03, transparent: true, opacity: 0.85, sizeAttenuation: true })),
          );
          scene.add(points);
          update = (time, pointer) => {
            points.rotation.y = time * 0.08 * params.speed + pointer.x * 0.3;
            points.rotation.x = pointer.y * 0.2;
          };
        }

        if (variant === 'webgl-shader') {
          const gl = renderer.getContext() as WebGLRenderingContext;
          const vertexSource = `
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }`;
          const fragmentSource = `
            precision mediump float;
            varying vec2 vUv;
            uniform float uTime;
            uniform float uIntensity;
            uniform float uComplexity;
            void main() {
              vec2 p = vUv * 2.0 - 1.0;
              float r = length(p);
              float rings = sin(r * (6.0 + uComplexity * 2.0) - uTime * 1.6) * 0.5 + 0.5;
              float swirl = sin(atan(p.y, p.x) * uComplexity + uTime) * 0.5 + 0.5;
              vec3 gold = mix(vec3(0.58, 0.43, 0.22), vec3(0.96, 0.84, 0.54), rings);
              vec3 color = mix(gold, vec3(0.07, 0.07, 0.07), smoothstep(0.55, 1.05, r));
              float alpha = (rings * 0.55 + swirl * 0.45) * uIntensity;
              gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0));
            }`;
          const compileError = validateShader(gl, vertexSource, fragmentSource);
          if (compileError) {
            setStatus('error');
            setMessage(`Shader compilation failed: ${compileError}`);
            renderer.dispose();
            return;
          }
          const uniforms = {
            uTime: { value: 0 },
            uIntensity: { value: params.intensity },
            uComplexity: { value: params.complexity },
          };
          const material = track(
            new THREE.ShaderMaterial({ vertexShader: vertexSource, fragmentShader: fragmentSource, uniforms, transparent: true, side: THREE.DoubleSide }),
          );
          const plane = new THREE.Mesh(track(new THREE.PlaneGeometry(9, 6.2, 1, 1)), material);
          scene.add(plane);
          update = (time) => {
            uniforms.uTime.value = time * params.speed;
            uniforms.uIntensity.value = params.intensity;
            uniforms.uComplexity.value = params.complexity;
          };
        }

        const pointer = { x: 0, y: 0 };
        const onPointerMove = (event: PointerEvent) => {
          const rect = element.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        };
        element.addEventListener('pointermove', onPointerMove);
        element.addEventListener('pointerleave', () => {
          pointer.x = 0;
          pointer.y = 0;
        });

        const clock = new THREE.Clock();
        let frame = 0;
        let firstFrame = true;

        const renderFrame = () => {
          const time = clock.getElapsedTime();
          update(time, pointer);
          renderer.render(scene, camera);
          if (firstFrame) {
            firstFrame = false;
            setStatus('ready');
          }
        };

        const loop = () => {
          if (disposed) return;
          renderFrame();
          frame = requestAnimationFrame(loop);
        };

        if (reduced) {
          renderFrame();
        } else {
          loop();
        }

        const resize = new ResizeObserver(() => {
          const nextWidth = element.clientWidth || width;
          const nextHeight = element.clientHeight || height;
          renderer.setSize(nextWidth, nextHeight, false);
          camera.aspect = nextWidth / nextHeight;
          camera.updateProjectionMatrix();
          if (reduced) renderFrame();
        });
        resize.observe(element);

        cleanup = () => {
          cancelAnimationFrame(frame);
          resize.disconnect();
          element.removeEventListener('pointermove', onPointerMove);
          disposables.forEach((item) => item.dispose());
          scene.clear();
          renderer.dispose();
          renderer.forceContextLoss();
          element.replaceChildren();
        };
      } catch (error) {
        if (!disposed) {
          setStatus('error');
          setMessage(error instanceof Error ? error.message : 'Unable to initialise this experiment.');
        }
      }
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [variant, isWebgl, params.intensity, params.speed, params.complexity, reduced, generation]);

  /* ------------------------------------------------------------- Canvas path */
  useEffect(() => {
    if (isWebgl) return;
    const element = host.current;
    if (!element) return;
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    element.replaceChildren(canvas);
    const context = canvas.getContext('2d');
    if (!context) {
      setStatus('error');
      setMessage('Canvas 2D is unavailable in this browser.');
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = element.clientWidth || 640;
    let height = element.clientHeight || 420;
    const resize = () => {
      width = element.clientWidth || width;
      height = element.clientHeight || height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);

    let frame = 0;
    let start = performance.now();
    let ready = false;
    const pointer = { x: width / 2, y: height / 2 };
    const onPointerMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };
    element.addEventListener('pointermove', onPointerMove);

    type Particle = { x: number; y: number; vx: number; vy: number; r: number };
    let particles: Particle[] = [];
    if (variant === 'canvas-particles') {
      const count = Math.max(40, Math.min(900, Math.round(params.complexity)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 1.4,
        vy: (Math.random() - 0.5) * 1.4,
        r: 0.6 + Math.random() * 1.9,
      }));
    }

    const easings: Array<[string, (t: number) => number]> = [
      ['linear', (t) => t],
      ['easeOutCubic', (t) => 1 - Math.pow(1 - t, 3)],
      ['easeInOutSine', (t) => -(Math.cos(Math.PI * t) - 1) / 2],
      ['easeOutBack', (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2)],
      ['easeOutExpo', (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t))],
    ];

    const draw = (now: number) => {
      const elapsed = (now - start) / 1000;
      context.clearRect(0, 0, width, height);
      const gradient = context.createRadialGradient(width / 2, height / 2, 10, width / 2, height / 2, Math.max(width, height) / 1.2);
      gradient.addColorStop(0, 'rgba(214,173,85,0.10)');
      gradient.addColorStop(1, 'rgba(7,7,7,0)');
      context.fillStyle = gradient;
      context.fillRect(0, 0, width, height);

      if (variant === 'canvas-particles') {
        particles.forEach((particle) => {
          particle.x += particle.vx * params.speed;
          particle.y += particle.vy * params.speed;
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 130) {
            const force = (1 - distance / 130) * 2.4 * params.intensity;
            particle.x += (dx / (distance || 1)) * force;
            particle.y += (dy / (distance || 1)) * force;
          }
          if (particle.x < 0) particle.x = width;
          if (particle.x > width) particle.x = 0;
          if (particle.y < 0) particle.y = height;
          if (particle.y > height) particle.y = 0;
          context.beginPath();
          context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
          context.fillStyle = `rgba(244,213,138,${0.25 + params.intensity * 0.6})`;
          context.fill();
        });
      }

      if (variant === 'canvas-motion') {
        const count = Math.max(2, Math.min(easings.length, Math.round(params.complexity)));
        const padding = 34;
        const usable = height - padding * 2;
        const cycle = ((elapsed * params.speed) % 1.6) / 1.6;
        easings.slice(0, count).forEach(([name, easing], index) => {
          const baseY = padding + (usable / count) * (index + 0.5);
          const amplitude = usable / count / 2.2;
          context.beginPath();
          for (let step = 0; step <= 120; step += 1) {
            const t = step / 120;
            const x = padding + t * (width - padding * 2);
            const y = baseY - easing(t) * amplitude;
            if (step === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          }
          context.strokeStyle = index === 0 ? 'rgba(244,213,138,0.9)' : 'rgba(214,173,85,0.45)';
          context.lineWidth = 1.6;
          context.stroke();
          const markerX = padding + cycle * (width - padding * 2);
          context.beginPath();
          context.arc(markerX, baseY - easing(cycle) * amplitude, 3.4, 0, Math.PI * 2);
          context.fillStyle = '#f4d58a';
          context.fill();
          context.font = '11px ui-sans-serif, system-ui, sans-serif';
          context.fillStyle = 'rgba(162,162,162,0.9)';
          context.fillText(name, padding, baseY - amplitude - 6);
        });
      }

      if (variant === 'canvas-visual') {
        const columns = Math.max(6, Math.round(params.complexity));
        const cell = width / columns;
        const rows = Math.ceil(height / cell);
        for (let row = 0; row < rows; row += 1) {
          for (let column = 0; column < columns; column += 1) {
            const cx = column * cell + cell / 2;
            const cy = row * cell + cell / 2;
            const distance = Math.hypot(cx - pointer.x, cy - pointer.y);
            const wave = Math.sin(elapsed * params.speed * 2 + distance * 0.03);
            const size = cell * (0.18 + (wave * 0.5 + 0.5) * 0.42 * params.intensity);
            context.save();
            context.translate(cx, cy);
            context.rotate(wave * 0.5);
            context.strokeStyle = `rgba(214,173,85,${0.18 + (wave * 0.5 + 0.5) * 0.5})`;
            context.lineWidth = 1;
            context.strokeRect(-size / 2, -size / 2, size, size);
            context.restore();
          }
        }
      }

      if (!ready) {
        ready = true;
        setStatus('ready');
      }
    };

    const loop = (now: number) => {
      draw(now);
      frame = requestAnimationFrame(loop);
    };

    if (reduced) draw(performance.now());
    else frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener('pointermove', onPointerMove);
      element.replaceChildren();
      start = performance.now();
    };
  }, [variant, isWebgl, params.intensity, params.speed, params.complexity, reduced, generation]);

  /* ---------------------------------------------------------------- CSS path */
  const cssMode = variant === 'css-dimension' || variant === 'css-typography';
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const controlList = [
    { key: 'intensity' as const, label: 'Intensity', min: 0.1, max: 1, step: 0.05 },
    {
      key: 'speed' as const,
      label: 'Speed',
      min: 0.1,
      max: 2,
      step: 0.05,
    },
    {
      key: 'complexity' as const,
      label: variant === 'webgl-particles' || variant === 'canvas-particles' ? 'Particles' : 'Complexity',
      min: variant === 'webgl-particles' || variant === 'canvas-particles' ? 100 : 2,
      max: variant === 'webgl-particles' ? 6000 : variant === 'canvas-particles' ? 900 : 12,
      step: variant === 'webgl-particles' || variant === 'canvas-particles' ? 100 : 1,
    },
  ];

  return (
    <div>
      <div
        className="media-frame relative aspect-[16/10] w-full overflow-hidden"
        ref={host}
        onPointerMove={(event) => {
          if (!cssMode) return;
          const rect = event.currentTarget.getBoundingClientRect();
          setTilt({
            x: ((event.clientY - rect.top) / rect.height - 0.5) * -2,
            y: ((event.clientX - rect.left) / rect.width - 0.5) * 2,
          });
        }}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        role="img"
        aria-label={`${title} interactive preview`}
      >
        {cssMode && (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{ perspective: '900px' }}
          >
            {variant === 'css-dimension' ? (
              <div
                className="grid gap-2"
                style={{
                  gridTemplateColumns: `repeat(${Math.max(2, Math.round(params.complexity))}, minmax(0, 1fr))`,
                  transform: `rotateX(${tilt.x * 14}deg) rotateY(${tilt.y * 14}deg)`,
                  transition: 'transform 120ms linear',
                }}
              >
                {Array.from({ length: Math.pow(Math.max(2, Math.round(params.complexity)), 2) }).map((_, index) => (
                  <span
                    key={index}
                    className="block h-5 w-5 rounded-[2px]"
                    style={{
                      background: `rgba(214,173,85,${(0.06 + ((index % 7) / 7) * 0.5 * params.intensity).toFixed(3)})`,
                      animation: reduced ? undefined : `ibsam-tile ${(2.4 / params.speed).toFixed(2)}s ease-in-out ${(index % 9) * 0.12}s infinite alternate`,
                    }}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{
                  transform: `rotateX(${tilt.x * 12}deg) rotateY(${tilt.y * 18}deg)`,
                  transformStyle: 'preserve-3d',
                  transition: 'transform 140ms linear',
                }}
              >
                {Array.from({ length: Math.max(1, Math.round(params.complexity)) }).map((_, layer) => (
                  <span
                    key={layer}
                    className="block font-display tracking-[0.08em]"
                    style={{
                      fontSize: 'clamp(2.5rem, 7vw, 4.5rem)',
                      color: layer === 0 ? '#f4d58a' : `rgba(214,173,85,${0.16 * params.intensity})`,
                      transform: `translateZ(${layer * 10}px)`,
                      marginTop: layer === 0 ? 0 : '-0.82em',
                    }}
                    aria-hidden={layer > 0}
                  >
                    IBSAM
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {status === 'loading' && !cssMode && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/70 text-xs uppercase tracking-[0.24em] text-text-secondary">
            Initialising experiment…
          </div>
        )}
        {status === 'error' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-background/85 p-6 text-center">
            <p className="text-sm text-gold-light">Static fallback active</p>
            <p className="max-w-sm text-xs leading-relaxed text-text-secondary">{message}</p>
          </div>
        )}
      </div>

      <div className="panel mt-4 flex flex-col gap-4 p-5">
        <div className="grid gap-4 sm:grid-cols-3">
          {controlList.map((control) => (
            <div key={control.key} className="field">
              <label className="label" htmlFor={`${slug}-${control.key}`}>
                {control.label}
                <span className="ml-2 text-gold">{Number(params[control.key]).toString()}</span>
              </label>
              <input
                id={`${slug}-${control.key}`}
                type="range"
                min={control.min}
                max={control.max}
                step={control.step}
                value={params[control.key]}
                onChange={(event) => setParams((current) => ({ ...current, [control.key]: Number(event.target.value) }))}
                className="w-full accent-[var(--gold)]"
              />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-text-secondary" aria-live="polite">
            {reduced ? 'Reduced motion detected — rendering a single static frame.' : 'Live rendering. Drag or move your pointer to interact.'}
          </p>
          <button type="button" onClick={reset} className="btn btn--ghost btn--sm">
            Reset experiment
          </button>
        </div>
      </div>
    </div>
  );
}
