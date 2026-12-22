import assert from 'node:assert/strict';
import { isSprCorrect, parseSprNumber } from '../src/utils/sprGrade.js';

// parseSprNumber
assert.equal(parseSprNumber('403'), 403);
assert.equal(parseSprNumber('1,200'), 1200);
assert.equal(parseSprNumber('.5'), 0.5);
assert.equal(parseSprNumber('0.75'), 0.75);
assert.equal(parseSprNumber('−3'), -3);
assert.equal(parseSprNumber('3/4'), 0.75);
assert.equal(parseSprNumber('-5/2'), -2.5);
assert.equal(parseSprNumber(' 1 / 2 '), 0.5);
assert.equal(parseSprNumber('1/0'), null);
assert.equal(parseSprNumber('1/2/3'), null);
assert.equal(parseSprNumber('abc'), null);
assert.equal(parseSprNumber(''), null);
assert.equal(parseSprNumber(null), null);

// isSprCorrect
assert.equal(isSprCorrect('403', ['403']), true);
assert.equal(isSprCorrect('1,200', ['1200']), true);
assert.equal(isSprCorrect('.5', ['0.5']), true);
assert.equal(isSprCorrect('1/2', ['0.5']), true);
assert.equal(isSprCorrect('0.5', ['1/2']), true);
assert.equal(isSprCorrect('-1/4', ['-0.25']), true);
assert.equal(isSprCorrect('−3', ['-3']), true);
assert.equal(isSprCorrect('0.3333333', ['1/3']), true);
assert.equal(isSprCorrect('0.33', ['1/3']), false);
assert.equal(isSprCorrect('0.33', ['1/3'], 0.005), true);
assert.equal(isSprCorrect('', ['0']), false);
assert.equal(isSprCorrect('   ', ['0']), false);
assert.equal(isSprCorrect('1/0', ['0']), false);
assert.equal(isSprCorrect('abc', ['1']), false);

console.log('SPR OK');
