import test from 'ava';
import ansiStyles from '../source/vendor/ansi-styles/index.js';

// --- rgbToAnsi256 ---

test('rgbToAnsi256: grayscale - pure black (< 8)', t => {
	// r === g === b and value < 8 → returns 16
	t.is(ansiStyles.rgbToAnsi256(0, 0, 0), 16);
	t.is(ansiStyles.rgbToAnsi256(5, 5, 5), 16);
});

test('rgbToAnsi256: grayscale - pure white (> 248)', t => {
	// r === g === b and value > 248 → returns 231
	t.is(ansiStyles.rgbToAnsi256(255, 255, 255), 231);
	t.is(ansiStyles.rgbToAnsi256(249, 249, 249), 231);
});

test('rgbToAnsi256: grayscale - mid-range', t => {
	// r === g === b and 8 <= value <= 248 → ramp 232–255
	const result = ansiStyles.rgbToAnsi256(128, 128, 128);
	t.true(result >= 232 && result <= 255);
});

test('rgbToAnsi256: non-grayscale color', t => {
	// r !== g or g !== b → 6×6×6 cube, range 16–231
	const result = ansiStyles.rgbToAnsi256(255, 0, 0);
	t.true(result >= 16 && result <= 231);
});

// --- hexToRgb ---

test('hexToRgb: parses a 6-character hex string', t => {
	t.deepEqual(ansiStyles.hexToRgb('#FF0000'), [255, 0, 0]);
	t.deepEqual(ansiStyles.hexToRgb('#00FF00'), [0, 255, 0]);
	t.deepEqual(ansiStyles.hexToRgb('#0000FF'), [0, 0, 255]);
});

test('hexToRgb: parses a 3-character shorthand hex string', t => {
	t.deepEqual(ansiStyles.hexToRgb('#F00'), [255, 0, 0]);
	t.deepEqual(ansiStyles.hexToRgb('#0F0'), [0, 255, 0]);
	t.deepEqual(ansiStyles.hexToRgb('#00F'), [0, 0, 255]);
});

test('hexToRgb: returns [0, 0, 0] for invalid hex', t => {
	t.deepEqual(ansiStyles.hexToRgb('invalid'), [0, 0, 0]);
	t.deepEqual(ansiStyles.hexToRgb(''), [0, 0, 0]);
});

// --- ansi256ToAnsi ---

test('ansi256ToAnsi: standard colors (code < 8)', t => {
	// code 0 → 30, code 7 → 37
	t.is(ansiStyles.ansi256ToAnsi(0), 30);
	t.is(ansiStyles.ansi256ToAnsi(4), 34);
	t.is(ansiStyles.ansi256ToAnsi(7), 37);
});

test('ansi256ToAnsi: bright colors (8 <= code < 16)', t => {
	// code 8 → 90, code 15 → 97
	t.is(ansiStyles.ansi256ToAnsi(8), 90);
	t.is(ansiStyles.ansi256ToAnsi(11), 93);
	t.is(ansiStyles.ansi256ToAnsi(15), 97);
});

test('ansi256ToAnsi: grayscale ramp (code >= 232)', t => {
	// All grayscale entries map to a valid ANSI code
	const result = ansiStyles.ansi256ToAnsi(232); // near-black gray
	t.true(result >= 30 && result <= 97);
	const resultWhite = ansiStyles.ansi256ToAnsi(255); // near-white gray
	t.true(resultWhite >= 30 && resultWhite <= 97);
});

test('ansi256ToAnsi: 6x6x6 color cube (16 <= code < 232)', t => {
	// Pure black cube entry (code 16) → value === 0 → returns 30
	t.is(ansiStyles.ansi256ToAnsi(16), 30);
	// A bright color in the cube should return a value in the bright range
	const result = ansiStyles.ansi256ToAnsi(196); // bright red in cube
	t.true(result >= 30 && result <= 97);
});
