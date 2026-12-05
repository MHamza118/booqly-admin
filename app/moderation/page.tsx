import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Moderation from '@/components/screens/Moderation';
import PhoneModeration from '@/components/screens/PhoneModeration';

export const metadata: Metadata = { title: 'Moderation' };

export default function Page() {
  return <Responsive desktop={<Moderation />} phone={<PhoneModeration />} />;
}
