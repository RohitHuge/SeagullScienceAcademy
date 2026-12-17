import React, { useState, useEffect } from 'react';
import { Bars3Icon, XMarkIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isMobileMenuOpen]);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About', href: '/about' },
    { name: 'Courses', href: '/courses' },
    { name: 'Mentors', href: '/mentors' },
    { name: 'Achievements', href: '/achievements' },
    { name: 'Gallery', href: '/gallery' },
    { name: 'Contact', href: '/contact' }
  ];

  return (
    <>
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-grape text-white px-4 py-2 rounded-md z-50 focus:ring-2 focus:ring-african_violet"
      >
        Skip to content
      </a>

      <header
        className={`fixed top-0 left-0 right-0 z-[55] transition-all duration-200 ease-out ${
          isScrolled ? 'bg-grape/95 backdrop-blur-sm shadow-lg' : 'bg-grape'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex-shrink-0">
              <a
                href="/"
                className="flex items-center text-white font-display font-bold text-base min-[400px]:text-lg sm:text-xl hover:opacity-90 transition-opacity focus:outline-none focus:ring-2 focus:ring-african_violet rounded"
              >
                <img src="/logo.png" alt="Seagull Science Academy Logo" className="h-9 w-9 mr-2 flex-shrink-0" />
                Seagull Science Academy
              </a>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden lg:block">
              <div className="ml-4 xl:ml-6 flex items-baseline space-x-3 xl:space-x-6">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    className="text-white/90 hover:text-white px-2 py-2 text-base font-semibold relative group transition-all duration-200 ease-out focus:outline-none focus:ring-2 focus:ring-african_violet rounded"
                  >
                    {link.name}
                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-white transition-all duration-200 ease-out group-hover:w-full"></span>
                  </a>
                ))}
              </div>
            </nav>

            {/* CTA Button */}
            <div className="hidden lg:block">
              <a
                href="/courses"
                className="bg-white text-grape hover:bg-gray-100 focus:ring-2 focus:ring-african_violet px-4 py-2 rounded-md text-sm font-medium transition-all duration-200 ease-out transform hover:scale-105 active:scale-95"
              >
                Apply Now
              </a>
            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="text-white hover:bg-white/10 p-2.5 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-african_violet"
                aria-expanded={isMobileMenuOpen}
                aria-label="Toggle mobile menu"
              >
                {isMobileMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div
          className={`lg:hidden transition-all duration-300 ease-out overflow-hidden ${
            isMobileMenuOpen ? 'max-h-[calc(100vh-4rem)] overflow-y-auto opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-2 pt-2 pb-3 space-y-1 bg-eminence">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-white hover:bg-white/10 block px-3 py-3 rounded-md text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-african_violet"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </a>
            ))}
            <div className="pt-4">
              <a
                href="/courses"
                className="bg-white text-grape hover:bg-gray-100 block px-3 py-3 rounded-md text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-african_violet"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Browse Courses
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Spacer for fixed header */}
      <div className="h-16"></div>
    </>
  );
};

export default Header;
