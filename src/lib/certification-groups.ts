import type { Certification } from './data.ts';

/** The CV links to /about#certifications ("All certificates"). */
export const CERTIFICATIONS_ANCHOR = '#certifications';

/** Square marks under public/; an issuer without one gets a generic icon. */
const issuerLogos: Record<string, string> = {
  KodeKloud: '/images/issuers/kodekloud.png',
};

export interface CertificationGroup {
  issuer: string;
  logo?: string;
  items: Certification[];
}

/** One group per issuer; groups and the certificates inside them keep the order of the data. */
export function groupByIssuer(certifications: Certification[]): CertificationGroup[] {
  const groups = new Map<string, Certification[]>();
  for (const certification of certifications) {
    const items = groups.get(certification.issuer);
    if (items) items.push(certification);
    else groups.set(certification.issuer, [certification]);
  }
  return [...groups].map(([issuer, items]) => ({ issuer, logo: issuerLogos[issuer], items }));
}

/** The issuers whose groups start open: a lone group, or all of them for a visitor following the certificates link. */
export function openIssuers(groups: CertificationGroup[], hash: string): string[] {
  return groups.length < 2 || hash === CERTIFICATIONS_ANCHOR ? groups.map((group) => group.issuer) : [];
}
