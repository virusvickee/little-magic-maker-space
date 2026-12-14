import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createParticleShape, type ParticleForm } from '@/lib/particle-shapes';

export interface SceneSettings {
  form: ParticleForm;
  speed: number;
  intensity: number;
  spread: number;
  color: string;
  paused: boolean;
  burst: number;
}
export default function ParticleScene({ settings, onCanvas }: { settings: SceneSettings; onCanvas: (canvas: HTMLCanvasElement | null) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const live = useRef(settings);
  const [failed, setFailed] = useState(false);
  useEffect(() => { live.current = settings; }, [settings]);
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);
    onCanvas(renderer.domElement);
    const scene = new THREE.Scene();
    const colorCanvas = document.createElement('canvas');
    colorCanvas.width = 1; colorCanvas.height = 1;
    const colorContext = colorCanvas.getContext('2d');
    const tokenColor = (token: string) => {
      if (!colorContext) return new THREE.Color();
      colorContext.fillStyle = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
      colorContext.fillRect(0, 0, 1, 1);
      const channels = colorContext.getImageData(0, 0, 1, 1).data;
      return new THREE.Color().setRGB((channels[0] ?? 0) / 255, (channels[1] ?? 0) / 255, (channels[2] ?? 0) / 255, THREE.SRGBColorSpace);
    };
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
    camera.position.set(0, 1.2, 8.4);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 5;
    controls.maxDistance = 12;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(createParticleShape(live.current.form), 3));
    const seeds = new Float32Array(18000);
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
    geometry.setAttribute('seed', new THREE.BufferAttribute(seeds, 1));
    const uniforms = { time: { value: 0 }, tint: { value: tokenColor(live.current.color) }, intensity: { value: 1 }, spread: { value: 1 }, burst: { value: 0 }, pixelRatio: { value: renderer.getPixelRatio() } };
    const material = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms,
      vertexShader: `attribute float seed; uniform float time; uniform float spread; uniform float burst; uniform float pixelRatio; varying float vSeed;
      void main() { vSeed = seed; vec3 p = position * spread; p += normalize(position + 0.01) * (sin(time * 1.2 + seed * 6.28) * 0.045 + burst * (0.3 + seed)); vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = (1.7 + seed * 2.2) * pixelRatio * (6.0 / -mv.z); }`,
      fragmentShader: `uniform vec3 tint; uniform float intensity; varying float vSeed; void main() { float d = length(gl_PointCoord - 0.5); if (d > 0.5) discard; float alpha = pow(1.0 - d * 2.0, 1.5) * (0.4 + vSeed * 0.6); vec3 color = mix(tint, vec3(0.93, 1.0, 0.85), pow(vSeed, 8.0) * 0.7); gl_FragColor = vec4(color, alpha * intensity); }`,
    });
    const points = new THREE.Points(geometry, material);
    points.rotation.set(0.65, 0.1, -0.48);
    scene.add(points);
    const dustGeometry = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(700 * 3);
    for (let i = 0; i < dustPositions.length; i++) dustPositions[i] = (Math.random() - 0.5) * 18;
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMaterial = new THREE.PointsMaterial({ color: tokenColor(live.current.color), size: 0.012, transparent: true, opacity: 0.28, depthWrite: false });
    const dust = new THREE.Points(dustGeometry, dustMaterial);
    scene.add(dust);
    const resize = () => { const { width, height } = container.getBoundingClientRect(); renderer.setSize(width, height); camera.aspect = width / Math.max(height, 1); camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize);
    observer.observe(container); resize();
    let frame = 0, elapsed = 0, previous = performance.now(), form = live.current.form, lastBurst = live.current.burst, pulse = 0, color = live.current.color;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const animate = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05); previous = now;
      const current = live.current;
      if (form !== current.form) { form = current.form; geometry.setAttribute('position', new THREE.BufferAttribute(createParticleShape(form), 3)); }
      if (lastBurst !== current.burst) { lastBurst = current.burst; pulse = 1.8; }
      if (!current.paused) {
        elapsed += delta * current.speed / 35;
        if (!reduced) { points.rotation.y += delta * current.speed * 0.0015; dust.rotation.y += delta * 0.01; }
        pulse *= Math.exp(-delta * 2.8);
      }
      uniforms.time.value = elapsed;
      if (color !== current.color) { color = current.color; const resolved = tokenColor(color); uniforms.tint.value.copy(resolved); dustMaterial.color.copy(resolved); }
      uniforms.intensity.value = current.intensity / 65;
      uniforms.spread.value = 0.8 + current.spread / 150;
      uniforms.burst.value = pulse;
      controls.update(); renderer.render(scene, camera);
      container.dataset['sceneReady'] = '1';
      container.dataset['renderedForm'] = form;
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => { delete container.dataset['sceneReady']; delete container.dataset['renderedForm']; cancelAnimationFrame(frame); observer.disconnect(); controls.dispose(); geometry.dispose(); material.dispose(); dustGeometry.dispose(); dustMaterial.dispose(); renderer.dispose(); renderer.domElement.remove(); onCanvas(null); };
  }, [onCanvas]);
  return <div ref={host} className="particle-canvas" aria-label={`${settings.form} interactive particle sculpture`}>{failed && <div className="scene-fallback">Your browser couldn't open the particle universe. Try enabling hardware acceleration.</div>}</div>;
}
