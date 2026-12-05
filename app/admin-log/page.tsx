import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import AdminLog from '@/components/screens/AdminLog';
import PhoneAdminLog from '@/components/screens/PhoneAdminLog';

export const metadata: Metadata = { title: 'Admin log' };

export default function Page() {
  return <Responsive desktop={<AdminLog />} phone={<PhoneAdminLog />} />;
}
