<script lang="ts">
    import { getBrandAsset } from '$lib/utils/assetUtils';
    
    // this is the branding component for the app
    // branding assets are stored in the frontend/static folder as svg files.
    // it will accept a prop for type to determine which asset to display.

    export let type: 'logo' | 'logo-stacked' | 'logo-icon';
    export let size: 'sm' | 'md' | 'lg' | 'xl';
    export let mode: 'light' | 'dark';

    const sizeMap = {
        sm: 'w-10 h-auto',
        md: 'w-16 h-auto',
        lg: 'w-24 h-auto',
        xl: 'w-32 h-auto'
    };

    const modeMap = {
        light: 'fill-white',
        dark: 'fill-black',
        'light-icon': 'fill-white',
        'dark-icon': 'fill-black'
    };

    // Asset path using the utility function
    const assetPath = getBrandAsset(
      type === 'logo-stacked' ? 'logo' : 
      type === 'logo-icon' ? 'icon' : 'logo',
      type === 'logo-stacked' ? 'stacked' : undefined
    );
</script>

<div class="flex flex-col items-center justify-center">
    <img src={assetPath} alt={type} class={`${sizeMap[size]} ${modeMap[`${mode}-icon`]}`} />
</div>