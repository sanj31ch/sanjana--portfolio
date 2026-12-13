import React from 'react';
import { Code2, Database, Globe, Layers } from 'lucide-react';
import type { SiteProfile } from '../types/portfolio';
import { SectionReveal } from './MotionPrimitives';

interface AboutSectionProps {
  profile: SiteProfile;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ profile }) => {
  return (
    <section id="about" className="border-b border-slate-800/70 bg-[#070B14] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            {/* Left Architectural Tech Graphic Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0B1224] via-[#090E1C] to-[#0D1528] p-7">
                <p className="text-xs font-medium text-cyan-300">Engineering Profile</p>
                <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                  Bridging structured engineering with practical problem solving.
                </h2>

                <div className="mt-8 space-y-4 border-t border-slate-800/80 pt-6 text-sm">
                  <div className="flex items-start gap-3">
                    <Code2 className="mt-0.5 h-4 w-4 text-blue-400 shrink-0" />
                    <div>
                      <p className="font-medium text-white">Academic Foundation</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        B.Tech Computer Engineering (AGPIT, 2029) &amp; Diploma (90.18%, 2026)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Database className="mt-0.5 h-4 w-4 text-violet-400 shrink-0" />
                    <div>
                      <p className="font-medium text-white">Backend &amp; Data Focus</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        Python, Flask, MySQL, SQL queries, MIS reporting &amp; analytics fundamentals
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Globe className="mt-0.5 h-4 w-4 text-cyan-300 shrink-0" />
                    <div>
                      <p className="font-medium text-white">Collaborative Web Delivery</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        3-month internship building responsive administrative web pages at Zilla Parishad, Solapur
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Narrative & Focus Pillars */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-sm font-medium text-blue-400">About Me</p>
                <p className="mt-4 text-base leading-relaxed text-slate-300">
                  {profile.about_summary}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 border-t border-slate-800/80 pt-8">
                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Layers className="h-4 w-4 text-blue-400" />
                    <span>Software &amp; Intelligent Systems</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Developing practical academic and utility applications across Python, Flask, MySQL, Arduino IoT, and foundational Machine Learning models.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 text-sm font-semibold text-white">
                    <Globe className="h-4 w-4 text-violet-400" />
                    <span>Digital Communication</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Combining technical implementation with Canva visual design, presentation decks, and clear documentation across {profile.languages.join(', ')}.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SectionReveal>
      </div>
    </section>
  );
};
