import { Outlet } from 'react-router-dom';

import { MobileNav } from '../ui/layout/MobileNav';
import { Navbar } from '../ui/layout/Navbar';
import { Footer } from './Footer';

export function AppShell() {
  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <MobileNav />
      <Navbar />

      <div className="mx-auto w-full max-w-[1240px] flex-1 px-4 sm:px-5 md:px-6">
        <main className="min-h-[60vh] py-8 pb-24 sm:py-10 md:py-12 md:pb-12">
          <Outlet />
        </main>
      </div>

      <Footer />
    </div>
  );
}
