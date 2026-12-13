import React, { useEffect, useState } from 'react';
import {
  Archive,
  Award,
  Briefcase,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FolderGit2,
  Inbox,
  Layers,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  User,
  Wrench,
  X,
} from 'lucide-react';
import type {
  CertificationItem,
  ContactMessage,
  EducationItem,
  ExperienceItem,
  PortfolioData,
  ProjectItem,
  ServiceItem,
  SkillItem,
} from '../../types/portfolio';
import {
  deleteCertificationInSupabase,
  deleteContactMessage,
  deleteEducationInSupabase,
  deleteExperienceInSupabase,
  deleteMediaFile,
  deleteProjectInSupabase,
  deleteServiceInSupabase,
  deleteSkillInSupabase,
  fetchContactMessages,
  sanitizeExternalUrl,
  saveLocalPortfolioSnapshot,
  saveProfileInSupabase,
  updateMessageStatus,
  uploadMediaFile,
  upsertCertificationInSupabase,
  upsertEducationInSupabase,
  upsertExperienceInSupabase,
  upsertProjectInSupabase,
  upsertServiceInSupabase,
  upsertSkillInSupabase,
} from '../../lib/portfolioService';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';

interface AdminDashboardProps {
  data: PortfolioData;
  localToken: string | null;
  onRefreshData: () => Promise<void>;
  onSignOut: () => void;
  onViewSite: () => void;
}

