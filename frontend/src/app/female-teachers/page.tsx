import type { Metadata } from 'next';
import FemaleTeachersClient from './FemaleTeachersClient';

export const metadata: Metadata = {
  title: 'معلمات و شعبہ بنات (Female Teachers) | جامعہ شیرِ ربانی',
  description:
    'جامعہ شیرِ ربانی مانانوالہ شعبہ بنات کی پرنسپل، ناظمِ تعلیمات، ناظمِ امتحانات اور معزز معلمات کا تعارف۔',
};

export default function FemaleTeachersPage() {
  return <FemaleTeachersClient />;
}
