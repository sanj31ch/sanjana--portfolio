import React from 'react';
import { motion } from 'motion/react';
import { ArrowUp, Github, Linkedin, Mail } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/portfolioService';

interface FooterProps {
  profile: SiteProfile;
}

export const Footer: React.FC<FooterProps> = ({ profile }) => {
  const safeGithub = sanitizeExternalUrl(profile.github_url);
  const safeLinkedin = sanitizeExternalUrl(profile.linkedin_url);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-slate-800/80 bg-[#04060C] py-12">
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-display text-lg font-semibold text-white">{profile.name}</p>
            <p className="mt-1 text-sm text-slate-400">{profile.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
              <a href="#about" className="hover:text-white transition-colors">
                About
              </a>
              <a href="#skills" className="hover:text-white transition-colors">
                Skills
              </a>
              <a href="#projects" className="hover:text-white transition-colors">
                Projects
              </a>
              <a href="#services" className="hover:text-white transition-colors">
                Services
              </a>
              <a href="#contact" className="hover:text-white transition-colors">
                Contact
              </a>
            </nav>

            <motion.button
              type="button"
              onClick={scrollToTop}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Back to top"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#0A0F1E] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500/50 hover:text-white transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="h-3.5 w-3.5 text-cyan-300" />
            </motion.button>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-slate-800/70 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {profile.name}. All rights reserved.
          </p>

          <div className="flex items-center gap-5">
            {safeGithub && (
              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="text-slate-400 hover:text-white transition-colors"
              >
                <Github className="h-4 w-4" />
              </a>
            )}
            {safeLinkedin && (
              <a
                href={safeLinkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="text-slate-400 hover:text-white transition-colors"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            )}
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="text-slate-400 hover:text-white transition-colors"
            >
              <Mail className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
