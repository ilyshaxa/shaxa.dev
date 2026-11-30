import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { test } from 'node:test';
import { CERTIFICATIONS_ANCHOR, groupByIssuer, openIssuers } from './certification-groups.ts';
import { getProfile, type Certification } from './data.ts';

const certificate = (slug: string, issuer: string): Certification => ({ slug, title: slug, issuer, issued: '2026-01-01' });
const mixed = [certificate('a', 'KodeKloud'), certificate('b', 'AWS'), certificate('c', 'KodeKloud')];

test('certificates are grouped by issuer, keeping the order of the data', () => {
  const groups = groupByIssuer(mixed);
  assert.deepEqual(
    groups.map(({ issuer, items }) => [issuer, items.map((item) => item.slug)]),
    [['KodeKloud', ['a', 'c']], ['AWS', ['b']]]
  );
});

test('a single issuer starts open, so the section never shows one closed row', () => {
  assert.deepEqual(openIssuers(groupByIssuer([mixed[0], mixed[2]]), ''), ['KodeKloud']);
});

test('two or more issuers start closed', () => {
  assert.deepEqual(openIssuers(groupByIssuer(mixed), ''), []);
  assert.deepEqual(openIssuers(groupByIssuer(mixed), '#stack'), []);
});

test('arriving through the certificates link opens every group', () => {
  assert.equal(CERTIFICATIONS_ANCHOR, '#certifications');
  assert.deepEqual(openIssuers(groupByIssuer(mixed), CERTIFICATIONS_ANCHOR), ['KodeKloud', 'AWS']);
});

test('a known issuer gets its logo and an unknown one gets none', () => {
  const [kodekloud, aws] = groupByIssuer(mixed);
  assert.equal(kodekloud.logo, '/images/issuers/kodekloud.png');
  assert.equal(aws.logo, undefined);
});

test('every issuer logo on the page is a file that exists', () => {
  for (const { issuer, logo } of groupByIssuer(getProfile().certifications)) {
    if (logo) assert.ok(existsSync(new URL(`../../public${logo}`, import.meta.url)), `${issuer}: ${logo} is missing`);
  }
});
