import FaqPageClient from '@/components/FaqPageClient';
import { getAllFaqItems, answerToPlainText } from '@/lib/faq/faqContent';

export const metadata = {
  title: 'FAQ',
  description:
    "Les questions des (grands) curieux : location de jeux et d'articles de puériculture de 0 à 10 ans et plus, sans engagement, avec un point toutes les 3 semaines. Tarifs, hygiène, livraison, retours et cartes cadeau.",
  alternates: { canonical: '/faq' },
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: getAllFaqItems().map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answerToPlainText(item.blocks),
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <FaqPageClient />
    </>
  );
}
