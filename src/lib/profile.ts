/**
 * The road of a haul as a drawing. Runs on the server for the first haul and in the browser for the others,
 * so it only makes numbers and path strings.
 *
 * The drawing is a stretched box of WIDE by TALL units: its real shape is up to the style sheet.
 */
import type { HazardKind } from '../data/game';

export interface Hazard {
	kind: HazardKind;
	from: number;
	to: number;
}

export interface Road {
	length: number;
	/** Height in metres every STEP metres, the last one at the very end; null where the deck is missing. */
	heights: (number | null)[];
	hazards: Hazard[];
}

export const STEP = 2;
export const WIDE = 1000;
export const TALL = 100;
/** Room left and right of the road, as a share of the width. */
export const BEFORE = 0.08;
export const AFTER = 0.06;
/** Every haul is drawn to the same height scale: this many metres fill the band between TOP and LOW. */
export const SPAN = 40;
const TOP = 34;
const LOW = 84;
const PER_METRE = (LOW - TOP) / SPAN;

const round = (n: number) => Math.round(n * 100) / 100;

/** Heights as steps in decimetres, a third of the size of the plain numbers. A hole is an empty step. */
export function pack(heights: (number | null)[]): string {
	let last = 0;
	return heights
		.map((h) => {
			if (h == null) return '';
			const now = Math.round(h * 10);
			const step = now - last;
			last = now;
			return step;
		})
		.join(' ');
}

export function unpack(steps: string): (number | null)[] {
	let last = 0;
	return steps.split(' ').map((step) => (step === '' ? null : (last += Number(step)) / 10));
}

/** The heights with the holes bridged, for the truck and for finding the middle. */
export function bridged(heights: (number | null)[]): number[] {
	const out: number[] = [];
	for (let i = 0; i < heights.length; i++) {
		const here = heights[i];
		if (here != null) {
			out.push(here);
			continue;
		}
		let next = i;
		while (next < heights.length && heights[next] == null) next++;
		const before = out[i - 1] ?? heights[next] ?? 0;
		const after = heights[next] ?? before;
		out.push(before + (after - before) / (next - i + 1));
	}
	return out;
}

export class Drawing {
	readonly whole: number[];
	private readonly middle: number;

	constructor(readonly road: Road) {
		this.whole = bridged(road.heights);
		this.middle = (Math.max(...this.whole) + Math.min(...this.whole)) / 2;
	}

	/** Metres along the road to units across. */
	x(metres: number): number {
		return (BEFORE + (metres / this.road.length) * (1 - BEFORE - AFTER)) * WIDE;
	}

	/** Metres of height to units down. */
	y(height: number): number {
		return (TOP + LOW) / 2 + (this.middle - height) * PER_METRE;
	}

	height(metres: number): number {
		const at = Math.min(Math.max(metres / STEP, 0), this.whole.length - 1);
		const i = Math.floor(at);
		const a = this.whole[i] ?? 0;
		return a + ((this.whole[i + 1] ?? a) - a) * (at - i);
	}

	private at(i: number): number {
		return i === this.whole.length - 1 ? this.road.length : i * STEP;
	}

	/** The driving surface from edge to edge, broken where the deck is missing. */
	line(): string {
		let d = `M0 ${round(this.y(this.whole[0] ?? 0))}`;
		let pen = true;
		this.road.heights.forEach((h, i) => {
			if (h == null) {
				pen = false;
				return;
			}
			d += `${pen ? 'L' : 'M'}${round(this.x(this.at(i)))} ${round(this.y(h))}`;
			pen = true;
		});
		return `${d}H${WIDE}`;
	}

	/** The ground under it, from edge to edge, with a notch under every hole. */
	ground(): string {
		const { heights } = this.road;
		let d = `M0 ${TALL}V${round(this.y(this.whole[0] ?? 0))}`;
		heights.forEach((h, i) => {
			if (h != null) {
				d += `L${round(this.x(this.at(i)))} ${round(this.y(h))}`;
				return;
			}
			const x0 = round(this.x(this.at(i - 1)));
			const x1 = round(this.x(this.at(i + 1)));
			if (heights[i - 1] != null) d += `L${x0} ${round(this.y(this.whole[i] ?? 0) + 11)}`;
			if (heights[i + 1] != null) d += `L${x1} ${round(this.y(this.whole[i] ?? 0) + 11)}`;
		});
		return `${d}H${WIDE}V${TALL}Z`;
	}

	/** The posts that hold up a bridge that sags or stands in the wind. */
	posts(): string {
		let d = '';
		for (const { kind, from, to } of this.road.hazards) {
			if (kind !== 'sag' && kind !== 'wind') continue;
			for (let k = 1; k < 5; k++) {
				const at = from + ((to - from) * k) / 5;
				d += `M${round(this.x(at))} ${round(this.y(this.height(at)))}v7`;
			}
		}
		return d;
	}

	/** Every hundred metres, and where on the drawing. */
	ticks(): { metres: number; left: number }[] {
		const out = [];
		for (let metres = 0; metres < this.road.length - 25; metres += 100) {
			out.push({ metres, left: round(this.x(metres) / (WIDE / 100)) });
		}
		return out;
	}

	/** Where the warning signs stand, in percent of the drawing. */
	signs(): { kind: HazardKind; left: number; top: number }[] {
		// A bridge in the wind sags as well. Two signs in one place would only hide each other.
		const windy = this.road.hazards.filter(({ kind }) => kind === 'wind').map(({ from }) => from);
		const shown = this.road.hazards.filter(({ kind, from }) => kind === 'wind' || !windy.includes(from));
		return shown.map(({ kind, from }) => ({
			kind,
			left: round(this.x(from) / (WIDE / 100)),
			top: round((this.y(this.height(from)) / TALL) * 100),
		}));
	}

	/** How many times higher than long the road is drawn in a box of this many pixels. */
	stretch(wide: number, tall: number): number {
		const down = (PER_METRE / TALL) * tall;
		const across = (wide * (1 - BEFORE - AFTER)) / this.road.length;
		return down / across;
	}

	/**
	 * Where a truck stands whose wheels are `base` pixels apart, in a box of the given size. The truck is drawn
	 * far larger than the road, so it lies on the hilltops between its wheels instead of sinking into them.
	 */
	stand(metres: number, wide: number, tall: number, base: number): { x: number; y: number; turn: number } {
		const px = (m: number) => (this.x(m) / WIDE) * wide;
		const py = (m: number) => (this.y(this.height(m)) / TALL) * tall;
		const reach = (base / 2 / (wide * (1 - BEFORE - AFTER))) * this.road.length;
		const back = py(metres - reach);
		const front = py(metres + reach);
		let up = 0;
		for (let k = 1; k < 12; k++) {
			const t = k / 12;
			up = Math.max(up, back + (front - back) * t - py(metres - reach + 2 * reach * t));
		}
		return { x: px(metres), y: (back + front) / 2 - up * 0.7, turn: Math.atan2(front - back, base) };
	}
}

/** A tiny drawing of the whole road for a sign, 100 by 20 units, to the same height scale for every haul. */
export function thumbnail(road: Road): string {
	const whole = bridged(road.heights);
	const middle = (Math.max(...whole) + Math.min(...whole)) / 2;
	return whole
		.filter((_, i) => i % 2 === 0 || i === whole.length - 1)
		.map((h, i, all) => `${i ? 'L' : 'M'}${round((i / (all.length - 1)) * 100)} ${round(10 + (middle - h) * (24 / SPAN))}`)
		.join('');
}
