export const forms = ['Orbit', 'Supernova', 'Vortex', 'Wave', 'Galaxy', 'Helix'] as const;
export type ParticleForm = (typeof forms)[number];
export const particleCount = 18000;

export function createParticleShape(form: ParticleForm, count = particleCount): Float32Array {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const b = Math.random() * Math.PI * 2;
    let x = 0, y = 0, z = 0;
    if (form === 'Orbit') {
      const r = 0.67 + Math.random() * 0.22;
      const major = 1.65 + 0.13 * Math.sin(a * 3);
      x = (major + r * Math.cos(b)) * Math.cos(a);
      y = r * Math.sin(b);
      z = (major + r * Math.cos(b)) * Math.sin(a);
    } else if (form === 'Supernova') {
      const latitude = Math.acos(2 * Math.random() - 1);
      const r = 1.8 + Math.random() * 0.4 + 0.25 * Math.sin(a * 8);
      x = r * Math.sin(latitude) * Math.cos(a);
      y = r * Math.cos(latitude);
      z = r * Math.sin(latitude) * Math.sin(a);
    } else if (form === 'Vortex') {
      const t = Math.random();
      const r = 0.3 + t * 1.7;
      const angle = t * Math.PI * 14 + Math.random() * 0.5;
      x = r * Math.cos(angle); y = (t - 0.5) * 3.5; z = r * Math.sin(angle);
    } else if (form === 'Galaxy') {
      const core = Math.random() < 0.2;
      const r = core ? Math.pow(Math.random(), 0.7) * 0.55 : 0.35 + Math.pow(Math.random(), 0.7) * 2.05;
      const arm = i % 4;
      const angle = core ? a : arm * Math.PI / 2 + r * 1.9 + (Math.random() - 0.5) * 0.22;
      x = r * Math.cos(angle);
      z = r * Math.sin(angle);
      y = (Math.random() - 0.5) * (core ? 0.65 : 0.14);
    } else if (form === 'Helix') {
      const t = Math.random();
      const angle = t * Math.PI * 6 + (i % 2) * Math.PI;
      const tube = 0.12 * Math.sqrt(Math.random());
      const r = 0.85 + tube * Math.cos(b);
      x = r * Math.cos(angle);
      y = (t - 0.5) * 3.8 + tube * Math.sin(b);
      z = r * Math.sin(angle);
    } else {
      x = (Math.random() - 0.5) * 5;
      z = (Math.random() - 0.5) * 4;
      y = Math.sin(x * 1.5) * Math.cos(z * 1.2) * 0.7 + Math.random() * 0.15;
    }
    positions.set([x, y, z], i * 3);
  }
  return positions;
}
