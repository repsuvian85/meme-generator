"use client";
import { usePathname } from 'next/navigation';
import { db } from '@/lib/db';
import Navbar from './Navbar';

export default function ConditionalNavbar() {
  const pathname = usePathname();
  const { user, isLoading } = db.useAuth();
  
  // Don't show navbar on sign-in page or if user is not authenticated
  if (pathname === '/signin' || (!isLoading && !user)) {
    return null;
  }

  return <Navbar />;
}
