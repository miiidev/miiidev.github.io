import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const env = vi.hoisted(() => ({ tier: 'full' as 'full' | 'flat' | 'calm', wide: true, explode: false }));

vi.mock('../../press/tier', () => ({ useTier: () => env.tier }));
vi.mock('../../three/StillLife', () => ({
  default: () => {
    if (env.explode) throw new Error('WebGL unavailable');
    return <div data-testid="still-life" />;
  },
}));

import HeroArt from './HeroArt';

const mockWide = (wide: boolean) =>
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) => ({ matches: query === '(min-width: 64rem)' ? wide : false, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList,
  );

describe('HeroArt', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    env.tier = 'full';
    env.explode = false;
  });

  it('reserves its slot and loads the still life on a wide, full-tier screen', async () => {
    mockWide(true);
    const { container } = render(<HeroArt handle="miiidev" />);
    expect(container.querySelector('[data-hero-art]')).not.toBeNull();
    expect(await screen.findByTestId('still-life')).toBeInTheDocument();
  });

  it.each([
    ['flat tier (phones, no WebGL2)', 'flat', true],
    ['calm tier (reduced motion)', 'calm', true],
    ['narrow screens', 'full', false],
  ] as const)('renders nothing for %s', (_label, tier, wide) => {
    env.tier = tier;
    mockWide(wide);
    const { container } = render(<HeroArt handle="miiidev" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is simply absent if the 3D chunk or WebGL fails, without breaking the page', async () => {
    env.explode = true;
    mockWide(true);
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { container } = render(<HeroArt handle="miiidev" />);
    await vi.waitFor(() => expect(container.querySelector('[data-hero-art]')).toBeEmptyDOMElement());
  });
});
