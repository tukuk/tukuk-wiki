'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseMetadata, renderArticle, safeSlug } = require('../scripts/lib');

test('generated article has a stable safe slug, source citation and share-alike attribution', () => {
  const extract = Array.from({ length: 20 }, (_, i) => `Fact ${i + 1} describes the subject, its history, context and relationship to other knowledge.`).join(' ');
  const markdown = renderArticle({ id: 'solar-system', tags: ['astronomy'] }, {
    title: 'Solar System',
    description: 'Our planetary system.',
    extract,
    content_urls: { desktop: { page: 'https://en.wikipedia.org/wiki/Solar_System' } },
  }, new Date('2026-01-01T00:00:00.000Z'));
  const metadata = parseMetadata(markdown);
  assert.equal(metadata.STATUS, 'published');
  assert.equal(metadata.SLUG, 'solar-system');
  assert.match(markdown, /https:\/\/en\.wikipedia\.org\/wiki\/Solar_System/);
  assert.match(markdown, /CC BY-SA 4\.0/);
  assert.equal(safeSlug('Solar System'), 'solar-system');
});

test('generator refuses short or non-Wikipedia source material', () => {
  assert.throws(() => renderArticle({ id: 'bad' }, {
    title: 'Bad', extract: 'Short text.', content_urls: { desktop: { page: 'https://example.org/article' } },
  }), /valid English Wikipedia source URL/);
});