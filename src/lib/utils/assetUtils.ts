// Asset utilities for brand assets

export function getBrandAsset(type: 'logo' | 'icon' | 'favicon', variant?: string): string {
  const basePath = '/svg/brand';
  
  switch (type) {
    case 'logo':
      return variant === 'stacked' ? `${basePath}/logo-stacked.svg` : `${basePath}/logo.svg`;
    case 'icon':
      return `${basePath}/logo-icon.svg`;
    case 'favicon':
      return '/favicon.png';
    default:
      return `${basePath}/logo.svg`;
  }
}

/**
 * Get the path to any static asset
 * @param path - The path relative to the static directory
 * @returns The full path to the asset
 */
export function getAsset(path: string): string {
  return `/${path}`;
}

/**
 * Get the path to an image asset
 * @param path - The path relative to the static directory
 * @returns The full path to the image
 */
export function getImage(path: string): string {
  return `/${path}`;
}

/**
 * Available brand assets
 */
export const BRAND_ASSETS = {
  LOGO: 'logo',
  LOGO_STACKED: 'logo-stacked',
  LOGO_ICON: 'logo-icon'
} as const;

export type BrandAssetType = typeof BRAND_ASSETS[keyof typeof BRAND_ASSETS];
