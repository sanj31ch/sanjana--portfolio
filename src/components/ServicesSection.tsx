import React from 'react';
import { ArrowRight, Code, Sparkles } from 'lucide-react';
import type { ServiceItem } from '../types/portfolio';
import { SectionReveal } from './MotionPrimitives';

interface ServicesSectionProps {
  services: ServiceItem[];
  onInquire: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({
  services,
  onInquire,
}) => {
  const technicalServices = services.filter((s) => s.category === 'technical');
  const creativeServices = services.filter((s) => s.category === 'creative');

  return (
    <section id="services" className="border-b border-slate-800/70 bg-[#080D1A] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-blue-400">Freelance Services</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            How I Can Help Your Project
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Available for freelance and student-friendly engagements across practical web development, data organization, and creative digital media.
          </p>
        </div>

        {/* Technical Services */}
        <div className="mt-12">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Code className="h-4 w-4 text-blue-400" />
            <h3>Technical &amp; Data Services</h3>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {technicalServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#0F172A]/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>Technical</span>
                    {service.level_note && <span>{service.level_note}</span>}
                  </div>
                  <h4 className="mt-2 font-display text-lg font-semibold text-white">
                    {service.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-800/70 pt-4">
                  <button
                    type="button"
                    onClick={() => onInquire(service.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <span>Inquire About This Service</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Creative Services */}
        <div className="mt-14">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <Sparkles className="h-4 w-4 text-indigo-400" />
            <h3>Creative &amp; Visual Services</h3>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {creativeServices.map((service) => (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800/80 bg-[#0F172A]/80 p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
                    <span>Creative</span>
                    {service.level_note && <span>{service.level_note}</span>}
                  </div>
                  <h4 className="mt-2 font-display text-lg font-semibold text-white">
                    {service.title}
                  </h4>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-800/70 pt-4">
                  <button
                    type="button"
                    onClick={() => onInquire(service.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    <span>Inquire About This Service</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        </SectionReveal>
      </div>
    </section>
  );
};
