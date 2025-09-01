import { browser } from '$app/environment';
import { readable } from 'svelte/store';

export class IsMobile {
	constructor() {
		this.current = readable(false, (set) => {
			if (!browser) {
				set(false);
				return;
			}

			const checkMobile = () => {
				set(window.innerWidth < 768);
			};

			checkMobile();
			window.addEventListener('resize', checkMobile);

			return () => {
				window.removeEventListener('resize', checkMobile);
			};
		});
	}
}
