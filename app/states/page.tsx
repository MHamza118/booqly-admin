import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import States from '@/components/screens/States';
import PhoneStates from '@/components/screens/PhoneStates';

export const metadata: Metadata = { title: 'States & feedback' };

export default function Page() {
  return <Responsive desktop={<States />} phone={<PhoneStates />} />;
}
