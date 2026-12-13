export interface SiteProfile {
  id: number;
  name: string;
  headline: string;
  tagline: string;
  intro: string;
  about_summary: string;
  email: string;
  github_url: string;
  linkedin_url: string;
  phone: string;
  show_phone: boolean;
  location: string;
  languages: string[];
  profile_image_url: string;
  resume_url: string;
  resume_filename: string;
  updated_at?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  slug: string;
  category: string;
  short_description: string;
  full_description: string;
  features: string[];
  working_explanation: string;
  tech_stack: string[];
  images: string[];
  video_url: string;
  github_url: string;
  live_url: string;
  is_internship_work: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export interface SkillItem {
  id: string;
  category: string;
  group_type: 'technical' | 'creative';
  name: string;
  proficiency_note?: string;
  display_order: number;
}

export interface ServiceItem {
  id: string;
  title: string;
  category: 'technical' | 'creative';
  description: string;
  level_note?: string;
  is_published: boolean;
  display_order: number;
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  duration: string;
  location: string;
  description: string;
  highlights: string[];
  is_internship: boolean;
  is_published: boolean;
  display_order: number;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  completion_year: string;
  score_or_status: string;
  display_order: number;
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  details: string;
  date_label: string;
  certificate_url?: string;
  is_published: boolean;
  display_order: number;
}

export interface ContactMessage {
  id: string;
  sender_name: string;
  sender_email: string;
  service_interest: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  created_at: string;
}

export interface PortfolioData {
  profile: SiteProfile;
  projects: ProjectItem[];
  skills: SkillItem[];
  services: ServiceItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  certifications: CertificationItem[];
}
