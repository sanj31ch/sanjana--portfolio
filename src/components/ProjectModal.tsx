import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Github,
  Video,
  X,
} from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { sanitizeExternalUrl } from '../lib/portfolioService';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onInquireAboutProject: (projectTitle: string) => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({
  project,
  onClose,
  onInquireAboutProject,
}) => {
  const [imageIndex, setImageIndex] = useState(0);

  useEffect(() => {
    setImageIndex(0);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const validImages = project.images.map(sanitizeExternalUrl).filter(Boolean);
  const safeVideo = sanitizeExternalUrl(project.video_url);
  const safeGithub = sanitizeExternalUrl(project.github_url);
  const safeLive = sanitizeExternalUrl(project.live_url);

  const isDirectVideoFile =
    safeVideo.endsWith('.mp4') ||
    safeVideo.endsWith('.webm') ||
    safeVideo.includes('/uploads/') ||
    safeVideo.includes('portfolio-media');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0A0F1E] p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="font-medium text-blue-400">{project.category}</span>
              {project.is_internship_work && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Collaborative Internship Work</span>
                </>
              )}
            </div>
            <h3
              id="project-modal-title"
              className="mt-1.5 font-display text-2xl font-bold text-white"
            >
              {project.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Screenshots Carousel */}
        {validImages.length > 0 && (
          <div className="mt-6">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              <img
                src={validImages[imageIndex]}
                alt={`${project.title} screenshot ${imageIndex + 1}`}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
              {validImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setImageIndex((prev) => (prev - 1 + validImages.length) % validImages.length)
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 rounded-lg bg-slate-950/80 p-2 text-slate-200 hover:bg-slate-900"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageIndex((prev) => (prev + 1) % validImages.length)}
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-slate-950/80 p-2 text-slate-200 hover:bg-slate-900"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>
            {validImages.length > 1 && (
              <div className="mt-3 text-center text-xs text-slate-400 font-mono-tabular">
                Screenshot {imageIndex + 1} of {validImages.length}
              </div>
            )}
          </div>
        )}

        {/* Video Demonstration */}
        {safeVideo && (
          <div className="mt-6">
            <div className="flex items-center gap-2 text-sm font-semibold text-white mb-3">
              <Video className="h-4 w-4 text-blue-400" />
              <span>Video Demonstration</span>
            </div>
            {isDirectVideoFile ? (
              <video
                src={safeVideo}
                controls
                className="w-full rounded-xl border border-slate-800 bg-black max-h-[360px]"
              />
            ) : (
              <a
                href={safeVideo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-blue-300 hover:bg-slate-800"
              >
                <ExternalLink className="h-4 w-4" />
                Open Video Demonstration
              </a>
            )}
          </div>
        )}

        {/* Overview */}
        <div className="mt-6 space-y-2">
          <h4 className="text-sm font-semibold text-white">Overview</h4>
          <p className="text-sm leading-relaxed text-slate-300 whitespace-pre-line">
            {project.full_description || project.short_description}
          </p>
        </div>

        {/* Main Features */}
        {project.features && project.features.length > 0 && (
          <div className="mt-6 border-t border-slate-800/80 pt-5 space-y-3">
            <h4 className="text-sm font-semibold text-white">Main Features</h4>
            <ul className="space-y-2 text-sm text-slate-300">
              {project.features.map((feat, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Working Explanation */}
        {project.working_explanation && (
          <div className="mt-6 border-t border-slate-800/80 pt-5 space-y-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <Cpu className="h-4 w-4 text-violet-400" />
              <h4>How It Works</h4>
            </div>
            <p className="text-sm leading-relaxed text-slate-300">
              {project.working_explanation}
            </p>
          </div>
        )}

        {/* Technologies */}
        {project.tech_stack.length > 0 && (
          <div className="mt-6 border-t border-slate-800/80 pt-5">
            <h4 className="text-sm font-semibold text-white">Technologies</h4>
            <p className="mt-2 font-mono-tabular text-sm text-slate-300">
              {project.tech_stack.join(' · ')}
            </p>
          </div>
        )}

        {/* Action Links */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800 pt-6">
          <div className="flex flex-wrap items-center gap-3">
            {safeGithub && (
              <a
                href={safeGithub}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800"
              >
                <Github className="h-4 w-4" />
                View Source on GitHub
              </a>
            )}
            {safeLive && (
              <a
                href={safeLive}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-100 hover:bg-slate-800"
              >
                <ExternalLink className="h-4 w-4" />
                Live Preview
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onInquireAboutProject(project.title);
            }}
            className="rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white hover:from-blue-500 hover:to-violet-500 transition-colors"
          >
            Inquire About Similar Project
          </button>
        </div>
      </div>
    </div>
  );
};
