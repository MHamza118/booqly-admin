import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Login from '@/components/screens/Login';
import PhoneLogin from '@/components/screens/PhoneLogin';

export const metadata: Metadata = { title: 'Login' };

export default function Page() {
  return <Responsive desktop={<Login />} phone={<PhoneLogin />} />;
}
