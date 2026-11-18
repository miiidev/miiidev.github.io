import { describe, expect, it } from 'vitest';
import { detectTier, isSoftwareRenderer, type DeviceTraits } from './tier';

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

describe('isSoftwareRenderer', () => {
  it.each([
    'Google SwiftShader',
    'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)',
    'llvmpipe (LLVM 15.0.7, 256 bits)',
    'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0)',
  ])('treats %s as software', (name) => {
    expect(isSoftwareRenderer(name)).toBe(true);
  });

  it.each([
    'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)',
    'Apple M2',
    'ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)',
  ])('treats %s as hardware', (name) => {
    expect(isSoftwareRenderer(name)).toBe(false);
  });
});
