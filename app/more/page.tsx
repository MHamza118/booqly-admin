import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Overview from '@/components/screens/Overview';
import PhoneMore from '@/components/screens/PhoneMore';

export const metadata: Metadata = { title: 'More' };

export default function Page() {
  return <Responsive desktop={<Overview />} phone={<PhoneMore />} />;
}
