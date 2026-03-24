import process from 'node:process';
import test from 'ava';
import chalk, {Chalk, chalkStderr} from '../source/index.js';

chalk.level = 3;
chalkStderr.level = 3;

console.log('TERM:', process.env.TERM || '[none]');
console.log('platform:', process.platform || '[unknown]');

test('don\'t add any styling when called as the base function', t => {
	t.is(chalk('foo'), 'foo');
});

test('support multiple arguments in base function', t => {
	t.is(chalk('hello', 'there'), 'hello there');
});

test('support automatic casting to string', t => {
	t.is(chalk(['hello', 'there']), 'hello,there');
	t.is(chalk(123), '123');

	t.is(chalk.bold(['foo', 'bar']), '\u001B[1mfoo,bar\u001B[22m');
	t.is(chalk.green(98_765), '\u001B[32m98765\u001B[39m');
});

test('style string', t => {
	t.is(chalk.underline('foo'), '\u001B[4mfoo\u001B[24m');
	t.is(chalk.red('foo'), '\u001B[31mfoo\u001B[39m');
	t.is(chalk.bgRed('foo'), '\u001B[41mfoo\u001B[49m');
});

test('support applying multiple styles at once', t => {
	t.is(chalk.red.bgGreen.underline('foo'), '\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39m');
	t.is(chalk.underline.red.bgGreen('foo'), '\u001B[4m\u001B[31m\u001B[42mfoo\u001B[49m\u001B[39m\u001B[24m');
});

test('support nesting styles', t => {
	t.is(
		chalk.red('foo' + chalk.underline.bgBlue('bar') + '!'),
		'\u001B[31mfoo\u001B[4m\u001B[44mbar\u001B[49m\u001B[24m!\u001B[39m',
	);
});

test('support nesting styles of the same type (color, underline, bg)', t => {
	t.is(
		chalk.red('a' + chalk.yellow('b' + chalk.green('c') + 'b') + 'c'),
		'\u001B[31ma\u001B[33mb\u001B[32mc\u001B[39m\u001B[31m\u001B[33mb\u001B[39m\u001B[31mc\u001B[39m',
	);
});

test('reset all styles with `.reset()`', t => {
	t.is(chalk.reset(chalk.red.bgGreen.underline('foo') + 'foo'), '\u001B[0m\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39mfoo\u001B[0m');
});

test('support caching multiple styles', t => {
	const {red, green} = chalk.red;
	const redBold = red.bold;
	const greenBold = green.bold;

	t.not(red('foo'), green('foo'));
	t.not(redBold('bar'), greenBold('bar'));
	t.not(green('baz'), greenBold('baz'));
});

test('alias gray to grey', t => {
	t.is(chalk.grey('foo'), '\u001B[90mfoo\u001B[39m');
});

test('support variable number of arguments', t => {
	t.is(chalk.red('foo', 'bar'), '\u001B[31mfoo bar\u001B[39m');
});

test('support falsy values', t => {
	t.is(chalk.red(0), '\u001B[31m0\u001B[39m');
});

test('don\'t output escape codes if the input is empty', t => {
	t.is(chalk.red(), '');
	t.is(chalk.red.blue.black(), '');
});

test('keep Function.prototype methods', t => {
	t.is(Reflect.apply(chalk.grey, null, ['foo']), '\u001B[90mfoo\u001B[39m');
	t.is(chalk.reset(chalk.red.bgGreen.underline.bind(null)('foo') + 'foo'), '\u001B[0m\u001B[31m\u001B[42m\u001B[4mfoo\u001B[24m\u001B[49m\u001B[39mfoo\u001B[0m');
	t.is(chalk.red.blue.black.call(null), '');
});

test('line breaks should open and close colors', t => {
	t.is(chalk.grey('hello\nworld'), '\u001B[90mhello\u001B[39m\n\u001B[90mworld\u001B[39m');
});

test('line breaks should open and close colors with CRLF', t => {
	t.is(chalk.grey('hello\r\nworld'), '\u001B[90mhello\u001B[39m\r\n\u001B[90mworld\u001B[39m');
});

test('properly convert RGB to 16 colors on basic color terminals', t => {
	t.is(new Chalk({level: 1}).hex('#FF0000')('hello'), '\u001B[91mhello\u001B[39m');
	t.is(new Chalk({level: 1}).bgHex('#FF0000')('hello'), '\u001B[101mhello\u001B[49m');
});

