// Run with: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildFtsQuery } from './ftsQuery.ts';

test('returns null when there are no words', () => {
  assert.equal(buildFtsQuery(''), null);
  assert.equal(buildFtsQuery('   '), null);
  assert.equal(buildFtsQuery(',.:()-"\''), null);
});

test('quotes each word and makes the last one a prefix', () => {
  assert.equal(buildFtsQuery('love'), '"love"*');
  assert.equal(buildFtsQuery('love one another'), '"love" "one" "another"*');
});

test('drops punctuation that FTS5 treats as syntax', () => {
  assert.equal(buildFtsQuery('faith, hope'), '"faith" "hope"*');
  assert.equal(buildFtsQuery('John 3:16'), '"John" "3" "16"*');
  assert.equal(buildFtsQuery('(grace)'), '"grace"*');
  assert.equal(buildFtsQuery('well-pleasing'), '"well" "pleasing"*');
  assert.equal(buildFtsQuery('"love one another"'), '"love" "one" "another"*');
});

test('keeps operator words as plain text', () => {
  assert.equal(buildFtsQuery('fear NOT'), '"fear" "NOT"*');
  assert.equal(buildFtsQuery('NEAR OR AND'), '"NEAR" "OR" "AND"*');
});

test('splits apostrophes the way the tokenizer does', () => {
  assert.equal(buildFtsQuery("Lord's"), '"Lord" "s"');
});

test('keeps a one-character last word exact', () => {
  assert.equal(buildFtsQuery('a'), '"a"');
  assert.equal(buildFtsQuery('lo'), '"lo"*');
});

test('caps very long input', () => {
  const q = buildFtsQuery(Array.from({ length: 30 }, (_, i) => `w${i}`).join(' '));
  assert.equal(q.split(' ').length, 12);
});
