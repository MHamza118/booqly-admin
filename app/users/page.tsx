import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Users from '@/components/screens/Users';
import PhoneUsers from '@/components/screens/PhoneUsers';

export const metadata: Metadata = { title: 'Users' };

export default function Page() {
  return <Responsive desktop={<Users />} phone={<PhoneUsers />} />;
}
