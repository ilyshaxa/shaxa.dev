'use client';

import { Download } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { languageNames, locales, type Locale } from '@/types/i18n';

interface CvMenuProps {
  /** The trigger, rendered via DropdownMenuTrigger asChild. */
  children: React.ReactNode;
  align?: 'start' | 'center' | 'end';
}

export function CvMenu({ children, align = 'end' }: CvMenuProps) {
  const t = useTranslations('navigation');

  const download = (cvLocale: Locale) => {
    const link = document.createElement('a');
    link.href = `/cv/shaxriyor-jabborov-cv-${cvLocale}.pdf`;
    link.download = `shaxriyor-jabborov-cv-${cvLocale}.pdf`;
    link.click();
    toast.success(t('cvDownloaded', { language: t(`languageNames.${cvLocale}`) }));
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align={align} className="min-w-56">
        <DropdownMenuLabel className="text-muted-foreground font-normal">{t('cvLanguage')}</DropdownMenuLabel>
        {locales.map((code) => (
          <DropdownMenuItem
            key={code}
            onClick={() => download(code)}
            className="min-h-11 cursor-pointer"
          >
            <span lang={code}>{languageNames[code]}</span>
            <span className="text-muted-foreground ml-auto flex items-center gap-1.5 text-xs">
              PDF
              <Download className="size-4" aria-hidden="true" />
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
