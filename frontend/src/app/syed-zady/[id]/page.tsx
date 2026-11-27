import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SYED_ZADY, getSyedZadaById } from '@/data/syedZadyData';
import SyedZadaDetailClient from './SyedZadaDetailClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return SYED_ZADY.map((syed) => ({ id: syed.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const syed = getSyedZadaById(id);

  if (!syed) {
    return {
      title: 'سید زادہ پروفائل | جامعہ شیرِ ربانی',
    };
  }

  return {
    title: `${syed.name} | سید زادے | جامعہ شیرِ ربانی`,
    description: `${syed.name} (${syed.nameEnglish}) — ولدِ گرامی: ${syed.fatherName} — ${syed.district}۔ ${syed.education}`,
  };
}

export default async function SyedZadaDetailPage({ params }: PageProps) {
  const { id } = await params;
  const currentIndex = SYED_ZADY.findIndex((item) => item.id === id);

  if (currentIndex === -1) {
    notFound();
  }

  const syed = SYED_ZADY[currentIndex];
  const prevSyed = currentIndex > 0 ? SYED_ZADY[currentIndex - 1] : null;
  const nextSyed = currentIndex < SYED_ZADY.length - 1 ? SYED_ZADY[currentIndex + 1] : null;

  return (
    <SyedZadaDetailClient
      syed={syed}
      prevSyed={prevSyed ? { id: prevSyed.id, name: prevSyed.name } : null}
      nextSyed={nextSyed ? { id: nextSyed.id, name: nextSyed.name } : null}
    />
  );
}
