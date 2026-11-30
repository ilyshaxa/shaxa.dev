'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Award } from 'lucide-react';
import { useMessages, useTranslations } from 'next-intl';
import { GroupedListItem } from '@/components/grouped-list';
import { LogoTile } from '@/components/logo-tile';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { CERTIFICATIONS_ANCHOR, groupByIssuer, openIssuers } from '@/lib/certification-groups';
import type { Certification } from '@/lib/data';

/** Certificates in one collapsible group per issuer. */
export function CertificationList({ certifications }: { certifications: Certification[] }) {
  const t = useTranslations('about');
  // Month names come from the messages: Chromium has none for Uzbek, so Intl would print "2026 M09".
  const months = (useMessages() as unknown as { about: { months: string[] } }).about.months;
  const groups = useMemo(() => groupByIssuer(certifications), [certifications]);
  // The server never sees the hash, so it is read after mounting.
  const [open, setOpen] = useState(() => openIssuers(groups, ''));
  // 'YYYY-MM', the same shape as a certificate's `expires`.
  const today = new Date().toISOString().slice(0, 7);

  useEffect(() => {
    const openFromLink = () => {
      if (window.location.hash === CERTIFICATIONS_ANCHOR) setOpen(openIssuers(groups, window.location.hash));
    };
    openFromLink();
    window.addEventListener('hashchange', openFromLink);
    return () => window.removeEventListener('hashchange', openFromLink);
  }, [groups]);

  return (
    <Accordion
      type="multiple"
      value={open}
      onValueChange={setOpen}
      className="overflow-hidden rounded-lg bg-secondary contrast-more:border contrast-more:border-foreground/40"
    >
      {groups.map(({ issuer, logo, items }) => (
        <AccordionItem key={issuer} value={issuer}>
          <AccordionTrigger className="min-h-14 items-center rounded-none px-5 py-3 text-body font-normal hover:bg-black/[0.02] hover:no-underline focus-visible:ring-0 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:bg-black/[0.05] dark:hover:bg-white/[0.03] dark:active:bg-white/[0.07]">
            <LogoTile>
              {logo ? (
                <Image src={logo} alt="" width={28} height={28} className="size-7 object-contain" />
              ) : (
                <Award className="size-5 text-muted-foreground" aria-hidden />
              )}
            </LogoTile>
            <span className="flex-1 text-headline">{issuer}</span>
            <span className="text-caption text-muted-foreground">{t('certificateCount', { count: items.length })}</span>
          </AccordionTrigger>
          <AccordionContent className="p-0">
            <ul role="list" className="border-t border-border">
              {items.map(({ slug, title, issued, expires, result, url }) => (
                <GroupedListItem
                  key={slug}
                  title={title}
                  subtitle={
                    [result, expires && expires <= today && t('certificationExpired', { year: expires.slice(0, 4) })]
                      .filter(Boolean)
                      .join(' · ') || undefined
                  }
                  trailing={<span className="text-caption">{`${months[Number(issued.slice(5, 7)) - 1]} ${issued.slice(0, 4)}`}</span>}
                  href={url}
                />
              ))}
            </ul>
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
