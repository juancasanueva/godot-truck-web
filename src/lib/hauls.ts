import all from '../data/hauls.json';
import type { Hazard, Road } from './profile';

export interface Haul {
	id: number;
	name: string;
	place: string;
	region: number;
	regionName: string;
	grade: number;
	load: string;
	look: string;
	hour: string;
	rain: number;
	snowfall: number;
	par: number;
	length: number;
	climb: number;
	profile: [number, number | null][];
	hazards: Hazard[];
}

export const HAULS = all as unknown as Haul[];

/** What is in the bed, counted from LOADS in the game's cargo/cargo.gd. */
const LOADS: Record<string, string> = {
	dairy: 'Ten cheese wheels and four churns',
	farm: 'Eight crates of eggs and four churns',
	goats: 'Ten goats',
	eggs: 'Twelve crates of eggs',
	churns: 'Twelve milk churns',
	timber: 'Eleven logs',
	milk: '900 litres of milk',
	market: 'Eighteen cheese wheels',
	feast: 'Eight cheese wheels and six churns',
	ark: 'Five goats, six cheese wheels and three churns',
};

const HOURS: Record<string, string> = {
	dawn: 'At dawn',
	day: 'By day',
	evening: 'In the evening',
	dusk: 'At dusk',
	night: 'At night',
};

function sky(h: Haul): string {
	const weather = h.rain ? 'in the rain' : h.snowfall ? 'in falling snow' : h.look === 'winter' ? 'on snow' : 'dry';
	return `${HOURS[h.hour] ?? h.hour}, ${weather}`;
}

export const clock = (seconds: number) =>
	`${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** A haul as the sheet shows it: words for the lines and the road for the drawing. */
export interface Entry extends Road {
	name: string;
	place: string;
	region: number;
	regionName: string;
	grade: number;
	load: string;
	sky: string;
	climb: number;
	gold: string;
}

export const ENTRIES: Entry[] = HAULS.map((h) => ({
	name: h.name,
	place: h.place,
	region: h.region,
	regionName: h.regionName,
	grade: h.grade,
	load: LOADS[h.load] ?? h.load,
	sky: sky(h),
	climb: Math.round(h.climb),
	gold: clock(h.par),
	length: h.length,
	heights: h.profile.map(([, y]) => (y == null ? null : Math.round(y * 10) / 10)),
	hazards: h.hazards,
}));

export const REGIONS = [...new Set(ENTRIES.map((e) => e.region))].map((region) => ({
	region,
	name: ENTRIES.find((e) => e.region === region)?.regionName ?? '',
	hauls: ENTRIES.map((entry, index) => ({ entry, index })).filter(({ entry }) => entry.region === region),
}));
