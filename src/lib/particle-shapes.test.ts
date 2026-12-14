import { describe, expect, it } from 'vitest';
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
});
