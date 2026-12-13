import React, { useEffect, useState } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Phone, Send } from 'lucide-react';
import type { ServiceItem, SiteProfile } from '../types/portfolio';
import { sanitizeExternalUrl, submitContactMessage } from '../lib/portfolioService';
import { SectionReveal } from './MotionPrimitives';

interface ContactSectionProps {
  profile: SiteProfile;
  services: ServiceItem[];
  prefilledInterest: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  profile,
  services,
  prefilledInterest,
}) => {
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [serviceInterest, setServiceInterest] = useState('General Inquiry');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (prefilledInterest) {
      setServiceInterest(prefilledInterest);
      setSubject((prev) => prev || `Inquiry: ${prefilledInterest}`);
    }
  }, [prefilledInterest]);

  const safeGithub = sanitizeExternalUrl(profile.github_url);
  const safeLinkedin = sanitizeExternalUrl(profile.linkedin_url);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(false);

    if (senderName.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please write a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        sender_name: senderName,
        sender_email: senderEmail,
        service_interest: serviceInterest,
        subject,
        message,
      });
      setSubmitted(true);
      setSenderName('');
      setSenderEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="bg-[#05070E] py-20">
      <div className="mx-auto max-w-6xl px-6">
        <SectionReveal>
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Left Info */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-sm font-medium text-blue-400">Contact</p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Let’s Connect
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400">
                Open to software development internships, collaborative student projects, and freelance technical or creative work.
              </p>
            </div>

            <div className="space-y-4 border-t border-slate-800/80 pt-6 text-sm">
              <a
                href={`mailto:${profile.email}`}
                className="flex items-center gap-3 text-slate-200 hover:text-blue-400 transition-colors"
              >
                <Mail className="h-4 w-4 text-blue-400 shrink-0" />
                <span>{profile.email}</span>
              </a>

              {profile.show_phone && profile.phone && (
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 text-slate-200 hover:text-blue-400 transition-colors"
                >
                  <Phone className="h-4 w-4 text-blue-400 shrink-0" />
                  <span className="font-mono-tabular">{profile.phone}</span>
                </a>
              )}

              <div className="flex items-center gap-3 text-slate-300">
                <MapPin className="h-4 w-4 text-blue-400 shrink-0" />
                <span>{profile.location}</span>
              </div>

              {safeGithub && (
                <a
                  href={safeGithub}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-200 hover:text-blue-400 transition-colors"
                >
                  <Github className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>github.com/sanj31ch</span>
                </a>
              )}

              {safeLinkedin && (
                <a
                  href={safeLinkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-slate-200 hover:text-blue-400 transition-colors"
                >
                  <Linkedin className="h-4 w-4 text-blue-400 shrink-0" />
                  <span>LinkedIn Profile</span>
                </a>
              )}
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-slate-800/80 bg-[#0D1424] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-300 mb-2">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-service" className="block text-xs font-medium text-slate-300 mb-2">
                    Topic or Service
                  </label>
                  <select
                    id="contact-service"
                    value={serviceInterest}
                    onChange={(e) => setServiceInterest(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="General Inquiry">General Inquiry</option>
                    <option value="Internship Opportunity">Internship Opportunity</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.title}>
                        {s.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-subject" className="block text-xs font-medium text-slate-300 mb-2">
                    Subject
                  </label>
                  <input
                    id="contact-subject"
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="How can we collaborate?"
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-300 mb-2">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share details about your project, role, or timeline..."
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {error && (
                <div role="alert" className="rounded-lg border border-red-900/70 bg-red-950/40 px-4 py-3 text-xs text-red-200">
                  {error}
                </div>
              )}

              {submitted && (
                <div role="status" className="flex items-center gap-2 rounded-lg border border-emerald-900/70 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Thank you! Your message has been sent and stored for review.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-3 text-sm font-semibold text-white hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 transition-all"
              >
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
        </SectionReveal>
      </div>
    </section>
  );
};
