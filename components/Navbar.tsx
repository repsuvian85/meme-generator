"use client";
import Link from 'next/link';
import AuthButton from './AuthButton';

export default function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg-panel border-b border-border-color">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo/Brand */}
          <div className="flex items-center gap-8">
            <Link href="/feed" className="text-xl font-bold text-text-primary hover:text-primary transition-colors">
              Meme Generator
            </Link>
            
            {/* Navigation Links */}
            <div className="hidden md:flex items-center gap-4">
              <Link
                href="/editor"
                className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-dark rounded-lg transition-colors"
              >
                Create Meme
              </Link>
              <Link
                href="/feed"
                className="px-3 py-2 text-sm font-medium text-text-secondary hover:text-text-primary hover:bg-bg-dark rounded-lg transition-colors"
              >
                Browse Feed
              </Link>
            </div>
          </div>

          {/* Auth Section */}
          <div className="flex items-center">
            <AuthButton />
          </div>
        </div>
      </div>
    </nav>
  );
}
