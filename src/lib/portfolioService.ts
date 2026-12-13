import { INITIAL_PORTFOLIO_DATA } from '../data/seedData';
import { isSupabaseConfigured, supabase } from './supabase';
import type {
  CertificationItem,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  ServiceItem,
  SiteProfile,
  SkillItem,
} from '../types/portfolio';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
export const ALLOWED_PDF_TYPES = ['application/pdf'];

export function sanitizeExternalUrl(url?: string): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file.'));
    reader.readAsDataURL(file);
  });
}

export async function fetchPortfolioData(localToken?: string | null): Promise<PortfolioData> {
  if (isSupabaseConfigured && supabase) {
    const [
      profileRes,
      projectsRes,
      skillsRes,
      servicesRes,
      experiencesRes,
      educationRes,
      certificationsRes,
    ] = await Promise.all([
      supabase.from('site_profile').select('*').eq('id', 1).maybeSingle(),
      supabase.from('projects').select('*').order('display_order', { ascending: true }),
      supabase.from('skills').select('*').order('display_order', { ascending: true }),
      supabase.from('services').select('*').order('display_order', { ascending: true }),
      supabase.from('experiences').select('*').order('display_order', { ascending: true }),
      supabase.from('education').select('*').order('display_order', { ascending: true }),
      supabase.from('certifications').select('*').order('display_order', { ascending: true }),
    ]);

    const profile = (profileRes.data as SiteProfile | null) ?? INITIAL_PORTFOLIO_DATA.profile;
    return {
      profile,
      projects: (projectsRes.data as ProjectItem[] | null) ?? INITIAL_PORTFOLIO_DATA.projects,
      skills: (skillsRes.data as SkillItem[] | null) ?? INITIAL_PORTFOLIO_DATA.skills,
      services: (servicesRes.data as ServiceItem[] | null) ?? INITIAL_PORTFOLIO_DATA.services,
      experiences:
        (experiencesRes.data as ExperienceItem[] | null) ?? INITIAL_PORTFOLIO_DATA.experiences,
      education: (educationRes.data as EducationItem[] | null) ?? INITIAL_PORTFOLIO_DATA.education,
      certifications:
        (certificationsRes.data as CertificationItem[] | null) ??
        INITIAL_PORTFOLIO_DATA.certifications,
    };
  }

  const headers: Record<string, string> = {};
  if (localToken) {
    headers.Authorization = `Bearer ${localToken}`;
  }
  const res = await fetch('/api/portfolio', { headers });
  if (!res.ok) {
    throw new Error('Unable to load portfolio data.');
  }
  return (await res.json()) as PortfolioData;
}

export async function submitContactMessage(payload: {
  sender_name: string;
  sender_email: string;
  service_interest: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').insert([
      {
        sender_name: payload.sender_name.trim(),
        sender_email: payload.sender_email.trim(),
        service_interest: payload.service_interest.trim() || 'General Inquiry',
        subject: payload.subject.trim(),
        message: payload.message.trim(),
        status: 'unread',
      },
    ]);
    if (error) throw new Error(error.message);
    return;
  }

  const res = await fetch('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const body = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(body.error || 'Failed to send your message.');
  }
}

export async function uploadMediaFile(
  file: File,
  folder: string,
  localToken?: string | null
): Promise<string> {
  const isImage = ALLOWED_IMAGE_TYPES.includes(file.type);
  const isVideo = ALLOWED_VIDEO_TYPES.includes(file.type);
  const isPdf = ALLOWED_PDF_TYPES.includes(file.type);

  if (!isImage && !isVideo && !isPdf) {
    throw new Error('Unsupported file format. Allowed: JPG, PNG, WebP, GIF, MP4, WebM, PDF.');
  }
  if (isImage && file.size > 10 * 1024 * 1024) {
    throw new Error('Image files must be 10MB or smaller.');
  }
  if ((isVideo || isPdf) && file.size > 50 * 1024 * 1024) {
    throw new Error('Video or PDF files must be 50MB or smaller.');
  }

  if (isSupabaseConfigured && supabase) {
    const safeExt = file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'bin';
    const objectPath = `${folder}/${crypto.randomUUID()}.${safeExt}`;
    const { error } = await supabase.storage
      .from('portfolio-media')
      .upload(objectPath, file, { contentType: file.type, upsert: false });
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from('portfolio-media').getPublicUrl(objectPath);
    return data.publicUrl;
  }

  const base64Data = await fileToBase64(file);
  const res = await fetch('/api/admin/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localToken || ''}`,
    },
    body: JSON.stringify({
      mimeType: file.type,
      base64Data,
      folder,
    }),
  });
  const body = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error || 'Upload failed.');
  }
  return body.url;
}

export async function deleteMediaFile(url: string, localToken?: string | null): Promise<void> {
  if (!url) return;
  if (isSupabaseConfigured && supabase) {
    const marker = '/storage/v1/object/public/portfolio-media/';
    const idx = url.indexOf(marker);
    if (idx !== -1) {
      const objectPath = decodeURIComponent(url.slice(idx + marker.length));
      await supabase.storage.from('portfolio-media').remove([objectPath]);
    }
    return;
  }

  if (url.startsWith('/uploads/')) {
    await fetch('/api/admin/upload', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localToken || ''}`,
      },
      body: JSON.stringify({ url }),
    });
  }
}

export async function saveLocalPortfolioSnapshot(
  data: PortfolioData,
  localToken: string | null
): Promise<void> {
  const res = await fetch('/api/admin/portfolio', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localToken || ''}`,
    },
    body: JSON.stringify(data),
  });
  const body = (await res.json()) as { error?: string };
  if (!res.ok) {
    throw new Error(body.error || 'Failed to save portfolio changes.');
  }
}

