import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/shots/*.{jpg,png}', { eager: true });

/** A capture of the game, or nothing while the file is missing. */
export function shot(name: string): ImageMetadata | undefined {
	return files[`/src/assets/shots/${name}`]?.default;
}
