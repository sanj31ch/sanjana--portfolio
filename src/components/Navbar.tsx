import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  brandName: string;
  activeRoute: 'home' | 'admin_login' | 'admin_dashboard';
  onNavigateRoute: (route: 'home' | 'admin_login' | 'admin_dashboard') => void;
  onHireClick: () => void;
}

const NAV_SECTIONS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'services', label: 'Services' },
];

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  activeRoute,
  onNavigateRoute,
  onHireClick,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('about');

  useEffect(() => {
    if (activeRoute !== 'home') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -50% 0px' }
    );

    for (const item of NAV_SECTIONS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [activeRoute]);

  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveSection(sectionId);
    if (activeRoute !== 'home') {
      onNavigateRoute('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-[#05070E]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: SC Mark + Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => handleSectionLink(e, 'top')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-md border border-violet-500/50 bg-[#0B1020] text-xs font-bold bg-gradient-to-br from-blue-400 to-violet-400 bg-clip-text text-transparent">
            SC
          </span>
          <span>{brandName}</span>
        </a>

        {/* Zone 2: Animated Nav Links */}
        {activeRoute === 'home' ? (
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
            {NAV_SECTIONS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => handleSectionLink(e, item.id)}
                  className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-400"
                    />
                  )}
                </a>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:flex items-center text-sm font-medium text-slate-400">
            <span>Admin Portal</span>
          </div>
        )}

        {/* Zone 3: 1 Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          {activeRoute !== 'home' ? (
            <button
              type="button"
              onClick={() => onNavigateRoute('home')}
              className="inline-flex items-center justify-center rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0"
            >
              Back to Website
            </button>
          ) : (
            <button
              type="button"
              onClick={onHireClick}
              className="hidden md:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2 text-sm font-medium text-white hover:from-violet-500 hover:to-blue-500 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              Contact
            </button>
          )}

          {activeRoute === 'home' && (
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/70 text-slate-200 hover:bg-slate-800"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          )}
        </div>
      </div>

      {mobileOpen && activeRoute === 'home' && (
        <div className="md:hidden border-t border-slate-800/80 bg-[#080C18] px-6 py-4">
          <nav className="flex flex-col gap-3 text-sm font-medium text-slate-200">
            {NAV_SECTIONS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => handleSectionLink(e, item.id)}
                className="py-2 hover:text-white"
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onHireClick();
                }}
                className="w-full rounded-lg bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-center text-sm font-medium text-white"
              >
                Contact
              </button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
