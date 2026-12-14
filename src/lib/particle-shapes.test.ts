import { describe, expect, it, vi } from 'vitest';
import { createParticleShape, forms, particleCount } from './particle-shapes';
describe('Particle forms', () => {
  for (const form of forms) {
    it(`creates a finite, spatially distributed ${form} sculpture`, () => {
      const positions = createParticleShape(form);
      expect(positions.length).toBe(particleCount * 3);
      expect(positions.every(Number.isFinite)).toBe(true);
      expect(Math.max(...positions) - Math.min(...positions)).toBeGreaterThan(2);
    });
  }
  it('creates four thin spiral galaxy arms around a compact core', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.75);
    try {
      const positions = createParticleShape('Galaxy', 4);
      for (let arm = 0; arm < 4; arm++) {
        const x = positions[arm * 3] ?? 0;
        const y = positions[arm * 3 + 1] ?? 0;
        const z = positions[arm * 3 + 2] ?? 0;
        const radius = 0.35 + Math.pow(0.75, 0.7) * 2.05;
        const angle = arm * Math.PI / 2 + radius * 1.9 + 0.25 * 0.22;
        expect(x).toBeCloseTo(radius * Math.cos(angle), 5);
        expect(z).toBeCloseTo(radius * Math.sin(angle), 5);
        expect(Math.abs(y)).toBeLessThan(0.08);
      }
    } finally { random.mockRestore(); }
  });
  it('creates two opposing strands in the twisting helix', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      const positions = createParticleShape('Helix', 2);
      expect(positions[0]).toBeCloseTo(-(positions[3] ?? 0), 5);
      expect(positions[2]).toBeCloseTo(-(positions[5] ?? 0), 5);
      expect(positions[1]).toBeCloseTo(positions[4] ?? 0, 5);
      expect(Math.hypot(positions[0] ?? 0, positions[2] ?? 0)).toBeGreaterThan(0.7);
    } finally { random.mockRestore(); }
  });
});
