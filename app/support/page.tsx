import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Support from '@/components/screens/Support';
import PhoneSupport from '@/components/screens/PhoneSupport';

export const metadata: Metadata = { title: 'Support' };

export default function Page() {
  return <Responsive desktop={<Support />} phone={<PhoneSupport />} />;
}
