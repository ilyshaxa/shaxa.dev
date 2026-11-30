import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { getProfile } from '@/lib/data';

/** The closing "Get in touch" block on Home and About. */
export function ContactCta() {
  const locale = useLocale();
  const t = useTranslations('home.contact');
  const { email } = getProfile();

  return (
    <section className="page-container">
      <h2 className="text-title-1 text-balance">{t('title')}</h2>
      <p className="mt-4 max-w-[34rem] text-body-lg text-muted-foreground text-pretty">
        {t.rich('body', {
          address: email,
          mail: (chunks) => (
            <a href={`mailto:${email}`} className="text-primary underline underline-offset-4">
              {chunks}
            </a>
          ),
        })}
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link href={`/${locale}/contact`}>{t('cta')}</Link>
      </Button>
    </section>
  );
}