type AdminTab =
  | 'projects'
  | 'skills'
  | 'services'
  | 'experience'
  | 'profile'
  | 'messages';

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || `project-${Date.now()}`
  );
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  data,
  localToken,
  onRefreshData,
  onSignOut,
  onViewSite,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [draft, setDraft] = useState<PortfolioData>(() => structuredClone(data));
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [messageFilter, setMessageFilter] = useState<'all' | 'unread' | 'read' | 'archived'>('all');

  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Project Editor Modal State
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [techInput, setTechInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');

  // Project Delete Confirmation Modal State
  const [deleteTarget, setDeleteTarget] = useState<ProjectItem | null>(null);
  const [deleteAssociatedFiles, setDeleteAssociatedFiles] = useState(true);

  useEffect(() => {
    setDraft(structuredClone(data));
  }, [data]);

  const loadMessages = async () => {
    setMessagesLoading(true);
    try {
      const list = await fetchContactMessages(localToken);
      setMessages(list);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Could not load messages.');
    } finally {
      setMessagesLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'messages') {
      loadMessages();
    }
  }, [activeTab]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const persistLocalSnapshot = async (next: PortfolioData, msg: string) => {
    setSaving(true);
    try {
      await saveLocalPortfolioSnapshot(next, localToken);
      setDraft(next);
      await onRefreshData();
      showToast('success', msg);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  // --- PROJECT CRUD ---
  const openNewProject = () => {
    setEditingProject({
      id: `proj-${crypto.randomUUID()}`,
      title: '',
      slug: '',
      category: 'Software & Database',
      short_description: '',
      full_description: '',
      features: [],
      working_explanation: '',
      tech_stack: [],
      images: [],
      video_url: '',
      github_url: '',
      live_url: '',
      is_internship_work: false,
      is_published: true,
      display_order: draft.projects.length + 1,
    });
    setTechInput('');
    setImageUrlInput('');
  };

  const openEditProject = (project: ProjectItem) => {
    setEditingProject(structuredClone(project));
    setTechInput('');
    setImageUrlInput('');
  };

  const handleUploadProjectImages = async (files: FileList | null) => {
    if (!files || !editingProject) return;
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadMediaFile(file, 'projects', localToken);
        uploaded.push(url);
      }
      setEditingProject({
        ...editingProject,
        images: [...editingProject.images, ...uploaded],
      });
      showToast('success', `Uploaded ${uploaded.length} image(s).`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadProjectVideo = async (file: File | null) => {
    if (!file || !editingProject) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'videos', localToken);
      setEditingProject({ ...editingProject, video_url: url });
      showToast('success', 'Uploaded project video demonstration.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Video upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!editingProject.title.trim()) {
      showToast('error', 'Project title is required.');
      return;
    }
    if (!editingProject.short_description.trim()) {
      showToast('error', 'Short description is required.');
      return;
    }

    const prepared: ProjectItem = {
      ...editingProject,
      title: editingProject.title.trim(),
      slug: editingProject.slug.trim() || slugify(editingProject.title),
      short_description: editingProject.short_description.trim(),
      full_description:
        editingProject.full_description.trim() || editingProject.short_description.trim(),
      features: (editingProject.features || []).map((f) => f.trim()).filter(Boolean),
      working_explanation: (editingProject.working_explanation || '').trim(),
      github_url: sanitizeExternalUrl(editingProject.github_url),
      live_url: sanitizeExternalUrl(editingProject.live_url),
      video_url: sanitizeExternalUrl(editingProject.video_url),
    };

    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertProjectInSupabase(prepared);
        await onRefreshData();
        setEditingProject(null);
        showToast('success', 'Project saved to Supabase.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Save failed.');
      } finally {
        setSaving(false);
      }
      return;
    }

    const exists = draft.projects.some((p) => p.id === prepared.id);
    const updatedProjects = exists
      ? draft.projects.map((p) => (p.id === prepared.id ? prepared : p))
      : [...draft.projects, prepared];
    await persistLocalSnapshot(
      { ...draft, projects: updatedProjects },
      exists ? 'Project updated.' : 'New project added.'
    );
    setEditingProject(null);
  };

  const handleToggleProjectPublish = async (project: ProjectItem) => {
    const updated = { ...project, is_published: !project.is_published };
    if (isSupabaseConfigured && supabase) {
      try {
        await upsertProjectInSupabase(updated);
        await onRefreshData();
        showToast('success', updated.is_published ? 'Project published.' : 'Project unpublished.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to toggle status.');
      }
      return;
    }
    const updatedProjects = draft.projects.map((p) => (p.id === project.id ? updated : p));
    await persistLocalSnapshot(
      { ...draft, projects: updatedProjects },
      updated.is_published ? 'Project published.' : 'Project unpublished.'
    );
  };

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      if (deleteAssociatedFiles) {
        for (const imgUrl of deleteTarget.images) {
          await deleteMediaFile(imgUrl, localToken);
        }
        if (deleteTarget.video_url) {
          await deleteMediaFile(deleteTarget.video_url, localToken);
        }
      }

      if (isSupabaseConfigured && supabase) {
        await deleteProjectInSupabase(deleteTarget.id);
        await onRefreshData();
        showToast('success', 'Project deleted.');
      } else {
        const updatedProjects = draft.projects.filter((p) => p.id !== deleteTarget.id);
        await saveLocalPortfolioSnapshot({ ...draft, projects: updatedProjects }, localToken);
        await onRefreshData();
        showToast('success', 'Project deleted.');
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setSaving(false);
      setDeleteTarget(null);
    }
  };

  // --- SKILLS CRUD ---
  const [newSkill, setNewSkill] = useState<{
    category: string;
    group_type: 'technical' | 'creative';
    name: string;
    proficiency_note: string;
  }>({
    category: 'Programming',
    group_type: 'technical',
    name: '',
    proficiency_note: '',
  });

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim() || !newSkill.category.trim()) {
      showToast('error', 'Category and skill name are required.');
      return;
    }
    const item: SkillItem = {
      id: `sk-${crypto.randomUUID()}`,
      category: newSkill.category.trim(),
      group_type: newSkill.group_type,
      name: newSkill.name.trim(),
      proficiency_note: newSkill.proficiency_note.trim(),
      display_order: draft.skills.length + 1,
    };

    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertSkillInSupabase(item);
        await onRefreshData();
        setNewSkill({ ...newSkill, name: '', proficiency_note: '' });
        showToast('success', 'Skill added.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to add skill.');
      } finally {
        setSaving(false);
      }
      return;
    }

    await persistLocalSnapshot(
      { ...draft, skills: [...draft.skills, item] },
      'Skill added.'
    );
    setNewSkill({ ...newSkill, name: '', proficiency_note: '' });
  };

  const handleDeleteSkill = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      try {
        await deleteSkillInSupabase(id);
        await onRefreshData();
        showToast('success', 'Skill removed.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to delete skill.');
      }
      return;
    }
    await persistLocalSnapshot(
      { ...draft, skills: draft.skills.filter((s) => s.id !== id) },
      'Skill removed.'
    );
  };

  // --- SERVICES & CERTIFICATIONS CRUD ---
  const [newService, setNewService] = useState<{
    title: string;
    category: 'technical' | 'creative';
    description: string;
    level_note: string;
  }>({
    title: '',
    category: 'technical',
    description: '',
    level_note: 'Practical Experience',
  });

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newService.title.trim() || !newService.description.trim()) {
      showToast('error', 'Service title and description are required.');
      return;
    }
    const item: ServiceItem = {
      id: `srv-${crypto.randomUUID()}`,
      title: newService.title.trim(),
      category: newService.category,
      description: newService.description.trim(),
      level_note: newService.level_note.trim(),
      is_published: true,
      display_order: draft.services.length + 1,
    };
    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertServiceInSupabase(item);
        await onRefreshData();
        setNewService({ ...newService, title: '', description: '' });
        showToast('success', 'Service added.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to add service.');
      } finally {
        setSaving(false);
      }
      return;
    }
    await persistLocalSnapshot(
      { ...draft, services: [...draft.services, item] },
      'Service added.'
    );
    setNewService({ ...newService, title: '', description: '' });
  };

  const handleDeleteService = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      await deleteServiceInSupabase(id);
      await onRefreshData();
      showToast('success', 'Service removed.');
      return;
    }
    await persistLocalSnapshot(
      { ...draft, services: draft.services.filter((s) => s.id !== id) },
      'Service removed.'
    );
  };

  const [newCert, setNewCert] = useState({
    title: '',
    issuer: '',
    details: '',
    date_label: '',
    certificate_url: '',
  });

  const handleAddCert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.title.trim() || !newCert.issuer.trim()) {
      showToast('error', 'Certification title and issuer are required.');
      return;
    }
    const item: CertificationItem = {
      id: `cert-${crypto.randomUUID()}`,
      title: newCert.title.trim(),
      issuer: newCert.issuer.trim(),
      details: newCert.details.trim(),
      date_label: newCert.date_label.trim(),
      certificate_url: sanitizeExternalUrl(newCert.certificate_url),
      is_published: true,
      display_order: draft.certifications.length + 1,
    };
    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertCertificationInSupabase(item);
        await onRefreshData();
        setNewCert({ title: '', issuer: '', details: '', date_label: '', certificate_url: '' });
        showToast('success', 'Certification added.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to add certification.');
      } finally {
        setSaving(false);
      }
      return;
    }
    await persistLocalSnapshot(
      { ...draft, certifications: [...draft.certifications, item] },
      'Certification added.'
    );
    setNewCert({ title: '', issuer: '', details: '', date_label: '', certificate_url: '' });
  };

  const handleDeleteCert = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      await deleteCertificationInSupabase(id);
      await onRefreshData();
      showToast('success', 'Certification removed.');
      return;
    }
    await persistLocalSnapshot(
      { ...draft, certifications: draft.certifications.filter((c) => c.id !== id) },
      'Certification removed.'
    );
  };

  // --- EXPERIENCE & EDUCATION ---
  const [newExp, setNewExp] = useState({
    organization: '',
    role: '',
    duration: '',
    location: '',
    description: '',
    highlightsText: '',
    is_internship: true,
  });

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExp.organization.trim() || !newExp.role.trim()) {
      showToast('error', 'Organization and role are required.');
      return;
    }
    const item: ExperienceItem = {
      id: `exp-${crypto.randomUUID()}`,
      organization: newExp.organization.trim(),
      role: newExp.role.trim(),
      duration: newExp.duration.trim() || 'Present',
      location: newExp.location.trim(),
      description: newExp.description.trim(),
      highlights: newExp.highlightsText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean),
      is_internship: newExp.is_internship,
      is_published: true,
      display_order: draft.experiences.length + 1,
    };

    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertExperienceInSupabase(item);
        await onRefreshData();
        setNewExp({
          organization: '',
          role: '',
          duration: '',
          location: '',
          description: '',
          highlightsText: '',
          is_internship: true,
        });
        showToast('success', 'Experience entry added.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to save experience.');
      } finally {
        setSaving(false);
      }
      return;
    }
    await persistLocalSnapshot(
      { ...draft, experiences: [...draft.experiences, item] },
      'Experience entry added.'
    );
    setNewExp({
      organization: '',
      role: '',
      duration: '',
      location: '',
      description: '',
      highlightsText: '',
      is_internship: true,
    });
  };

  const handleDeleteExperience = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      await deleteExperienceInSupabase(id);
      await onRefreshData();
      showToast('success', 'Experience removed.');
      return;
    }
    await persistLocalSnapshot(
      { ...draft, experiences: draft.experiences.filter((x) => x.id !== id) },
      'Experience removed.'
    );
  };

  const [newEdu, setNewEdu] = useState({
    degree: '',
    institution: '',
    completion_year: '',
    score_or_status: '',
  });

  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEdu.degree.trim() || !newEdu.institution.trim()) {
      showToast('error', 'Degree and institution are required.');
      return;
    }
    const item: EducationItem = {
      id: `edu-${crypto.randomUUID()}`,
      degree: newEdu.degree.trim(),
      institution: newEdu.institution.trim(),
      completion_year: newEdu.completion_year.trim(),
      score_or_status: newEdu.score_or_status.trim(),
      display_order: draft.education.length + 1,
    };
    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await upsertEducationInSupabase(item);
        await onRefreshData();
        setNewEdu({ degree: '', institution: '', completion_year: '', score_or_status: '' });
        showToast('success', 'Education entry added.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Failed to save education.');
      } finally {
        setSaving(false);
      }
      return;
    }
    await persistLocalSnapshot(
      { ...draft, education: [...draft.education, item] },
      'Education entry added.'
    );
    setNewEdu({ degree: '', institution: '', completion_year: '', score_or_status: '' });
  };

  const handleDeleteEducation = async (id: string) => {
    if (isSupabaseConfigured && supabase) {
      await deleteEducationInSupabase(id);
      await onRefreshData();
      showToast('success', 'Education entry removed.');
      return;
    }
    await persistLocalSnapshot(
      { ...draft, education: draft.education.filter((ed) => ed.id !== id) },
      'Education entry removed.'
    );
  };

  // --- PROFILE, PHOTO & RESUME ---
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSupabaseConfigured && supabase) {
      setSaving(true);
      try {
        await saveProfileInSupabase(draft.profile);
        await onRefreshData();
        showToast('success', 'Profile updated in Supabase.');
      } catch (err) {
        showToast('error', err instanceof Error ? err.message : 'Profile update failed.');
      } finally {
        setSaving(false);
      }
      return;
    }
    await persistLocalSnapshot(draft, 'Portfolio profile updated.');
  };

  const handleUploadProfilePhoto = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'profile', localToken);
      const nextProfile = { ...draft.profile, profile_image_url: url };
      if (isSupabaseConfigured && supabase) {
        await saveProfileInSupabase(nextProfile);
        await onRefreshData();
      } else {
        await persistLocalSnapshot({ ...draft, profile: nextProfile }, 'Profile photo updated.');
      }
      showToast('success', 'Profile photo uploaded.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleUploadResume = async (file: File | null) => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMediaFile(file, 'resume', localToken);
      const nextProfile = {
        ...draft.profile,
        resume_url: url,
        resume_filename: file.name,
      };
      if (isSupabaseConfigured && supabase) {
        await saveProfileInSupabase(nextProfile);
        await onRefreshData();
      } else {
        await persistLocalSnapshot({ ...draft, profile: nextProfile }, 'Resume PDF uploaded.');
      }
      showToast('success', 'Resume PDF updated.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Resume upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const filteredMessages = messages.filter((m) =>
    messageFilter === 'all' ? true : m.status === messageFilter
  );

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'projects', label: 'Projects', icon: <FolderGit2 className="h-4 w-4" /> },
    { id: 'skills', label: 'Skills', icon: <Wrench className="h-4 w-4" /> },
    { id: 'services', label: 'Services & Certs', icon: <Layers className="h-4 w-4" /> },
    { id: 'experience', label: 'Experience & Edu', icon: <Briefcase className="h-4 w-4" /> },
    { id: 'profile', label: 'Profile & Resume', icon: <User className="h-4 w-4" /> },
    { id: 'messages', label: 'Messages', icon: <Inbox className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-[calc(100vh-73px)] bg-[#070B14] text-slate-100">
      <div className="mx-auto flex max-w-7xl flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="w-full shrink-0 border-b border-slate-800/80 bg-[#0B1120] p-6 lg:w-64 lg:border-b-0 lg:border-r">
          <div className="mb-6">
            <p className="text-xs font-medium text-blue-400">Admin Console</p>
            <h1 className="mt-1 font-display text-lg font-bold text-white">
              Portfolio Manager
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              {isSupabaseConfigured ? 'Connected to Supabase' : 'Local Preview Storage'}
            </p>
          </div>

          <nav className="flex flex-row gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2.5 rounded-lg px-3.5 py-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === item.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-8 space-y-2.5 border-t border-slate-800/80 pt-6">
            <a
              href="/api/export-zip"
              download="sanjana-chinta-portfolio.zip"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-blue-500 hover:text-white transition-colors"
            >
              <Archive className="h-3.5 w-3.5 text-blue-400" />
              <span>Export Project ZIP</span>
            </a>

            <button
              type="button"
              onClick={onViewSite}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 px-3.5 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              <span>View Public Portfolio</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-800 px-3.5 py-2 text-xs font-medium text-red-300 hover:bg-red-950/40 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 sm:p-8">
          {toast && (
            <div
              role="status"
              className={`mb-6 flex items-center justify-between rounded-lg border px-4 py-3 text-xs ${
                toast.type === 'success'
                  ? 'border-emerald-800 bg-emerald-950/50 text-emerald-200'
                  : 'border-red-800 bg-red-950/50 text-red-200'
              }`}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{toast.text}</span>
              </div>
              <button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* TAB: PROJECTS */}
          {activeTab === 'projects' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Projects</h2>
                  <p className="text-xs text-slate-400">
                    Add, edit, publish/unpublish, upload images &amp; video demos, or delete projects.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewProject}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Project</span>
                </button>
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0D1424]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-[#090F1D] text-xs text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Project</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Media</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 text-right font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {draft.projects.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-900/50">
                        <td className="px-4 py-3.5">
                          <p className="font-medium text-white">{p.title}</p>
                          <p className="mt-0.5 font-mono-tabular text-xs text-slate-400">
                            {p.tech_stack.join(' · ') || 'No tech tags set'}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs text-slate-300">{p.category}</td>
                        <td className="px-4 py-3.5 font-mono-tabular text-xs text-slate-400">
                          {p.images.length} img{p.video_url ? ' · 1 video' : ''}
                        </td>
                        <td className="px-4 py-3.5">
                          <button
                            type="button"
                            onClick={() => handleToggleProjectPublish(p)}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              p.is_published ? 'text-emerald-400' : 'text-amber-400'
                            }`}
                          >
                            {p.is_published ? (
                              <>
                                <Eye className="h-3.5 w-3.5" />
                                <span>Published</span>
                              </>
                            ) : (
                              <>
                                <EyeOff className="h-3.5 w-3.5" />
                                <span>Draft</span>
                              </>
                            )}
                          </button>
                        </td>
                        <td className="px-4 py-3.5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditProject(p)}
                              className="rounded-md border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget(p);
                                setDeleteAssociatedFiles(true);
                              }}
                              aria-label={`Delete ${p.title}`}
                              className="rounded-md border border-red-900/70 px-2.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SKILLS */}
          {activeTab === 'skills' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Skills Manager</h2>
                <p className="text-xs text-slate-400">
                  Manage technical categories and creative skills displayed on your portfolio.
                </p>
              </div>

              <form
                onSubmit={handleAddSkill}
                className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-12"
              >
                <div className="sm:col-span-3">
                  <label className="block text-xs text-slate-400 mb-1.5">Group</label>
                  <select
                    value={newSkill.group_type}
                    onChange={(e) =>
                      setNewSkill({
                        ...newSkill,
                        group_type: e.target.value as 'technical' | 'creative',
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-slate-100"
                  >
                    <option value="technical">Technical</option>
                    <option value="creative">Creative</option>
                  </select>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs text-slate-400 mb-1.5">Category</label>
                  <input
                    type="text"
                    required
                    value={newSkill.category}
                    onChange={(e) => setNewSkill({ ...newSkill, category: e.target.value })}
                    placeholder="e.g. Programming"
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-slate-100"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs text-slate-400 mb-1.5">Skill Name</label>
                  <input
                    type="text"
                    required
                    value={newSkill.name}
                    onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
                    placeholder="e.g. TypeScript"
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-sm text-slate-100"
                  />
                </div>

                <div className="sm:col-span-2 flex items-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Add Skill
                  </button>
                </div>
              </form>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0D1424]">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-800 bg-[#090F1D] text-xs text-slate-400">
                    <tr>
                      <th className="px-4 py-3 font-medium">Skill</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Group</th>
                      <th className="px-4 py-3 text-right font-medium">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80">
                    {draft.skills.map((skill) => (
                      <tr key={skill.id}>
                        <td className="px-4 py-3 font-medium text-white">{skill.name}</td>
                        <td className="px-4 py-3 text-xs text-slate-300">{skill.category}</td>
                        <td className="px-4 py-3 text-xs text-slate-400 capitalize">
                          {skill.group_type}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => handleDeleteSkill(skill.id)}
                            aria-label={`Remove ${skill.name}`}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 className="h-4 w-4 inline" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB: SERVICES & CERTIFICATIONS */}
          {activeTab === 'services' && (
            <div className="space-y-10">
              <div className="space-y-5">
                <h2 className="font-display text-2xl font-bold text-white">Freelance Services</h2>
                <form
                  onSubmit={handleAddService}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={newService.title}
                    onChange={(e) => setNewService({ ...newService, title: e.target.value })}
                    placeholder="Service title"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <select
                    value={newService.category}
                    onChange={(e) =>
                      setNewService({
                        ...newService,
                        category: e.target.value as 'technical' | 'creative',
                      })
                    }
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  >
                    <option value="technical">Technical Service</option>
                    <option value="creative">Creative Service</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={newService.description}
                    onChange={(e) => setNewService({ ...newService, description: e.target.value })}
                    placeholder="Concise service description"
                    className="sm:col-span-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newService.level_note}
                    onChange={(e) => setNewService({ ...newService, level_note: e.target.value })}
                    placeholder="Level note (e.g. Entry-level / Practical)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Add Service
                  </button>
                </form>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {draft.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-4"
                    >
                      <div>
                        <p className="text-xs text-blue-400 capitalize">{srv.category}</p>
                        <p className="font-semibold text-white">{srv.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{srv.description}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(srv.id)}
                        aria-label={`Delete ${srv.title}`}
                        className="text-red-400 hover:text-red-300 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-5 border-t border-slate-800 pt-8">
                <div className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-blue-400" />
                  <h2 className="font-display text-2xl font-bold text-white">
                    Certifications &amp; Achievements
                  </h2>
                </div>

                <form
                  onSubmit={handleAddCert}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={newCert.title}
                    onChange={(e) => setNewCert({ ...newCert, title: e.target.value })}
                    placeholder="Certification or achievement title"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    required
                    value={newCert.issuer}
                    onChange={(e) => setNewCert({ ...newCert, issuer: e.target.value })}
                    placeholder="Issuer (e.g. Microsoft, Zilla Parishad)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newCert.date_label}
                    onChange={(e) => setNewCert({ ...newCert, date_label: e.target.value })}
                    placeholder="Date / label (e.g. 2026)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="url"
                    value={newCert.certificate_url}
                    onChange={(e) => setNewCert({ ...newCert, certificate_url: e.target.value })}
                    placeholder="Certificate link (optional)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newCert.details}
                    onChange={(e) => setNewCert({ ...newCert, details: e.target.value })}
                    placeholder="Brief details"
                    className="sm:col-span-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="sm:col-span-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Add Certification
                  </button>
                </form>

                <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                  {draft.certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-4"
                    >
                      <div>
                        <p className="text-xs text-blue-400">{cert.issuer}</p>
                        <p className="font-semibold text-white">{cert.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{cert.details}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCert(cert.id)}
                        aria-label={`Delete ${cert.title}`}
                        className="text-red-400 hover:text-red-300 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: EXPERIENCE & EDUCATION */}
          {activeTab === 'experience' && (
            <div className="space-y-8">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Experience &amp; Internships
                </h2>
                <p className="text-xs text-slate-400">
                  Manage verified internship and work experience entries.
                </p>
              </div>

              <form
                onSubmit={handleAddExperience}
                className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-2"
              >
                <input
                  type="text"
                  required
                  value={newExp.organization}
                  onChange={(e) => setNewExp({ ...newExp, organization: e.target.value })}
                  placeholder="Organization"
                  className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  required
                  value={newExp.role}
                  onChange={(e) => setNewExp({ ...newExp, role: e.target.value })}
                  placeholder="Role (e.g. Website Development Intern)"
                  className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  value={newExp.duration}
                  onChange={(e) => setNewExp({ ...newExp, duration: e.target.value })}
                  placeholder="Duration (e.g. 3 Months)"
                  className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <input
                  type="text"
                  value={newExp.location}
                  onChange={(e) => setNewExp({ ...newExp, location: e.target.value })}
                  placeholder="Location"
                  className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <textarea
                  rows={2}
                  value={newExp.description}
                  onChange={(e) => setNewExp({ ...newExp, description: e.target.value })}
                  placeholder="Role summary"
                  className="sm:col-span-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <textarea
                  rows={3}
                  value={newExp.highlightsText}
                  onChange={(e) => setNewExp({ ...newExp, highlightsText: e.target.value })}
                  placeholder="Key highlights (one per line)"
                  className="sm:col-span-2 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={newExp.is_internship}
                    onChange={(e) => setNewExp({ ...newExp, is_internship: e.target.checked })}
                    className="rounded border-slate-700"
                  />
                  Mark as Internship Experience
                </label>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                >
                  Add Experience Entry
                </button>
              </form>

              <div className="space-y-3">
                {draft.experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-5"
                  >
                    <div>
                      <p className="text-xs text-blue-400">
                        {exp.duration} · {exp.is_internship ? 'Internship' : 'Experience'}
                      </p>
                      <h3 className="font-semibold text-white">{exp.organization}</h3>
                      <p className="text-sm text-slate-300">{exp.role}</p>
                      <p className="mt-1 text-xs text-slate-400">{exp.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteExperience(exp.id)}
                      aria-label={`Delete ${exp.organization}`}
                      className="text-red-400 hover:text-red-300 shrink-0"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="space-y-5 border-t border-slate-800 pt-8">
                <h2 className="font-display text-2xl font-bold text-white">Education</h2>
                <form
                  onSubmit={handleAddEducation}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-2"
                >
                  <input
                    type="text"
                    required
                    value={newEdu.degree}
                    onChange={(e) => setNewEdu({ ...newEdu, degree: e.target.value })}
                    placeholder="Degree / Program"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    required
                    value={newEdu.institution}
                    onChange={(e) => setNewEdu({ ...newEdu, institution: e.target.value })}
                    placeholder="Institution"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newEdu.completion_year}
                    onChange={(e) => setNewEdu({ ...newEdu, completion_year: e.target.value })}
                    placeholder="Year (e.g. 2026 or Expected 2029)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <input
                    type="text"
                    value={newEdu.score_or_status}
                    onChange={(e) => setNewEdu({ ...newEdu, score_or_status: e.target.value })}
                    placeholder="Score or Status (e.g. 90.18%)"
                    className="rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <button
                    type="submit"
                    disabled={saving}
                    className="sm:col-span-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
                  >
                    Add Education Entry
                  </button>
                </form>

                <div className="space-y-3">
                  {draft.education.map((ed) => (
                    <div
                      key={ed.id}
                      className="flex items-start justify-between gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-4"
                    >
                      <div>
                        <p className="text-xs font-mono-tabular text-blue-400">
                          {ed.completion_year} {ed.score_or_status ? `· ${ed.score_or_status}` : ''}
                        </p>
                        <p className="font-semibold text-white">{ed.degree}</p>
                        <p className="text-xs text-slate-400">{ed.institution}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteEducation(ed.id)}
                        aria-label={`Delete ${ed.degree}`}
                        className="text-red-400 hover:text-red-300 shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROFILE, PHOTO & RESUME */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-8 max-w-3xl">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Profile, Photo &amp; Resume
                </h2>
                <p className="text-xs text-slate-400">
                  Update your portfolio copy, upload your headshot photo, manage phone visibility, and upload your Resume PDF.
                </p>
              </div>

              {/* Photo & Resume Upload Cards */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
                  <p className="text-sm font-semibold text-white">Profile Photo</p>
                  {draft.profile.profile_image_url ? (
                    <img
                      src={sanitizeExternalUrl(draft.profile.profile_image_url)}
                      alt="Profile preview"
                      referrerPolicy="no-referrer"
                      className="h-32 w-32 rounded-xl object-cover border border-slate-700"
                    />
                  ) : (
                    <p className="text-xs text-slate-400">No owner photo uploaded yet.</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
                      <Upload className="h-3.5 w-3.5 text-blue-400" />
                      <span>{uploading ? 'Uploading...' : 'Upload Photo'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={(e) => handleUploadProfilePhoto(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    {draft.profile.profile_image_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            profile: { ...draft.profile, profile_image_url: '' },
                          })
                        }
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-4">
                  <p className="text-sm font-semibold text-white">Resume PDF</p>
                  {draft.profile.resume_url ? (
                    <div className="flex items-center gap-2 text-xs text-emerald-300">
                      <FileText className="h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {draft.profile.resume_filename || 'Resume.pdf'}
                      </span>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No resume uploaded yet.</p>
                  )}
                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
                      <Upload className="h-3.5 w-3.5 text-blue-400" />
                      <span>{uploading ? 'Uploading...' : 'Upload PDF'}</span>
                      <input
                        type="file"
                        accept="application/pdf"
                        className="sr-only"
                        onChange={(e) => handleUploadResume(e.target.files?.[0] ?? null)}
                      />
                    </label>
                    {draft.profile.resume_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            profile: {
                              ...draft.profile,
                              resume_url: '',
                              resume_filename: '',
                            },
                          })
                        }
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Remove Resume
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Text Fields */}
              <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-800 bg-[#0D1424] p-6 sm:grid-cols-2">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={draft.profile.name}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, name: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Headline</label>
                  <input
                    type="text"
                    required
                    value={draft.profile.headline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, headline: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">Tagline</label>
                  <input
                    type="text"
                    required
                    value={draft.profile.tagline}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, tagline: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">Hero Introduction</label>
                  <textarea
                    rows={3}
                    value={draft.profile.intro}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, intro: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-400 mb-1.5">About Me Summary</label>
                  <textarea
                    rows={4}
                    value={draft.profile.about_summary}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, about_summary: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Public Email</label>
                  <input
                    type="email"
                    value={draft.profile.email}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, email: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Location</label>
                  <input
                    type="text"
                    value={draft.profile.location}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, location: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">GitHub URL</label>
                  <input
                    type="url"
                    value={draft.profile.github_url}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, github_url: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">LinkedIn URL</label>
                  <input
                    type="url"
                    value={draft.profile.linkedin_url}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, linkedin_url: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Phone (Optional)</label>
                  <input
                    type="text"
                    value={draft.profile.phone}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        profile: { ...draft.profile, phone: e.target.value },
                      })
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center gap-2 text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={draft.profile.show_phone}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          profile: { ...draft.profile, show_phone: e.target.checked },
                        })
                      }
                      className="rounded border-slate-700"
                    />
                    Display phone number in public Contact section
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </form>
          )}

          {/* TAB: CONTACT MESSAGES */}
          {activeTab === 'messages' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">
                    Contact Submissions
                  </h2>
                  <p className="text-xs text-slate-400">
                    Review inquiries sent through your portfolio contact form.
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0D1424] p-1">
                  {(['all', 'unread', 'read', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setMessageFilter(status)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium capitalize ${
                        messageFilter === status
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {messagesLoading ? (
                <p className="text-sm text-slate-400">Loading messages...</p>
              ) : filteredMessages.length === 0 ? (
                <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-10 text-center text-sm text-slate-400">
                  No messages found in this view.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                            <span
                              className={`font-semibold uppercase ${
                                msg.status === 'unread' ? 'text-blue-400' : 'text-slate-400'
                              }`}
                            >
                              {msg.status}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{msg.service_interest}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {new Date(msg.created_at).toLocaleDateString()}
                            </span>
                          </div>
                          <h3 className="mt-1 font-semibold text-white">{msg.subject}</h3>
                          <p className="text-xs text-slate-300">
                            From: {msg.sender_name} ({msg.sender_email})
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={msg.status}
                            onChange={async (e) => {
                              const status = e.target.value as ContactMessage['status'];
                              await updateMessageStatus(msg.id, status, localToken);
                              await loadMessages();
                            }}
                            className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                          >
                            <option value="unread">Unread</option>
                            <option value="read">Read</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteContactMessage(msg.id, localToken);
                              await loadMessages();
                            }}
                            aria-label="Delete message"
                            className="rounded-md border border-red-900/70 px-2.5 py-1 text-xs text-red-300 hover:bg-red-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="border-t border-slate-800/70 pt-3 text-sm leading-relaxed text-slate-300 whitespace-pre-line">
                        {msg.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* PROJECT EDITOR MODAL */}
      {editingProject && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSaveProject}
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-800 bg-[#0B1120] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h3 className="font-display text-xl font-bold text-white">
                {draft.projects.some((p) => p.id === editingProject.id)
                  ? 'Edit Project'
                  : 'New Project'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">Project Title *</label>
                <input
                  type="text"
                  required
                  value={editingProject.title}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, title: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Category</label>
                <input
                  type="text"
                  value={editingProject.category}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, category: e.target.value })
                  }
                  placeholder="e.g. AI & IoT, Web & MIS"
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Display Order</label>
                <input
                  type="number"
                  value={editingProject.display_order}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      display_order: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100 font-mono-tabular"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">Short Summary *</label>
                <textarea
                  rows={2}
                  required
                  value={editingProject.short_description}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      short_description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">Full Overview</label>
                <textarea
                  rows={3}
                  value={editingProject.full_description}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      full_description: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">
                  Main Features (one per line)
                </label>
                <textarea
                  rows={3}
                  value={(editingProject.features || []).join('\n')}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      features: e.target.value.split('\n'),
                    })
                  }
                  placeholder="Enter each verified feature on a new line"
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">
                  Working Explanation (How It Works)
                </label>
                <textarea
                  rows={3}
                  value={editingProject.working_explanation || ''}
                  onChange={(e) =>
                    setEditingProject({
                      ...editingProject,
                      working_explanation: e.target.value,
                    })
                  }
                  placeholder="Concise explanation of the system workflow"
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              {/* Tech Stack Tags */}
              <div className="sm:col-span-2">
                <label className="block text-xs text-slate-300 mb-1.5">
                  Technology Stack
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const val = techInput.trim();
                        if (val && !editingProject.tech_stack.includes(val)) {
                          setEditingProject({
                            ...editingProject,
                            tech_stack: [...editingProject.tech_stack, val],
                          });
                          setTechInput('');
                        }
                      }
                    }}
                    placeholder="Type technology and press Add (e.g. Flask)"
                    className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const val = techInput.trim();
                      if (val && !editingProject.tech_stack.includes(val)) {
                        setEditingProject({
                          ...editingProject,
                          tech_stack: [...editingProject.tech_stack, val],
                        });
                        setTechInput('');
                      }
                    }}
                    className="rounded-lg border border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
                  >
                    Add
                  </button>
                </div>
                {editingProject.tech_stack.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {editingProject.tech_stack.map((tech) => (
                      <span
                        key={tech}
                        className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200"
                      >
                        <span>{tech}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              tech_stack: editingProject.tech_stack.filter((t) => t !== tech),
                            })
                          }
                          aria-label={`Remove ${tech}`}
                          className="text-slate-400 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Project Images Upload */}
              <div className="sm:col-span-2 space-y-2.5">
                <label className="block text-xs text-slate-300">Project Images</label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5 text-blue-400" />
                    <span>{uploading ? 'Uploading...' : 'Upload Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      className="sr-only"
                      onChange={(e) => handleUploadProjectImages(e.target.files)}
                    />
                  </label>
                  <div className="flex flex-1 gap-2 min-w-[220px]">
                    <input
                      type="url"
                      value={imageUrlInput}
                      onChange={(e) => setImageUrlInput(e.target.value)}
                      placeholder="Or paste image URL"
                      className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-1.5 text-xs text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = sanitizeExternalUrl(imageUrlInput);
                        if (clean) {
                          setEditingProject({
                            ...editingProject,
                            images: [...editingProject.images, clean],
                          });
                          setImageUrlInput('');
                        }
                      }}
                      className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800"
                    >
                      Add URL
                    </button>
                  </div>
                </div>
                {editingProject.images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5 pt-2">
                    {editingProject.images.map((img, i) => (
                      <div key={i} className="relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                        <img
                          src={sanitizeExternalUrl(img)}
                          alt={`Upload ${i + 1}`}
                          className="h-20 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setEditingProject({
                              ...editingProject,
                              images: editingProject.images.filter((_, idx) => idx !== i),
                            })
                          }
                          aria-label="Remove image"
                          className="absolute right-1 top-1 rounded bg-black/75 p-1 text-red-300 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Video Demonstration */}
              <div className="sm:col-span-2 space-y-2">
                <label className="block text-xs text-slate-300">
                  Video Demonstration (Upload MP4/WebM or Paste Link)
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800">
                    <Upload className="h-3.5 w-3.5 text-blue-400" />
                    <span>Upload Video</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      className="sr-only"
                      onChange={(e) => handleUploadProjectVideo(e.target.files?.[0] ?? null)}
                    />
                  </label>
                  <input
                    type="url"
                    value={editingProject.video_url}
                    onChange={(e) =>
                      setEditingProject({ ...editingProject, video_url: e.target.value })
                    }
                    placeholder="https://... or uploaded video path"
                    className="flex-1 rounded-lg border border-slate-800 bg-[#070B14] px-3 py-2 text-xs text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">GitHub URL</label>
                <input
                  type="url"
                  value={editingProject.github_url}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, github_url: e.target.value })
                  }
                  placeholder="https://github.com/..."
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Live Demo URL</label>
                <input
                  type="url"
                  value={editingProject.live_url}
                  onChange={(e) =>
                    setEditingProject({ ...editingProject, live_url: e.target.value })
                  }
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-800 bg-[#070B14] px-3.5 py-2 text-sm text-slate-100"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingProject.is_published}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        is_published: e.target.checked,
                      })
                    }
                    className="rounded border-slate-700"
                  />
                  Published on public portfolio
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300">
                  <input
                    type="checkbox"
                    checked={editingProject.is_internship_work}
                    onChange={(e) =>
                      setEditingProject({
                        ...editingProject,
                        is_internship_work: e.target.checked,
                      })
                    }
                    className="rounded border-slate-700"
                  />
                  Collaborative Internship Work
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-800 pt-4">
              <button
                type="button"
                onClick={() => setEditingProject(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-lg bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Project'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteTarget && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0B1120] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-white">Delete Project?</h3>
            <p className="text-sm text-slate-300">
              This will permanently remove <strong>{deleteTarget.title}</strong> from your portfolio database.
            </p>
            {(deleteTarget.images.length > 0 || deleteTarget.video_url) && (
              <label className="flex items-center gap-2 text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={deleteAssociatedFiles}
                  onChange={(e) => setDeleteAssociatedFiles(e.target.checked)}
                  className="rounded border-slate-700"
                />
                Also delete associated uploaded images &amp; video files from storage
              </label>
            )}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={confirmDeleteProject}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                {saving ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
