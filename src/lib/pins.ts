/**
 * The twelve badges as enamel pins, after the game's view/pin.gd. Each picture is SVG markup in a circle of
 * radius 50 around the origin: `m` is its shape, `s` a second colour, `c` what is cut out of it.
 */
import type { BadgeKey } from '../data/game';

const m = '#f4eddd';
const s = '#f0c351';

/** The colour of the enamel. */
export const FACES: Record<BadgeKey, string> = {
	full: '#2b6140',
	jump: '#266ba1',
	calm: '#5c8033',
	eggs: '#b86624',
	milk: '#244f94',
	wind: '#1a6e75',
	night: '#1a214d',
	winter: '#528fb8',
	gold: '#a8211a',
	flyer: '#543d80',
	one: '#66402b',
	goats: '#752b3d',
};

type Point = [number, number];
const n = (v: number) => String(Math.round(v * 10) / 10);
const shape = (points: Point[], fill: string) => `<path fill="${fill}" d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z"/>`;
const box = (x: number, y: number, w: number, h: number, fill: string) => `<path fill="${fill}" d="M${x} ${y}h${w}v${h}h${-w}Z"/>`;
const disc = (x: number, y: number, r: number, fill: string) => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${fill}"/>`;
const stroke = (points: Point[], w: number, tone: string) =>
	`<path fill="none" stroke="${tone}" stroke-width="${w}" d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}"/>`;
const span = (count: number, make: (t: number, i: number) => Point): Point[] =>
	Array.from({ length: count + 1 }, (_, i) => make(i / count, i));
const arc = (x: number, y: number, r: number, from: number, to: number, w: number, tone: string) =>
	stroke(span(14, (t) => [x + r * Math.cos(from + (to - from) * t), y + r * Math.sin(from + (to - from) * t)]), w, tone);
const star = (x: number, y: number, r: number, points: number, waist: number, tone: string) =>
	shape(
		Array.from({ length: points * 2 }, (_, i): Point => {
			const a = -Math.PI / 2 + (i * Math.PI) / points;
			const far = r * (i % 2 ? waist : 1);
			return [x + Math.cos(a) * far, y + Math.sin(a) * far];
		}),
		tone,
	);
const both = (make: (side: number) => string) => make(-1) + make(1);
const { PI, sin, cos } = Math;

