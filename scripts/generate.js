#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { parseMetadata, renderArticle } = require('./lib');

const ROOT = path.join(__dirname, '..');
const TOPICS = require('../topics.json');
const ARTICLE_DIR = path.join(ROOT, 'content', 'articles');
const STATE_FILE = path.join(ROOT, '.state', 'cursor.json');
const USER_AGENT = 'Tukuk-WikiBot/1.0 (https://github.com/tukuk/tukuk-wiki; mailto:contact@tukuk.org)';

async function fetchSummary(topic) {
  const title = String(topic.title || '').replace(/ /g, '_');
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' }, signal: controller.signal });
    if (!response.ok) throw new Error(`Wikipedia returned HTTP ${response.status} for ${topic.title}`);
    return await response.json();
  } finally {
    clearTimeout(timer);
  }
}

function readState() {
  try {
    const state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
    if (state.version === 1 && Number.isInteger(state.nextTopic) && state.nextTopic >= 0) return state;
  } catch {}
  return { version: 1, nextTopic: 0 };
}

function writeAtomic(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temporary, content, { encoding: 'utf8', flag: 'wx' });
  fs.renameSync(temporary, file);
}

async function generate({ topicId } = {}) {
  const state = readState();
  const topic = topicId ? TOPICS.find((item) => item.id === topicId) : TOPICS[state.nextTopic % TOPICS.length];
  if (!topic) throw new Error(`Unknown topic id: ${topicId}`);
  const summary = await fetchSummary(topic);
  const markdown = renderArticle(topic, summary);
  const metadata = parseMetadata(markdown);
  const articlePath = path.join(ARTICLE_DIR, `${metadata.SLUG}.md`);
  const existing = fs.existsSync(articlePath);
  writeAtomic(articlePath, markdown);
  if (!topicId) writeAtomic(STATE_FILE, `${JSON.stringify({ version: 1, nextTopic: (state.nextTopic + 1) % TOPICS.length }, null, 2)}\n`);
  console.log(`[wiki] ${existing ? 'updated' : 'created'} ${metadata.SLUG} from ${metadata.SOURCE_URL}`);
  return { articlePath, slug: metadata.SLUG };
}

async function main() {
  const topicArg = process.argv.find((arg) => arg.startsWith('--topic='));
  try {
    await generate({ topicId: topicArg ? topicArg.slice('--topic='.length) : undefined });
  } catch (error) {
    console.error(`[wiki] ${error.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) main();

module.exports = { fetchSummary, readState, generate };