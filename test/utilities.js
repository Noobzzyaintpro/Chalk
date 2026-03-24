import test from 'ava';
import {stringReplaceAll, stringEncaseCRLFWithFirstIndex} from '../source/utilities.js';

// --- stringReplaceAll ---

test('stringReplaceAll: returns original string when substring not found', t => {
	t.is(stringReplaceAll('hello world', 'xyz', '!'), 'hello world');
});

test('stringReplaceAll: returns original string when input is empty', t => {
	t.is(stringReplaceAll('', 'x', 'y'), '');
});

// stringReplaceAll inserts `replacer` AFTER each occurrence of `substring`
// (used to re-open ANSI codes: it keeps the close code and inserts the re-open after it)

test('stringReplaceAll: inserts replacer after a single occurrence', t => {
	t.is(stringReplaceAll('hello world', 'world', 'there'), 'hello worldthere');
});

test('stringReplaceAll: inserts replacer after multiple occurrences', t => {
	t.is(stringReplaceAll('aXbXcX', 'X', '-'), 'aX-bX-cX-');
});

test('stringReplaceAll: inserts replacer after occurrence at start of string', t => {
	t.is(stringReplaceAll('Xhello', 'X', 'Y'), 'XYhello');
});

test('stringReplaceAll: inserts replacer after occurrence at end of string', t => {
	t.is(stringReplaceAll('helloX', 'X', 'Y'), 'helloXY');
});

test('stringReplaceAll: inserts replacer after adjacent occurrences', t => {
	t.is(stringReplaceAll('XXXX', 'X', '-'), 'X-X-X-X-');
});

test('stringReplaceAll: works with multi-character substring', t => {
	t.is(stringReplaceAll('foobarfoobar', 'foo', 'baz'), 'foobazbarfoobazbar');
});

// --- stringEncaseCRLFWithFirstIndex ---

test('stringEncaseCRLFWithFirstIndex: wraps a single LF', t => {
	const index = 'hello\nworld'.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex('hello\nworld', '[', ']', index),
		'hello[\n]world',
	);
});

test('stringEncaseCRLFWithFirstIndex: wraps a single CRLF', t => {
	const string = 'hello\r\nworld';
	const index = string.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex(string, '[', ']', index),
		'hello[\r\n]world',
	);
});

test('stringEncaseCRLFWithFirstIndex: wraps multiple LF newlines', t => {
	const string = 'a\nb\nc';
	const index = string.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex(string, '[', ']', index),
		'a[\n]b[\n]c',
	);
});

test('stringEncaseCRLFWithFirstIndex: wraps multiple CRLF newlines', t => {
	const string = 'a\r\nb\r\nc';
	const index = string.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex(string, '[', ']', index),
		'a[\r\n]b[\r\n]c',
	);
});

test('stringEncaseCRLFWithFirstIndex: wraps LF at start of string', t => {
	const string = '\nhello';
	const index = string.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex(string, '[', ']', index),
		'[\n]hello',
	);
});

test('stringEncaseCRLFWithFirstIndex: wraps LF at end of string', t => {
	const string = 'hello\n';
	const index = string.indexOf('\n');
	t.is(
		stringEncaseCRLFWithFirstIndex(string, '[', ']', index),
		'hello[\n]',
	);
});
