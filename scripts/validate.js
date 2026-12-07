#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseMetadata } = require('./lib');

const ROOT = path.join(__dirname, '..');
const ARTICLE_DIR = path.join(ROOT, 'content', 'articles');
const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'));
if (catalog.version !== 1 || !Array.isArray(catalog.articles) || catalog.articles.length > 500) throw new Error('Invalid or over-limit catalog.');
for (const article of catalog.articles) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(article.slug)) throw new Error(`Invalid slug: ${article.slug}`);
  const file = path.join(ARTICLE_DIR, `${article.slug}.md`);
  const markdown = fs.readFileSync(file, 'utf8');
  const metadata = parseMetadata(markdown);
  const body = markdown.split(/\r?\n\r?\n/).slice(1).join(' ');
  if (metadata.STATUS !== 'published' || metadata.SLUG !== article.slug || !/^https:\/\/en\.wikipedia\.org\//.test(metadata.SOURCE_URL || '')) throw new Error(`Invalid published metadata: ${article.slug}`);
  if (body.split(/\s+/).filter(Boolean).length < 80 || !/CC BY-SA 4\.0/.test(body)) throw new Error(`Article is too short or missing attribution: ${article.slug}`);
}
console.log(`[wiki] validated ${catalog.articles.length} article(s)`);