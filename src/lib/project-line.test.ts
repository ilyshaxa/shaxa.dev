import assert from 'node:assert/strict';
import { test } from 'node:test';
import { projectLine } from './project-line.ts';

test('a project line reads company, year and result without the closing period', () => {
  assert.equal(
    projectLine({ companyName: 'PraaktisGo', year: '2025', outcome: 'Deployment time down 50%.' }),
    'PraaktisGo · 2025 · Deployment time down 50%'
  );
});

test('a project without a result or a company leaves no stray separator', () => {
  assert.equal(projectLine({ companyName: 'KPI', year: '2025' }), 'KPI · 2025');
  assert.equal(projectLine({ year: '2024' }), '2024');
});
