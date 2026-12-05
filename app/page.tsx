import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Overview from '@/components/screens/Overview';
import PhoneOverview from '@/components/screens/PhoneOverview';

export const metadata: Metadata = { title: 'Overview' };

export default function Page() {
  return <Responsive desktop={<Overview />} phone={<PhoneOverview />} />;
}
