import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Payments from '@/components/screens/Payments';
import PhonePayments from '@/components/screens/PhonePayments';

export const metadata: Metadata = { title: 'Payments' };

export default function Page() {
  return <Responsive desktop={<Payments />} phone={<PhonePayments />} />;
}
