import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Code2, Cpu, Database, Globe, Palette, Terminal, Wrench } from 'lucide-react';
import type { SkillItem } from '../types/portfolio';
import { SectionReveal } from './MotionPrimitives';

interface SkillsSectionProps {
  skills: SkillItem[];
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('program')) return <Terminal className="h-4 w-4 text-blue-400" />;
  if (lower.includes('web')) return <Globe className="h-4 w-4 text-cyan-300" />;
  if (lower.includes('database')) return <Database className="h-4 w-4 text-violet-400" />;
  if (lower.includes('technolog') || lower.includes('ai')) return <Cpu className="h-4 w-4 text-blue-400" />;
  if (lower.includes('tool')) return <Wrench className="h-4 w-4 text-slate-300" />;
  if (lower.includes('creative')) return <Palette className="h-4 w-4 text-violet-400" />;
  return <Code2 className="h-4 w-4 text-blue-400" />;
}

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills }) => {
  const [activeGroup, setActiveGroup] = useState<'all' | 'technical' | 'creative'>('all');

  const groupedTechnical = useMemo(() => {
    const map = new Map<string, SkillItem[]>();
    skills
      .filter((s) => s.group_type === 'technical')
      .forEach((s) => {
        const list = map.get(s.category) ?? [];
        list.push(s);
        map.set(s.category, list);
      });
    return Array.from(map.entries());
  }, [skills]);

  const creativeSkills = useMemo(
    () => skills.filter((s) => s.group_type === 'creative'),
    [skills]
  );

  return (
    <section id="skills" className="border-b border-slate-800/70 bg-[#080D1A] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium text-blue-400">Core Competencies</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Technical Skills &amp; Digital Tools
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
                Organized by programming languages, web fundamentals, databases, applied technologies, and creative tools.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter skills by category"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#05070E] p-1 self-start"
            >
              {(['all', 'technical', 'creative'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={activeGroup === tab}
                  onClick={() => setActiveGroup(tab)}
                  className={`rounded-md px-3.5 py-1.5 text-xs font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                    activeGroup === tab
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {tab === 'all' ? 'All Skills' : tab}
                </button>
              ))}
            </div>
          </div>

          {(activeGroup === 'all' || activeGroup === 'technical') && (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {groupedTechnical.map(([category, items], idx) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.35, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                  whileHover={{ y: -3 }}
                  className="group rounded-xl border border-slate-800/80 bg-[#0C1324] p-6 transition-colors hover:border-blue-500/40"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#070B16]">
                      {getCategoryIcon(category)}
                    </div>
                    <h3 className="font-display text-base font-semibold text-white">
                      {category}
                    </h3>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-2 text-sm text-slate-300">
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between border-b border-slate-800/50 pb-2 last:border-b-0 last:pb-0"
                      >
                        <span className="font-medium text-slate-200">{item.name}</span>
                        {item.proficiency_note && (
                          <span className="text-xs text-slate-500">{item.proficiency_note}</span>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {(activeGroup === 'all' || activeGroup === 'creative') && creativeSkills.length > 0 && (
            <div className="mt-10 rounded-xl border border-slate-800/80 bg-[#0C1324] p-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-[#070B16]">
                  <Palette className="h-4 w-4 text-violet-400" />
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-white">
                    Creative &amp; Digital Media
                  </h3>
                  <p className="text-xs text-slate-400">
                    Visual design, editing, and presentation tools
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {creativeSkills.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-800/70 bg-[#070B16] px-3.5 py-2.5 text-xs font-medium text-slate-200"
                  >
                    {item.name}
                  </div>
                ))}
              </div>
            </div>
          )}
        </SectionReveal>
      </div>
    </section>
  );
};
