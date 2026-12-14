export const forms = ['Orbit', 'Supernova', 'Vortex', 'Wave'] as const;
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
    } else {
      x = (Math.random() - 0.5) * 5;
      z = (Math.random() - 0.5) * 4;
      y = Math.sin(x * 1.5) * Math.cos(z * 1.2) * 0.7 + Math.random() * 0.15;
    }
    positions.set([x, y, z], i * 3);
  }
  return positions;
}
