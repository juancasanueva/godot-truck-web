/** Everything the page says about the game that is not a haul. The facts are from the game's README and release notes. */

export const REPO = 'https://github.com/juancasanueva/godot-truck';

/** The release the page offers. Its file names carry the version, so check the sizes when you change it. */
export const VERSION = '1.0.0';
export const RELEASE = `${REPO}/releases/tag/v${VERSION}`;
const file = (name: string) => `${REPO}/releases/download/v${VERSION}/${name}`;
export const SUMS = file('SHA256SUMS.txt');

/** The game on the App Store. The size and the oldest devices are from its listing, and change with its own updates. */
export const APP_STORE = {
	system: 'iPhone and iPad',
	href: 'https://apps.apple.com/app/id6852747388',
	size: 'App Store, 520 MB',
	needs: 'For iPhone XS, XR and newer, and iPads with an A12 chip or newer. Needs iOS or iPadOS 15 or later.',
};

export const DOWNLOADS = [
	{
		system: 'Windows',
		href: file(`Runaway-Rind-v${VERSION}-windows-x86_64.zip`),
		size: 'ZIP, 312 MB',
		needs: 'For 64-bit Windows (x64).',
		start: 'Runaway-Rind.exe',
		note: 'The build is unsigned, so Windows may show a warning.',
	},
	{
		system: 'macOS',
		href: file(`Runaway-Rind-v${VERSION}-macos-universal.zip`),
		size: 'ZIP, 332 MB',
		needs: 'For macOS 13 or later on Apple Silicon, 11 or later on Intel.',
		start: 'Runaway Rind.app',
		note: 'Signed, and notarized by Apple.',
	},
	{
		system: 'Linux',
		href: file(`Runaway-Rind-v${VERSION}-linux-x86_64.tar.gz`),
		size: 'TAR.GZ, 305 MB',
		needs: 'For 64-bit Linux (x86_64).',
		start: './Runaway-Rind.x86_64',
		note: '',
	},
];

export const NAME = 'Runaway Rind';
export const LINE =
	'Haul cheese, eggs, live goats, long logs and an open vat of milk over the Alps in a tired dairy truck. Nothing is tied down.';

export const LANDING = [
	{
		shot: 'jump-1.jpg',
		alt: 'The truck at the top of a hill, about to leave the road.',
		text: 'Take the foot off the gas at the top of the hill.',
	},
	{
		shot: 'jump-2.jpg',
		alt: 'The truck in the air with all four wheels off the ground.',
		text: 'The truck follows the curve of its flight. Lean it until it lies like the slope it is going to land on.',
	},
	{
		shot: 'jump-3.jpg',
		alt: 'The truck coming down on the slope behind the hill.',
		text: 'Give gas again when the wheels are down.',
	},
];

export const LOADS = [
	{
		key: 'dairy',
		name: 'Cheese and churns',
		note: 'Ten wheels, four churns',
		alt: 'Wheels of cheese in leaning stacks and milk churns behind them on the bed of the truck.',
		watch: 'Only what falls off is lost.',
	},
	{
		key: 'eggs',
		name: 'Eggs',
		note: 'Twelve crates',
		alt: 'Crates of eggs stacked against the headboard of the truck.',
		watch: 'A hard landing breaks them, even if they stay in the truck.',
	},
	{
		key: 'goats',
		name: 'Goats',
		note: 'Ten of them',
		alt: 'Black and white goats standing on the bed of the truck.',
		watch:
			'Bumps frighten them, and a frightened goat jumps out. The bar under each one shows its fear; drive smoothly and it calms down. They do not like the horn.',
	},
	{
		key: 'timber',
		name: 'Logs',
		note: 'Eleven, over an open tailgate',
		alt: 'Long logs in two layers, sticking out over the open tailgate of the truck.',
		watch:
			'They stick out over the open tailgate, and creep back with every bump and on every climb. The bar under each one shows how far. Take hills with a run-up, and brake gently now and then to send them forward.',
	},
	{
		key: 'milk',
		name: 'Milk',
		note: '900 litres, no lid',
		alt: 'An open vat of milk on the bed of the truck.',
		watch:
			'It leans when you brake, and short waves in the road rock it until it runs over. Let the truck roll over the hills instead of braking. The display shows it as it moves, and the litres that are left.',
	},
];

export const WARNINGS = [
	{ kind: 'logs', name: 'Logs', what: 'Cross them slowly, or the load jumps.' },
	{ kind: 'sag', name: 'Sagging bridge', what: 'Let the truck roll through slowly.' },
	{ kind: 'gap', name: 'Broken bridge', what: 'Reach the speed on the blue plate before the edge.' },
	{ kind: 'ice', name: 'Ice', what: 'Brake before it, not on it.' },
	{ kind: 'mud', name: 'Mud', what: 'Keep your foot down: it holds the wheels back and gives them little grip.' },
	{
		kind: 'wind',
		name: 'Windsock',
		what: 'Gusts cross the bridge. Wait while the windsock stands out, and cross in the lull.',
	},
] as const;

export type HazardKind = (typeof WARNINGS)[number]['kind'];

export const BADGES = [
	{ key: 'full', name: 'Full load' },
	{ key: 'jump', name: 'Long jump' },
	{ key: 'calm', name: 'Calm herd' },
	{ key: 'eggs', name: 'Fresh eggs' },
	{ key: 'milk', name: 'Not a drop' },
	{ key: 'wind', name: 'Head wind' },
	{ key: 'night', name: 'Night shift' },
	{ key: 'winter', name: 'Winter tyres' },
	{ key: 'gold', name: 'Gold standard' },
	{ key: 'flyer', name: 'Frequent flyer' },
	{ key: 'one', name: 'Better than nothing' },
	{ key: 'goats', name: 'Goats at large' },
] as const;

export type BadgeKey = (typeof BADGES)[number]['key'];

/** Words in braces are keys. An empty gamepad column means that there is no button for it. */
export const CONTROLS: [what: string, keyboard: string, gamepad: string][] = [
	['Drive; in the air it lifts the nose', '{→} or {D}', '{RT}'],
	['Brake, reverse; in the air it lowers the nose', '{←} or {A}', '{LT}'],
	['Lean the truck back, forward', '{↑} {↓} or {W} {S}', 'Left stick'],
	['Horn', '{H}', '{B}'],
	['Side or chase camera', '{C}', '{Y}'],
	['Start again', '{R}', '{X}'],
	['Ghost on or off', '{G}', '{LB}'],
	['Skip the slow motion', '{Enter}', '{A}'],
	['Pause', '{Esc} or {P}', '{Start}'],
	['Sound, full screen', '{M}, {F11}', ''],
];

export const TOUCH =
	'Gas and brake are under your right thumb. Leaning the truck and the horn are under your left. Pause, camera, start again and the ghost are in the upper right corner. A keyboard or a gamepad works as well.';
