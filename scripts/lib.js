'use strict';

function safeSlug(value) {
  return String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 100);
}

function parseMetadata(markdown) {
  const metadata = {};
  const lines = String(markdown).split(/\r?\n/);
  for (const line of lines) {
    const match = line.match(/^([A-Z][A-Z0-9_]*):\s*(.*)$/);
    if (!match) break;
    metadata[match[1]] = match[2].trim();
  }
  return metadata;
}

function renderArticle(topic, summary, now = new Date()) {
  const title = String(summary.title || topic.title).replace(/[\r\n]+/g, ' ').trim();
  const slug = safeSlug(topic.id || title);
  const extract = String(summary.extract || '').trim();
  const sourceUrl = String(summary.content_urls?.desktop?.page || summary.url || '');
  if (!slug || !/^https:\/\/en\.wikipedia\.org\//i.test(sourceUrl)) throw new Error('The encyclopedia response did not contain a valid English Wikipedia source URL.');
  if (extract.split(/\s+/).filter(Boolean).length < 80) throw new Error(`The source summary for ${title} is too short to publish safely.`);
  const excerpt = String(summary.description || extract).replace(/\s+/g, ' ').slice(0, 240);
  const historyUrl = `${sourceUrl.replace(/\?.*$/, '').replace(/#.*$/, '')}?action=history`;
  const tags = Array.isArray(topic.tags) ? topic.tags.join(', ') : 'general knowledge';
  const publishedAt = now.toISOString();
  return `STATUS: published\nSLUG: ${slug}\nTITLE: ${title}\nEXCERPT: ${excerpt}\nTAGS: ${tags}\nSOURCE_URL: ${sourceUrl}\nSOURCE_TITLE: ${title}\nPUBLISHED_AT: ${publishedAt}\nUPDATED_AT: ${publishedAt}\nLICENSE: CC BY-SA 4.0\n\n`
    + `# ${title}\n\n`
    + `## Overview\n\n${extract}\n\n`
    + `## Source and attribution\n\n`
    + `This entry is an automatically prepared, edited summary of the Wikipedia article [${title}](${sourceUrl}). The source and its contributors are credited in the [article history](${historyUrl}). This adaptation is shared under CC BY-SA 4.0, the [Creative Commons Attribution-ShareAlike 4.0 licence](https://creativecommons.org/licenses/by-sa/4.0/).\n`;
}

module.exports = { safeSlug, parseMetadata, renderArticle };