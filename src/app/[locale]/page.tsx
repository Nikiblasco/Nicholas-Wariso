import { setRequestLocale } from 'next-intl/server';
import { Hero } from '@/components/sections/Hero';
import { SelectedWork } from '@/components/sections/SelectedWork';
import { Services } from '@/components/sections/Services';
import { Process } from '@/components/sections/Process';
import { Stack } from '@/components/sections/Stack';
import { Testimonials } from '@/components/sections/Testimonials';
import { ClosingCta } from '@/components/sections/ClosingCta';
import { Faq } from '@/components/sections/Faq';

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  return (
    <>
      <Hero locale={locale} />
      <SelectedWork locale={locale} />
      <Services locale={locale} />
      <Process locale={locale} />
      <Stack locale={locale} />
      <Testimonials locale={locale} />
      <Faq locale={locale} />
      <ClosingCta locale={locale} />
    </>
  );
}
