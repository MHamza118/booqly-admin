import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Subscriptions from '@/components/screens/Subscriptions';
import PhoneSubscriptions from '@/components/screens/PhoneSubscriptions';

export const metadata: Metadata = { title: 'Subscriptions' };

export default function Page() {
  return <Responsive desktop={<Subscriptions />} phone={<PhoneSubscriptions />} />;
}