const PICTURES: Record<BadgeKey, (c: string) => string> = {
	full: (c) =>
		[-24, 1.5]
			.flatMap((x) => [0, 1, 2].map((row) => box(x, 4 - row * 12.5, 22.5, 10.5, (row + (x > 0 ? 1 : 0)) % 2 ? m : s)))
			.join('') +
		box(-31, 17, 62, 6, m) +
		box(-31, 2, 4, 16, m) +
		box(27, 2, 4, 16, m) +
		[-17, 17].map((x) => disc(x, 27, 6, m) + disc(x, 27, 2.4, c)).join(''),
	jump: (c) =>
		shape(
			[
				...span(24, (t): Point => {
					const x = -34 + 68 * t;
					return [x, 27 - 13 * cos((Math.max(-1, Math.min(1, (x + 12) / 24)) * PI) / 2) ** 2];
				}),
				[24, 34],
				[-24, 34],
			],
			s,
		) +
		`<g transform="translate(3 -8) rotate(-17.2)">` +
		shape([[-24, -5], [3, -5], [3, 5], [-24, 5]], m) +
		shape([[5, -15], [14, -15], [20, -5], [20, 5], [5, 5]], m) +
		shape([[8, -12], [12.6, -12], [16, -5], [8, -5]], c) +
		[-15, 11].map((x) => disc(x, 8, 6.8, c) + disc(x, 8, 5.2, m) + disc(x, 8, 1.9, c)).join('') +
		'</g>',
	calm: (c) =>
		`<g transform="translate(0 -1) scale(1.9)">` +
		both(
			(k) =>
				stroke(span(13, (t): Point => [k * (2.4 + 6.5 * (1 + sin(-PI / 2 + 1.9 * t))), -4 - 10.5 * cos(-PI / 2 + 1.9 * t)]), 3.2, s) +
				shape([[k * 4, -3.4], [k * 14, 0], [k * 12, 2.6], [k * 4, 2]], m),
		) +
		shape([[-5.8, -4.5], [5.8, -4.5], [5.2, 3], [3.4, 11.5], [1.6, 13], [-1.6, 13], [-3.4, 11.5], [-5.2, 3]], m) +
		'</g>' +
		both((k) => arc(k * 5.8, -0.5, 3.3, 0.25, PI - 0.25, 2, c)) +
		arc(0, 15.6, 3.1, 0.35, PI - 0.35, 1.7, c),
	eggs: (c) => {
		const egg = (x: number, y: number, w: number, h: number, tone: string) =>
			shape(span(35, (_, i): Point => {
				const a = (i * PI * 2) / 36;
				return [x + cos(a) * w * (1 + 0.16 * sin(a)), y + sin(a) * h];
			}), tone);
		return (
			[[-15, 3, s] as const, [15, 3, s] as const, [0, 1, m] as const]
				.map(([x, y, tone]) => egg(x, y, 15.5, 21, c) + egg(x, y, 13, 18.5, tone))
				.join('') + arc(0, 1, 9, PI * 1.05, PI * 1.45, 2, c)
		);
	},
	milk: (c) =>
		shape(
			span(39, (_, i): Point => {
				const a = (i * PI * 2) / 40;
				const up = Math.max(-sin(a), 0);
				return [cos(a) * 20 * (1 - up * 0.62), 10 + sin(a) * (sin(a) > 0 ? 20 : 42)];
			}),
			m,
		) + arc(0, 10, 13, PI * 0.62, PI * 1.02, 3.4, c),
	wind: () =>
		stroke([[-23, -26], [-23, 31]], 4, m) +
		[0, 1, 2, 3, 4]
			.map((k) => {
				const [xa, xb] = [-20 + (53 * k) / 5, -20 + (53 * (k + 1)) / 5];
				const [ya, yb] = [-13 + k, -12 + k];
				const [ha, hb] = [12 - 1.3 * k, 12 - 1.3 * (k + 1)];
				return shape([[xa, ya - ha], [xb, yb - hb], [xb, yb + hb], [xa, ya + ha]], k % 2 ? m : s);
			})
			.join('') +
		stroke([[-12, 13], [26, 13]], 3, m) +
		stroke([[-4, 22], [18, 22]], 3, m),
	night: () => {
		const r = 27;
		const bite = 22;
		const far = 13;
		const along = (far * far + r * r - bite * bite) / (2 * far);
		const outer = Math.acos(along / r);
		const inner = Math.atan2(r * sin(outer), along - far);
		const turn = -0.35;
		const from = (a: number, radius: number, off: number): Point => [
			-3 + cos(turn) * off + cos(turn + a) * radius,
			sin(turn) * off + sin(turn + a) * radius,
		];
		return (
			shape(
				[
					...span(32, (t) => from(outer + (PI * 2 - 2 * outer) * t, r, 0)),
					...span(24, (t) => from(PI * 2 - inner + (2 * inner - PI * 2) * t, bite, far)),
				],
				m,
			) +
			star(13, -9, 9.5, 4, 0.3, s) +
			star(26, 7, 6, 4, 0.3, s) +
			star(12, 7, 4.4, 4, 0.3, s)
		);
	},
	winter: () =>
		[0, 1, 2, 3, 4, 5]
			.map(
				(i) =>
					`<g transform="rotate(${i * 60 + 30})">` +
					stroke([[0, 0], [31, 0]], 4, m) +
					[14, 22.5]
						.map((far) => both((k) => {
							const reach = (30 - far) * 0.72;
							return stroke([[far, 0], [far + cos(PI / 3.4) * reach, k * sin(PI / 3.4) * reach]], 3.2, m);
						}))
						.join('') +
					'</g>',
			)
			.join('') + disc(0, 0, 4.5, m),
	gold: () => star(0, 1.5, 32, 5, 0.42, s) + star(0, 1.5, 19, 5, 0.42, m),
	flyer: (c) =>
		both((k) =>
			[0, 1, 2]
				.map((i) => {
					const y = -9 + i * 9.5;
					const tip: Point = [k * (38 - i * 7.5), y - 10 + i * 3];
					const mix = (to: Point, t: number, dy: number): Point => [tip[0] + (to[0] - tip[0]) * t, tip[1] + (to[1] - tip[1]) * t + dy];
					return shape([[k * 9, y - 3.5], mix([k * 9, y - 3.5], 0.35, -3.5), tip, mix([k * 9, y + 4], 0.3, 3.5), [k * 9, y + 4]], m);
				})
				.join(''),
		) +
		disc(0, 0, 16.5, c) +
		disc(0, 0, 14, s) +
		disc(0, 0, 8, c) +
		[0, 1, 2, 3, 4].map((i) => disc(cos((i * PI * 2) / 5 - PI / 2) * 5, sin((i * PI * 2) / 5 - PI / 2) * 5, 1.5, m)).join(''),
	one: (c) =>
		shape([[1, 1], ...span(36, (t): Point => {
			const a = 0.05 + (PI * 2 - 0.9) * t;
			return [cos(a) * 25, 2 + sin(a) * 25];
		})], s) +
		[[-10, -7, 4.6], [-5, 11, 5.6], [9, 13, 3.4], [3, -13, 3.2], [-17, 7, 2.6]].map(([x = 0, y = 0, r = 0]) => disc(x, y, r, c)).join(''),
	goats: () =>
		[[-20, 20, 0.8], [-10, -7, 1], [17, 1, 1], [19, -23, 0.7]]
			.map(
				([x, y, k]) =>
					`<g transform="translate(${x} ${y}) rotate(24) scale(${k})">` +
					both((side) => shape(([[2.6, -14], [6.5, -10.5], [9.6, -3], [10.2, 4], [8.4, 9.5], [5, 11], [2.4, 8.5], [1.8, 0]] as Point[]).map(([px, py]): Point => [px * side, py]), m)) +
					'</g>',
			)
			.join(''),
};

export const picture = (key: BadgeKey) => PICTURES[key](FACES[key]);
