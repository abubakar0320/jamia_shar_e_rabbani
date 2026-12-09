import type { Metadata } from 'next';
import React, { Suspense } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import {
  DR_FAROOQ_ARTICLES,
  DR_FAROOQ_PROFILE,
} from '@/data/drFarooqAliData';
import DrFarooqClient from './DrFarooqClient';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || 'https://jamiashererabbani.com';

export const metadata: Metadata = {
  title:
    'ڈاکٹر پیر ابو احمد فاروق علی ربانی | وائس چانسلر، تعلیمی سفر و تحقیقی مقالات',
  description:
    'ڈاکٹر پیر ابو احمد فاروق علی ربانی صاحب (وائس چانسلر، پرنسپل و ڈین جامعہ شیرِ ربانی، پی ایچ ڈی علومِ اسلامیہ GCUF، اسسٹنٹ پروفیسر NCBA&E لاہور) کا مکمل تعلیمی سفر، اسناد، قیادت اور چار بین الاقوامی تحقیقی مقالات براہِ راست PDF ریڈر کے ساتھ۔',
  keywords: [
    'ڈاکٹر فاروق علی',
    'ڈاکٹر پیر ابو احمد فاروق علی ربانی',
    'وائس چانسلر جامعہ شیر ربانی',
    'Dr. Farooq Ali Vice Chancellor Jamia Sher-e-Rabbani',
    'Dr. Farooq Ali Research Articles PDF',
    'Ph.D. Islamic Studies GCUF',
    'CJSSR 2025 JIBAS HEC Y Category',
  ],
  alternates: {
    canonical: `${siteUrl}/dr-farooq-ali`,
  },
  openGraph: {
    title:
      'ڈاکٹر پیر ابو احمد فاروق علی ربانی | وائس چانسلر جامعہ شیرِ ربانی',
    description:
      'مکمل تعلیمی اسناد، حصولِ علم سے وائس چانسلر تک کا سفر اور ۴ شائع شدہ تحقیقی مقالات براہِ راست آن لائن PDF ریڈر کے ساتھ۔',
    url: `${siteUrl}/dr-farooq-ali`,
    type: 'profile',
    images: [
      {
        url: DR_FAROOQ_PROFILE.vcPortrait,
        width: 1000,
        height: 1200,
        alt: DR_FAROOQ_PROFILE.urduName,
      },
    ],
  },
};

function DrFarooqPageFallback() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50" dir="rtl">
      <Header />
      <main className="flex-1">
        <div className="bg-gradient-to-br from-emerald-950 via-teal-900 to-indigo-950 py-16 border-b-4 border-amber-400">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="h-8 w-80 max-w-full rounded bg-white/15 animate-pulse mb-3" />
            <div className="h-5 w-96 max-w-full rounded bg-white/10 animate-pulse" />
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="h-[60vh] rounded-3xl bg-slate-200/70 animate-pulse" />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function DrFarooqAliPage() {
  const personAndArticlesJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        name: DR_FAROOQ_PROFILE.shortUrduName,
        alternateName: [
          DR_FAROOQ_PROFILE.urduName,
          DR_FAROOQ_PROFILE.englishName,
        ],
        jobTitle:
          'Vice Chancellor, Principal & Dean of Faculty of Islamic Studies',
        sameAs: [DR_FAROOQ_PROFILE.orcidUrl],
        telephone: '+92-314-4081516',
        email: `mailto:${DR_FAROOQ_PROFILE.email}`,
        worksFor: [
          {
            '@type': 'EducationalOrganization',
            name: 'Jamia Sher-e-Rabbani Mananwala',
            url: siteUrl,
          },
          {
            '@type': 'CollegeOrUniversity',
            name: 'National College of Business Administration & Economics (NCBA&E), DHA Campus Lahore',
          },
        ],
        alumniOf: [
          {
            '@type': 'CollegeOrUniversity',
            name: 'Government College University Faisalabad (GCUF)',
          },
          {
            '@type': 'CollegeOrUniversity',
            name: 'Minhaj University Lahore (MUL)',
          },
          {
            '@type': 'CollegeOrUniversity',
            name: 'Allama Iqbal Open University (AIOU)',
          },
          {
            '@type': 'CollegeOrUniversity',
            name: 'University of the Punjab, Lahore',
          },
        ],
      },
      {
        '@type': 'ItemList',
        name: 'Published Research Articles of Dr. Farooq Ali',
        numberOfItems: DR_FAROOQ_ARTICLES.length,
        itemListElement: DR_FAROOQ_ARTICLES.map((art, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: {
            '@type': 'ScholarlyArticle',
            headline: art.title,
            alternativeHeadline: art.urduTitle,
            datePublished: art.year,
            isPartOf: { '@type': 'Periodical', name: art.journal },
            url: `${siteUrl}/dr-farooq-ali?article=${art.slug}#articles-reader`,
            encoding: {
              '@type': 'MediaObject',
              encodingFormat: 'application/pdf',
              contentUrl: `${siteUrl}${art.pdfPath}`,
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(personAndArticlesJsonLd),
        }}
      />
      <Suspense fallback={<DrFarooqPageFallback />}>
        <DrFarooqClient />
      </Suspense>
    </>
  );
}
