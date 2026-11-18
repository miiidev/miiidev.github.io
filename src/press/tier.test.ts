import { describe, expect, it } from 'vitest';
import { detectTier, type DeviceTraits } from './tier';

const strongDesktop: DeviceTraits = {
  reducedMotion: false,
  finePointer: true,
  webgl2: true,
  cores: 8,
  memoryGb: 8,
  saveData: false,
};

describe('detectTier', () => {
  it('gives a capable desktop the full press (3D allowed)', () => {
    expect(detectTier(strongDesktop)).toBe('full');
  });

  it('is calm whenever the visitor prefers reduced motion, regardless of hardware', () => {
    expect(detectTier({ ...strongDesktop, reducedMotion: true })).toBe('calm');
  });

  it('is flat (2D motion, no WebGL) on touch devices', () => {
    expect(detectTier({ ...strongDesktop, finePointer: false })).toBe('flat');
  });

  it('is flat without WebGL2', () => {
    expect(detectTier({ ...strongDesktop, webgl2: false })).toBe('flat');
  });

  it('is flat on weak hardware or data saver', () => {
    expect(detectTier({ ...strongDesktop, cores: 2 })).toBe('flat');
    expect(detectTier({ ...strongDesktop, memoryGb: 2 })).toBe('flat');
    expect(detectTier({ ...strongDesktop, saveData: true })).toBe('flat');
  });

  it('treats unknown memory (Safari, Firefox) as acceptable', () => {
    expect(detectTier({ ...strongDesktop, memoryGb: undefined })).toBe('full');
  });
});
