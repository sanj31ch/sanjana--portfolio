import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Building2,
  ClipboardCheck,
  ExternalLink,
  FileSpreadsheet,
  Github,
  Home,
  LayoutGrid,
  Play,
  Search,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/portfolioService';
import { SectionReveal, TiltCard } from './MotionPrimitives';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  onSelectProject: (project: ProjectItem) => void;
}

function renderProjectVisualFallback(project: ProjectItem, index: number) {
  const lower = project.title.toLowerCase();
  let Icon = LayoutGrid;
  let accent = 'from-blue-600/20 via-violet-600/10 to-cyan-500/15';

  if (lower.includes('smart home')) {
    Icon = Home;
    accent = 'from-cyan-500/20 via-blue-600/15 to-violet-600/10';
  } else if (lower.includes('library')) {
    Icon = BookOpen;
    accent = 'from-blue-600/20 via-indigo-600/15 to-slate-900';
  } else if (lower.includes('scheme')) {
    Icon = FileSpreadsheet;
    accent = 'from-violet-600/20 via-blue-600/10 to-cyan-500/10';
  } else if (lower.includes('mis')) {
    Icon = BarChart3;
    accent = 'from-blue-500/20 via-cyan-500/15 to-slate-900';
  } else if (lower.includes('attendance')) {
    Icon = ClipboardCheck;
    accent = 'from-indigo-600/20 via-blue-600/15 to-slate-900';
  } else if (lower.includes('hostel')) {
    Icon = Building2;
    accent = 'from-violet-600/20 via-indigo-600/15 to-slate-900';
  }

  return (
    <div
      className={`relative flex h-full w-full flex-col justify-between p-6 bg-gradient-to-br ${accent} bg-[#090E1C] transition-transform duration-500 group-hover:scale-[1.03]`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
          backgroundSize: '20px 20px',
        }}
      />

      <div className="relative flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono-tabular text-slate-300">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span>{project.category}</span>
      </div>

      <div className="relative flex items-center gap-4 my-auto">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-[#060913]/90 text-blue-400 shadow-inner">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-base font-semibold text-white line-clamp-2">
            {project.title}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {project.tech_stack.slice(0, 3).join(' · ') || 'Interactive Overview'}
          </p>
        </div>
      </div>

      <div className="relative flex items-center justify-between border-t border-slate-800/70 pt-3 text-[11px] text-slate-400">
        <span>Click to inspect overview &amp; architecture</span>
        <ArrowUpRight className="h-3.5 w-3.5 text-blue-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </div>
  );
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
  onSelectProject,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      const matchesCat =
        selectedCategory === 'All' || project.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        project.title.toLowerCase().includes(q) ||
        project.short_description.toLowerCase().includes(q) ||
        project.tech_stack.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, searchQuery]);

  return (
    <section id="projects" className="border-b border-slate-800/70 bg-[#05070E] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-medium text-blue-400">Project Showcase</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Selected Engineering &amp; Software Projects
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-400">
                Explore system overviews, core features, working explanations, and technology stacks across academic, IoT, database, and web projects.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or tech..."
                aria-label="Search projects"
                className="w-full rounded-lg border border-slate-800 bg-[#0B1120] py-2.5 pl-10 pr-4 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                    : 'border border-slate-800 bg-[#0B1120] text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-10 rounded-xl border border-slate-800/80 bg-[#0B1120] p-10 text-center">
              <p className="text-sm text-slate-300">No projects matched your current filter.</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {filteredProjects.map((project, index) => {
                const firstImage = project.images[0]
                  ? sanitizeExternalUrl(project.images[0])
                  : '';
                const safeVideo = sanitizeExternalUrl(project.video_url);
                const safeGithub = sanitizeExternalUrl(project.github_url);
                const safeLive = sanitizeExternalUrl(project.live_url);

                return (
                  <TiltCard key={project.id} className="h-full">
                    <article className="group flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-slate-800/90 bg-[#0B1120] transition-colors hover:border-blue-500/40">
                      <div>
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="relative block aspect-[16/10] w-full overflow-hidden border-b border-slate-800/80 bg-[#080C18] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500"
                        >
                          {firstImage ? (
                            <>
                              <img
                                src={firstImage}
                                alt={project.title}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#05070E]/80 via-transparent to-transparent" />
                            </>
                          ) : (
                            renderProjectVisualFallback(project, index)
                          )}

                          {safeVideo && (
                            <div className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-md bg-slate-950/90 px-2.5 py-1 text-xs font-medium text-cyan-300 border border-slate-700/80">
                              <Play className="h-3 w-3 fill-current" />
                              <span>Video Demo</span>
                            </div>
                          )}
                        </button>

                        <div className="p-6">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span className="font-medium text-blue-400">{project.category}</span>
                            {project.is_internship_work && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>Internship Work</span>
                              </>
                            )}
                          </div>

                          <h3 className="mt-2 font-display text-lg font-semibold text-white leading-snug">
                            <button
                              type="button"
                              onClick={() => onSelectProject(project)}
                              className="text-left hover:text-blue-300 transition-colors"
                            >
                              {project.title}
                            </button>
                          </h3>

                          <p className="mt-2.5 text-sm leading-relaxed text-slate-300 line-clamp-3">
                            {project.short_description}
                          </p>

                          {project.tech_stack.length > 0 && (
                            <p className="mt-4 font-mono-tabular text-xs text-slate-400 leading-relaxed">
                              {project.tech_stack.join(' · ')}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-800/70 px-6 py-4">
                        <button
                          type="button"
                          onClick={() => onSelectProject(project)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-cyan-300 transition-colors"
                        >
                          <span>View Project Details</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>

                        <div className="flex items-center gap-3">
                          {safeGithub && (
                            <a
                              href={safeGithub}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} GitHub repository`}
                              className="text-slate-400 hover:text-white transition-colors"
                            >
                              <Github className="h-4 w-4" />
                            </a>
                          )}
                          {safeLive && (
                            <a
                              href={safeLive}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`${project.title} live preview`}
                              className="text-slate-400 hover:text-white transition-colors"
                            >
                              <ExternalLink className="h-4 w-4" />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  </TiltCard>
                );
              })}
            </div>
          )}
        </SectionReveal>
      </div>
    </section>
  );
};