export async function saveProfileInSupabase(profile: SiteProfile): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase
    .from('site_profile')
    .upsert({ ...profile, id: 1, updated_at: new Date().toISOString() });
  if (error) throw new Error(error.message);
}

export async function upsertProjectInSupabase(project: ProjectItem): Promise<ProjectItem> {
  if (!supabase) return project;
  const payload = {
    title: project.title,
    slug: project.slug,
    category: project.category,
    short_description: project.short_description,
    full_description: project.full_description,
    features: project.features || [],
    working_explanation: project.working_explanation || '',
    tech_stack: project.tech_stack,
    images: project.images,
    video_url: project.video_url,
    github_url: project.github_url,
    live_url: project.live_url,
    is_internship_work: project.is_internship_work,
    is_published: project.is_published,
    display_order: project.display_order,
    updated_at: new Date().toISOString(),
  };

  if (project.id && /^[0-9a-f-]{36}$/i.test(project.id)) {
    const { data, error } = await supabase
      .from('projects')
      .update(payload)
      .eq('id', project.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ProjectItem;
  }

  const { data, error } = await supabase.from('projects').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as ProjectItem;
}

export async function deleteProjectInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertSkillInSupabase(skill: SkillItem): Promise<SkillItem> {
  if (!supabase) return skill;
  const payload = {
    category: skill.category,
    group_type: skill.group_type,
    name: skill.name,
    proficiency_note: skill.proficiency_note || '',
    display_order: skill.display_order,
  };
  if (skill.id && /^[0-9a-f-]{36}$/i.test(skill.id)) {
    const { data, error } = await supabase
      .from('skills')
      .update(payload)
      .eq('id', skill.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as SkillItem;
  }
  const { data, error } = await supabase.from('skills').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as SkillItem;
}

export async function deleteSkillInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('skills').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertServiceInSupabase(service: ServiceItem): Promise<ServiceItem> {
  if (!supabase) return service;
  const payload = {
    title: service.title,
    category: service.category,
    description: service.description,
    level_note: service.level_note || '',
    is_published: service.is_published,
    display_order: service.display_order,
  };
  if (service.id && /^[0-9a-f-]{36}$/i.test(service.id)) {
    const { data, error } = await supabase
      .from('services')
      .update(payload)
      .eq('id', service.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ServiceItem;
  }
  const { data, error } = await supabase.from('services').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as ServiceItem;
}

export async function deleteServiceInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertExperienceInSupabase(exp: ExperienceItem): Promise<ExperienceItem> {
  if (!supabase) return exp;
  const payload = {
    organization: exp.organization,
    role: exp.role,
    duration: exp.duration,
    location: exp.location,
    description: exp.description,
    highlights: exp.highlights,
    is_internship: exp.is_internship,
    is_published: exp.is_published,
    display_order: exp.display_order,
  };
  if (exp.id && /^[0-9a-f-]{36}$/i.test(exp.id)) {
    const { data, error } = await supabase
      .from('experiences')
      .update(payload)
      .eq('id', exp.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as ExperienceItem;
  }
  const { data, error } = await supabase.from('experiences').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as ExperienceItem;
}

export async function deleteExperienceInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('experiences').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertEducationInSupabase(edu: EducationItem): Promise<EducationItem> {
  if (!supabase) return edu;
  const payload = {
    degree: edu.degree,
    institution: edu.institution,
    completion_year: edu.completion_year,
    score_or_status: edu.score_or_status,
    display_order: edu.display_order,
  };
  if (edu.id && /^[0-9a-f-]{36}$/i.test(edu.id)) {
    const { data, error } = await supabase
      .from('education')
      .update(payload)
      .eq('id', edu.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as EducationItem;
  }
  const { data, error } = await supabase.from('education').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as EducationItem;
}

export async function deleteEducationInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('education').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function upsertCertificationInSupabase(
  cert: CertificationItem
): Promise<CertificationItem> {
  if (!supabase) return cert;
  const payload = {
    title: cert.title,
    issuer: cert.issuer,
    details: cert.details,
    date_label: cert.date_label,
    certificate_url: cert.certificate_url || '',
    is_published: cert.is_published,
    display_order: cert.display_order,
  };
  if (cert.id && /^[0-9a-f-]{36}$/i.test(cert.id)) {
    const { data, error } = await supabase
      .from('certifications')
      .update(payload)
      .eq('id', cert.id)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data as CertificationItem;
  }
  const { data, error } = await supabase.from('certifications').insert([payload]).select().single();
  if (error) throw new Error(error.message);
  return data as CertificationItem;
}

export async function deleteCertificationInSupabase(id: string): Promise<void> {
  if (!supabase) return;
  const { error } = await supabase.from('certifications').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function fetchContactMessages(localToken?: string | null): Promise<ContactMessage[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(error.message);
    return (data as ContactMessage[]) ?? [];
  }
  const res = await fetch('/api/admin/messages', {
    headers: { Authorization: `Bearer ${localToken || ''}` },
  });
  const body = (await res.json()) as { messages?: ContactMessage[]; error?: string };
  if (!res.ok) throw new Error(body.error || 'Failed to load messages.');
  return body.messages ?? [];
}

export async function updateMessageStatus(
  id: string,
  status: ContactMessage['status'],
  localToken?: string | null
): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').update({ status }).eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localToken || ''}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error('Failed to update message status.');
}

export async function deleteContactMessage(id: string, localToken?: string | null): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }
  const res = await fetch(`/api/admin/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${localToken || ''}` },
  });
  if (!res.ok) throw new Error('Failed to delete message.');
}
