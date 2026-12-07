#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseMetadata } = require('./lib');

const ROOT = path.join(__dirname, '..');
const ARTICLE_DIR = path.join(ROOT, 'content', 'articles');
const OUTPUT = path.join(ROOT, 'catalog.json');

function buildCatalog() {
  const articles = fs.readdirSync(ARTICLE_DIR)
    .filter((name) => name.endsWith('.md'))
    .sort()
    .slice(0, 500)
    .map((filename) => {
      const metadata = parseMetadata(fs.readFileSync(path.join(ARTICLE_DIR, filename), 'utf8'));
      return {
        slug: metadata.SLUG,
        title: metadata.TITLE,
        excerpt: metadata.EXCERPT,
        tags: (metadata.TAGS || '').split(',').map((tag) => tag.trim()).filter(Boolean),
        sourceUrl: metadata.SOURCE_URL,
        updatedAt: metadata.UPDATED_AT || metadata.PUBLISHED_AT || null,
      };
    })
    .filter((article) => article.slug && article.title && /^https:\/\//i.test(article.sourceUrl));
  const catalog = { version: 1, generatedAt: new Date().toISOString(), articles };
  fs.writeFileSync(OUTPUT, `${JSON.stringify(catalog, null, 2)}\n`);
  console.log(`[wiki] catalog contains ${articles.length} published articles`);
  return catalog;
}

if (require.main === module) buildCatalog();

module.exports = { buildCatalog };