import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { SYSTEM_PROMPT } from './chat-system-prompt.ts';
import { getProfile } from './data.ts';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const sources = ['../app', '../components'].flatMap((dir) =>
  readdirSync(new URL(`${dir}/`, import.meta.url), { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.tsx?$/.test(file))
    .map((file) => `${dir}/${file}`)
);

// The number is on the downloadable CVs only: no page, search-engine data or chatbot answer carries it.
test('the website does not publish the phone number', () => {
  assert.ok(sources.length > 20, 'no sources were scanned');
  for (const file of sources) assert.ok(!/\.phone\b|"telephone"|`tel:/.test(read(file)), file);
  assert.ok(!SYSTEM_PROMPT.replace(/[\s-]/g, '').includes(getProfile().phone.replace(/\s/g, '')), 'the chatbot prompt has the number');
});

test('Telegram on the site is the account printed on the CV', () => {
  for (const locale of ['en', 'ru', 'uz']) {
    const { contact } = JSON.parse(read(`../../cv/content/${locale}.json`)) as { contact: { telegram: string } };
    assert.equal(getProfile().telegram, `https://t.me/${contact.telegram.replace(/^@/, '')}`, locale);
  }
});
