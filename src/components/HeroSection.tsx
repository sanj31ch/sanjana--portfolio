import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { ArrowRight, Download, Github, Linkedin, Mail } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/portfolioService';
import { AnimatedCounter, MagneticButton } from './MotionPrimitives';

interface HeroSectionProps {
  profile: SiteProfile;
  projectCount: number;
  onViewProjects: () => void;
  onHireMe: () => void;
}

const TYPING_TITLES = [
  'Computer Engineering Student',
  'Aspiring Software Engineer',
  'AI & ML Enthusiast',
];

const MARQUEE_TECHS = [
  'Python',
  'Flask',
  'MySQL',
  'C',
  'C++',
  'Java',
  'Kivy',
  'Arduino',
  'HTML',
  'CSS',
  'JavaScript',
  'Machine Learning',
  'Git',
  'GitHub',
  'Excel',
  'Canva',
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  profile,
  projectCount,
  onViewProjects,
  onHireMe,
}) => {
  const [imgError, setImgError] = useState(false);
  const [titleIdx, setTitleIdx] = useState(0);
  const [typedLength, setTypedLength] = useState(TYPING_TITLES[0].length);
  const [deleting, setDeleting] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const glowX = useMotionValue(0);
  const glowY = useMotionValue(0);
  const smoothGlowX = useSpring(glowX, { stiffness: 120, damping: 24 });
  const smoothGlowY = useSpring(glowY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    const current = TYPING_TITLES[titleIdx];
    const pause = deleting ? 35 : 65;

    const timer = window.setTimeout(() => {
      if (!deleting && typedLength < current.length) {
        setTypedLength((v) => v + 1);
      } else if (!deleting && typedLength === current.length) {
        window.setTimeout(() => setDeleting(true), 1400);
      } else if (deleting && typedLength > 0) {
        setTypedLength((v) => v - 1);
      } else {
        setDeleting(false);
        setTitleIdx((prev) => (prev + 1) % TYPING_TITLES.length);
      }
    }, pause);

    return () => window.clearTimeout(timer);
  }, [titleIdx, typedLength, deleting]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    glowX.set(e.clientX - rect.left - 220);
    glowY.set(e.clientY - rect.top - 220);
  };

  const safeProfileImg = sanitizeExternalUrl(profile.profile_image_url);
  const safeResumeUrl = sanitizeExternalUrl(profile.resume_url);
  const safeGithub = sanitizeExternalUrl(profile.github_url);
  const safeLinkedin = sanitizeExternalUrl(profile.linkedin_url);

  const initials =
    profile.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'SC';

  return (
    <section
      id="top"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative overflow-hidden border-b border-slate-800/70 bg-[#05070E]"
    >
      {/* Interactive Mouse-Following Glow */}
      <motion.div
        aria-hidden="true"
        style={{ x: smoothGlowX, y: smoothGlowY }}
        className="pointer-events-none absolute left-0 top-0 h-[440px] w-[440px] rounded-full bg-gradient-to-tr from-violet-600/14 via-blue-600/12 to-cyan-400/10 blur-[110px]"
      />

      {/* Ambient Side Glows matching dark radial palette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-blue-600/10 blur-[130px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-12 right-0 h-[440px] w-[440px] rounded-full bg-violet-600/10 blur-[130px]"
      />

      <div className="relative mx-auto max-w-6xl px-6 pt-16 pb-14 md:pt-24 md:pb-20">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-center">
          {/* Left Typographic Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-bold tracking-tight bg-gradient-to-r from-indigo-300 via-white to-slate-200 bg-clip-text text-transparent"
            >
              {profile.name}
            </motion.h1>

            {/* Typing Subtitle */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="mt-3 space-y-1"
            >
              <p className="text-sm sm:text-base font-semibold text-cyan-400">
                <span>{TYPING_TITLES[titleIdx].slice(0, typedLength)}</span>
                <span className="ml-0.5 inline-block h-4 w-[2px] translate-y-[2px] bg-cyan-300 animate-pulse" />
              </p>
              <p className="text-xs text-slate-400">{profile.tagline}</p>
            </motion.div>

            {/* Main Hero Headline */}
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="mt-5 font-display text-xl sm:text-2xl font-semibold text-white [text-wrap:balance]"
            >
              &ldquo;{profile.headline}&rdquo;
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="mt-4 max-w-xl text-sm sm:text-base leading-relaxed text-slate-400"
            >
              {profile.intro}
            </motion.p>

            {/* Primary Magnetic Action Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <MagneticButton
                onClick={onHireMe}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/50 hover:from-violet-500 hover:to-indigo-500 transition-all whitespace-nowrap shrink-0"
              >
                <span>Let&apos;s Connect</span>
              </MagneticButton>

              <MagneticButton
                onClick={onViewProjects}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700/90 bg-[#0A0F1D] px-5 py-2.5 text-sm font-medium text-slate-100 hover:border-blue-500/60 hover:bg-slate-900 transition-colors whitespace-nowrap shrink-0"
              >
                <span>Explore My Work</span>
                <ArrowRight className="h-4 w-4" />
              </MagneticButton>

              {safeResumeUrl && (
                <MagneticButton
                  href={safeResumeUrl}
                  download={profile.resume_filename || 'Sanjana_Chinta_Resume.pdf'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0A0F1D] px-4 py-2.5 text-sm font-medium text-slate-200 hover:border-cyan-500/60 hover:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="h-4 w-4 text-cyan-400" />
                  <span>Download Resume</span>
                </MagneticButton>
              )}
            </motion.div>

            {/* Clean Square Social Icon Buttons */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.32 }}
              className="mt-6 flex items-center gap-3"
            >
              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub Profile"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#0A0F1D] text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
                >
                  <Github className="h-4 w-4" />
                </a>
              )}
              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn Profile"
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#0A0F1D] text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              <a
                href={`mailto:${profile.email}`}
                aria-label="Send Email"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-800 bg-[#0A0F1D] text-slate-300 hover:border-slate-600 hover:text-white transition-colors"
              >
                <Mail className="h-4 w-4" />
              </a>
            </motion.div>
          </div>

          {/* Right Signature Orbital Frame + Floating Tech Labels */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative flex items-center justify-center py-10"
          >
            {/* Dashed Rotating Orbital Ring */}
            <div
              aria-hidden="true"
              className="animate-orbit-slow pointer-events-none absolute h-[340px] w-[340px] sm:h-[400px] sm:w-[400px] rounded-full border border-dashed border-cyan-500/25"
            />

            {/* Floating Tech Labels around the Orbit */}
            <motion.span
              animate={{ y: [0, -7, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:block absolute left-4 top-10 z-20 rounded-md border border-slate-800 bg-[#0B1120]/95 px-3 py-1 font-mono-tabular text-xs text-cyan-300 shadow-lg"
            >
              Python
            </motion.span>

            <motion.span
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
              className="hidden sm:block absolute right-6 top-6 z-20 rounded-md border border-slate-800 bg-[#0B1120]/95 px-3 py-1 font-mono-tabular text-xs text-cyan-300 shadow-lg"
            >
              Flask
            </motion.span>

            <motion.span
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
              className="hidden sm:block absolute right-0 top-1/2 -translate-y-1/2 z-20 rounded-md border border-slate-800 bg-[#0B1120]/95 px-3 py-1 font-mono-tabular text-xs text-blue-300 shadow-lg"
            >
              MySQL
            </motion.span>

            <motion.span
              animate={{ y: [0, 7, 0] }}
              transition={{ duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.7 }}
              className="hidden sm:block absolute right-10 bottom-4 z-20 rounded-md border border-slate-800 bg-[#0B1120]/95 px-3 py-1 font-mono-tabular text-xs text-cyan-300 shadow-lg"
            >
              Machine Learning
            </motion.span>

            <motion.span
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
              className="hidden sm:block absolute left-8 bottom-8 z-20 rounded-md border border-slate-800 bg-[#0B1120]/95 px-3 py-1 font-mono-tabular text-xs text-violet-300 shadow-lg"
            >
              Canva
            </motion.span>

            {/* Glowing Violet-to-Cyan Rounded Square Showcase */}
            <div className="relative z-10 h-[270px] w-[270px] sm:h-[310px] sm:w-[310px] rounded-2xl p-[2px] bg-gradient-to-br from-violet-500 via-blue-500 to-cyan-400 shadow-[0_0_50px_-12px_rgba(59,130,246,0.35)]">
              <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[14px] bg-[#080C17]">
                {safeProfileImg && !imgError ? (
                  <img
                    src={safeProfileImg}
                    alt={`${profile.name} — Software Engineer`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-violet-500/60 bg-[#0B1020] shadow-[0_0_24px_rgba(139,92,246,0.25)]">
                      <span className="font-display text-3xl font-bold tracking-tight bg-gradient-to-r from-violet-400 via-blue-400 to-white bg-clip-text text-transparent">
                        {initials}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Anchored Location Tag at Bottom Center of Frame */}
              <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 rounded-md border border-slate-700/80 bg-[#0B1120] px-3.5 py-1 text-xs font-medium text-slate-200 whitespace-nowrap shadow-md">
                {profile.location.split(',')[0]}, India
              </div>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Verified Stats Strip */}
        <div className="mt-16 grid grid-cols-2 gap-6 border-t border-slate-800/80 pt-8 sm:grid-cols-4">
          <div>
            <p className="text-2xl font-semibold text-white">
              <AnimatedCounter target={90.18} decimals={2} suffix="%" />
            </p>
            <p className="mt-1 text-xs text-slate-400">Diploma in Computer Engineering (2026)</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">
              <AnimatedCounter target={3} suffix=" Months" />
            </p>
            <p className="mt-1 text-xs text-slate-400">Zilla Parishad Web Dev Internship</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">
              <AnimatedCounter target={projectCount} />
            </p>
            <p className="mt-1 text-xs text-slate-400">Verified Software &amp; Web Projects</p>
          </div>
          <div>
            <p className="text-2xl font-semibold text-white">
              <AnimatedCounter target={profile.languages.length} />
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Languages ({profile.languages.join(', ')})
            </p>
          </div>
        </div>
      </div>

      {/* Smooth Infinite Tech Marquee Ribbon */}
      <div className="border-t border-slate-800/70 bg-[#04060C] py-3.5 overflow-hidden">
        <div className="animate-marquee flex items-center gap-10 whitespace-nowrap text-xs sm:text-sm font-medium text-slate-400">
          {[...MARQUEE_TECHS, ...MARQUEE_TECHS].map((tech, idx) => (
            <span key={`${tech}-${idx}`} className="inline-flex items-center gap-10">
              <span className="hover:text-cyan-300 transition-colors">{tech}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};