test('properly convert RGB to 256 colors on basic color terminals', t => {
	t.is(new Chalk({level: 2}).hex('#FF0000')('hello'), '\u001B[38;5;196mhello\u001B[39m');
	t.is(new Chalk({level: 2}).bgHex('#FF0000')('hello'), '\u001B[48;5;196mhello\u001B[49m');
	t.is(new Chalk({level: 3}).bgHex('#FF0000')('hello'), '\u001B[48;2;255;0;0mhello\u001B[49m');
});

test('don\'t emit RGB codes if level is 0', t => {
	t.is(new Chalk({level: 0}).hex('#FF0000')('hello'), 'hello');
	t.is(new Chalk({level: 0}).bgHex('#FF0000')('hello'), 'hello');
});

test('supports blackBright color', t => {
	t.is(chalk.blackBright('foo'), '\u001B[90mfoo\u001B[39m');
});

test('sets correct level for chalkStderr and respects it', t => {
	t.is(chalkStderr.level, 3);
	t.is(chalkStderr.red.bold('foo'), '\u001B[31m\u001B[1mfoo\u001B[22m\u001B[39m');
});

test('keeps function prototype methods', t => {
	t.is(chalk.apply(chalk, ['foo']), 'foo');
	t.is(chalk.bind(chalk, 'foo')(), 'foo');
	t.is(chalk.call(chalk, 'foo'), 'foo');
});

// --- rgb / bgRgb color model ---

test('rgb() applies truecolor at level 3', t => {
	t.is(new Chalk({level: 3}).rgb(255, 0, 0)('foo'), '\u001B[38;2;255;0;0mfoo\u001B[39m');
});

test('bgRgb() applies truecolor background at level 3', t => {
	t.is(new Chalk({level: 3}).bgRgb(0, 255, 0)('foo'), '\u001B[48;2;0;255;0mfoo\u001B[49m');
});

test('rgb() downgrades to 256 color at level 2', t => {
	t.is(new Chalk({level: 2}).rgb(255, 0, 0)('foo'), '\u001B[38;5;196mfoo\u001B[39m');
});

test('rgb() downgrades to 16 color at level 1', t => {
	t.is(new Chalk({level: 1}).rgb(255, 0, 0)('foo'), '\u001B[91mfoo\u001B[39m');
});

test('rgb() produces no output at level 0', t => {
	t.is(new Chalk({level: 0}).rgb(255, 0, 0)('foo'), 'foo');
});

// --- ansi256 / bgAnsi256 color model ---

test('ansi256() applies 256 color code', t => {
	t.is(new Chalk({level: 2}).ansi256(196)('foo'), '\u001B[38;5;196mfoo\u001B[39m');
});

test('bgAnsi256() applies 256 background color code', t => {
	t.is(new Chalk({level: 2}).bgAnsi256(196)('foo'), '\u001B[48;5;196mfoo\u001B[49m');
});

test('ansi256() produces no output at level 0', t => {
	t.is(new Chalk({level: 0}).ansi256(196)('foo'), 'foo');
});

// --- untested modifiers ---

test('dim modifier', t => {
	t.is(chalk.dim('foo'), '\u001B[2mfoo\u001B[22m');
});

test('italic modifier', t => {
	t.is(chalk.italic('foo'), '\u001B[3mfoo\u001B[23m');
});

test('overline modifier', t => {
	t.is(chalk.overline('foo'), '\u001B[53mfoo\u001B[55m');
});

test('inverse modifier', t => {
	t.is(chalk.inverse('foo'), '\u001B[7mfoo\u001B[27m');
});

test('hidden modifier', t => {
	t.is(chalk.hidden('foo'), '\u001B[8mfoo\u001B[28m');
});

test('strikethrough modifier', t => {
	t.is(chalk.strikethrough('foo'), '\u001B[9mfoo\u001B[29m');
});

// --- chalkStderr isolation ---

test('chalkStderr level changes do not affect chalk level', t => {
	const originalChalkLevel = chalk.level;
	const originalStderrLevel = chalkStderr.level;

	chalkStderr.level = 1;
	t.is(chalk.level, originalChalkLevel);

	chalkStderr.level = originalStderrLevel;
});

test('chalk level changes do not affect chalkStderr level', t => {
	const originalChalkLevel = chalk.level;
	const originalStderrLevel = chalkStderr.level;

	chalk.level = 1;
	t.is(chalkStderr.level, originalStderrLevel);

	chalk.level = originalChalkLevel;
});

test('chalkStderr visible modifier works', t => {
	const originalLevel = chalkStderr.level;
	chalkStderr.level = 3;
	t.is(chalkStderr.visible.red('foo'), '\u001B[31mfoo\u001B[39m');
	chalkStderr.level = 0;
	t.is(chalkStderr.visible.red('foo'), '');
	chalkStderr.level = originalLevel;
});
