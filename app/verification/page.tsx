import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Verification from '@/components/screens/Verification';
import PhoneVerification from '@/components/screens/PhoneVerification';

export const metadata: Metadata = { title: 'Verification' };

export default function Page() {
  return <Responsive desktop={<Verification />} phone={<PhoneVerification />} />;
}
