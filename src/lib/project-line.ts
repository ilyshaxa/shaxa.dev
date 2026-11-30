import type { Project } from './data.ts';

/** The caption under a project in a compact list: company · year · result. */
export function projectLine({ companyName, year, outcome }: Pick<Project, 'companyName' | 'year' | 'outcome'>): string {
  // The result is a sentence in the messages; here it sits mid-line, so its period goes.
  return [companyName, year, outcome?.replace(/\.$/, '')].filter(Boolean).join(' · ');
}
