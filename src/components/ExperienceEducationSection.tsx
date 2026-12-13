import React from 'react';
import { motion } from 'motion/react';
import { Award, Briefcase, ExternalLink, GraduationCap } from 'lucide-react';
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
} from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/portfolioService';
import { SectionReveal } from './MotionPrimitives';

interface ExperienceEducationSectionProps {
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}

export const ExperienceEducationSection: React.FC<ExperienceEducationSectionProps> = ({
  experiences,
  education,
  certifications,
}) => {
  return (
    <>
      <section id="experience" className="border-b border-slate-800/70 bg-[#080D1A] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionReveal>
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
              {/* Experience Timeline Column */}
              <div className="lg:col-span-6">
                <div className="flex items-center gap-2 text-sm font-medium text-blue-400">
                  <Briefcase className="h-4 w-4" />
                  <span>Experience Timeline</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                  Internship Experience
                </h2>

                <div className="relative mt-8 space-y-6 pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-gradient-to-b before:from-blue-500 before:via-violet-500/60 before:to-transparent">
                  {experiences.map((exp, idx) => (
                    <motion.div
                      key={exp.id}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      className="relative rounded-xl border border-slate-800/90 bg-[#0C1324] p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] top-7 h-2.5 w-2.5 rounded-full border-2 border-blue-400 bg-[#080D1A]"
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-400">
                        <span className="font-medium text-blue-400">
                          {exp.is_internship ? 'Internship Experience' : 'Experience'}
                        </span>
                        <span className="font-mono-tabular text-cyan-300">{exp.duration}</span>
                      </div>

                      <h3 className="mt-2 font-display text-xl font-semibold text-white">
                        {exp.organization}
                      </h3>
                      <p className="mt-1 text-sm font-medium text-slate-300">
                        {exp.role}
                        {exp.location ? ` · ${exp.location}` : ''}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-300">
                        {exp.description}
                      </p>

                      {exp.highlights.length > 0 && (
                        <ul className="mt-4 space-y-2 border-t border-slate-800/70 pt-4 text-sm text-slate-300">
                          {exp.highlights.map((item, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-blue-400" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Education Timeline Column */}
              <div id="education" className="lg:col-span-6">
                <div className="flex items-center gap-2 text-sm font-medium text-violet-400">
                  <GraduationCap className="h-4 w-4" />
                  <span>Academic Timeline</span>
                </div>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
                  Education
                </h2>

                <div className="relative mt-8 space-y-6 pl-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-[1px] before:bg-gradient-to-b before:from-violet-500 before:via-blue-500/50 before:to-transparent">
                  {education.map((edu, idx) => (
                    <motion.div
                      key={edu.id}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{ duration: 0.4, delay: idx * 0.08 }}
                      className="relative rounded-xl border border-slate-800/90 bg-[#0C1324] p-6"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -left-[21px] top-7 h-2.5 w-2.5 rounded-full border-2 border-violet-400 bg-[#080D1A]"
                      />
                      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-slate-400">
                        <span className="font-mono-tabular text-blue-400">
                          {edu.completion_year}
                        </span>
                        {edu.score_or_status && (
                          <span className="font-mono-tabular font-semibold text-cyan-300">
                            {edu.score_or_status}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-2 font-display text-xl font-semibold text-white">
                        {edu.degree}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-300">{edu.institution}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </SectionReveal>
        </div>
      </section>

      {/* Certifications & Achievements */}
      <section id="certifications" className="border-b border-slate-800/70 bg-[#05070E] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionReveal>
            <div className="flex items-center gap-2 text-sm font-medium text-blue-400">
              <Award className="h-4 w-4" />
              <span>Credentials &amp; Milestones</span>
            </div>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
              Certifications &amp; Achievements
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {certifications.map((cert, idx) => {
                const safeUrl = sanitizeExternalUrl(cert.certificate_url);
                return (
                  <motion.div
                    key={cert.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.35, delay: idx * 0.06 }}
                    whileHover={{ y: -2 }}
                    className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#0B1120] p-6 transition-colors hover:border-blue-500/40"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <span className="font-medium text-blue-400">{cert.issuer}</span>
                        {cert.date_label && <span className="text-cyan-300/90">{cert.date_label}</span>}
                      </div>
                      <h3 className="mt-2 font-display text-lg font-semibold text-white">
                        {cert.title}
                      </h3>
                      {cert.details && (
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                          {cert.details}
                        </p>
                      )}
                    </div>

                    {safeUrl && (
                      <div className="mt-4 border-t border-slate-800/70 pt-4">
                        <a
                          href={safeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-cyan-300"
                        >
                          <span>View Certificate</span>
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </SectionReveal>
        </div>
      </section>
    </>
  );
};
