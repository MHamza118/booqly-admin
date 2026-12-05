import type { Metadata } from 'next';
import Responsive from '@/components/Responsive';
import Bookings from '@/components/screens/Bookings';
import PhoneBookings from '@/components/screens/PhoneBookings';

export const metadata: Metadata = { title: 'Bookings' };

export default function Page() {
  return <Responsive desktop={<Bookings />} phone={<PhoneBookings />} />;
}
