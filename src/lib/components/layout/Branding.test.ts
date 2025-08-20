import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/svelte';
import Branding from './Branding.svelte';
import { getBrandAsset } from '$lib/utils/assetUtils';

describe('Branding Component', () => {
  it('should render with correct asset path', () => {
    const { container } = render(Branding, {
      props: {
        type: 'logo',
        size: 'md',
        mode: 'light'
      }
    });

    const img = container.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.getAttribute('src')).toBe('/svg/brand/logo.svg');
    expect(img?.getAttribute('alt')).toBe('logo');
  });

  it('should apply correct size classes', () => {
    const { container } = render(Branding, {
      props: {
        type: 'logo-icon',
        size: 'lg',
        mode: 'dark'
      }
    });

    const img = container.querySelector('img');
    expect(img?.className).toContain('w-24');
    expect(img?.className).toContain('h-auto');
  });

  it('should apply correct mode classes', () => {
    const { container } = render(Branding, {
      props: {
        type: 'logo-stacked',
        size: 'sm',
        mode: 'light'
      }
    });

    const img = container.querySelector('img');
    expect(img?.className).toContain('fill-white');
  });
});
