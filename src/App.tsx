import { useCallback, useEffect, useState } from 'react';
import { INITIAL_PORTFOLIO_DATA } from './data/seedData';
import { fetchPortfolioData } from './lib/portfolioService';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import type { PortfolioData, ProjectItem } from './types/portfolio';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ProjectsSection } from './components/ProjectsSection';
import { ProjectModal } from './components/ProjectModal';
import { ExperienceEducationSection } from './components/ExperienceEducationSection';
import { ServicesSection } from './components/ServicesSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';

type AppRoute = 'home' | 'admin_login' | 'admin_dashboard';

function parseRouteFromPath(pathname: string): AppRoute {
  if (pathname === '/admin/dashboard') return 'admin_dashboard';
  if (pathname === '/admin/login' || pathname === '/admin') return 'admin_login';
  return 'home';
}

function routeToPath(route: AppRoute): string {
  if (route === 'admin_dashboard') return '/admin/dashboard';
  if (route === 'admin_login') return '/admin/login';
  return '/';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPath(window.location.pathname)
  );
  const [portfolio, setPortfolio] = useState<PortfolioData>(INITIAL_PORTFOLIO_DATA);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [prefilledInterest, setPrefilledInterest] = useState('');

  // In-memory auth tokens only (never persisted in localStorage/sessionStorage)
  const [localAdminToken, setLocalAdminToken] = useState<string | null>(null);
  const [supabaseAdminVerified, setSupabaseAdminVerified] = useState(false);

  const isAdminAuthenticated = isSupabaseConfigured
    ? supabaseAdminVerified
    : Boolean(localAdminToken);

  const navigateRoute = useCallback(
    (next: AppRoute) => {
      const resolved =
        next === 'admin_dashboard' && !isAdminAuthenticated ? 'admin_login' : next;
      setRoute(resolved);
      const targetPath = routeToPath(resolved);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [isAdminAuthenticated]
  );

  // Protect /admin/dashboard route if unauthenticated
  useEffect(() => {
    if (route === 'admin_dashboard' && !isAdminAuthenticated) {
      setRoute('admin_login');
      window.history.replaceState({}, '', '/admin/login');
    }
  }, [route, isAdminAuthenticated]);

  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseRouteFromPath(window.location.pathname);
      if (parsed === 'admin_dashboard' && !isAdminAuthenticated) {
        setRoute('admin_login');
      } else {
        setRoute(parsed);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [isAdminAuthenticated]);

  // Verify existing Supabase admin session if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session?.user && supabase) {
        const { data: adminRow } = await supabase
          .from('admin_users')
          .select('user_id')
          .eq('user_id', data.session.user.id)
          .maybeSingle();
        const ok = Boolean(adminRow);
        setSupabaseAdminVerified(ok);
        if (ok && window.location.pathname === '/admin') {
          setRoute('admin_dashboard');
          window.history.replaceState({}, '', '/admin/dashboard');
        }
      }
    });
  }, []);

  const loadPortfolio = useCallback(async () => {
    try {
      const next = await fetchPortfolioData(localAdminToken);
      setPortfolio(next);
    } catch {
      // Keep verified initial data if network fails
    } finally {
      setLoading(false);
    }
  }, [localAdminToken]);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  const scrollToSection = (sectionId: string) => {
    if (route !== 'home') {
      navigateRoute('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
      return;
    }
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInquire = (interest: string) => {
    setPrefilledInterest(interest);
    scrollToSection('contact');
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
      setSupabaseAdminVerified(false);
    } else {
      setLocalAdminToken(null);
    }
    await loadPortfolio();
    navigateRoute('admin_login');
  };

  return (
    <div className="min-h-screen bg-[#05070E] text-slate-100 flex flex-col">
      {route === 'home' && <Preloader />}

      <Navbar
        brandName={portfolio.profile.name}
        activeRoute={route}
        onNavigateRoute={navigateRoute}
        onHireClick={() => scrollToSection('contact')}
      />

      {route === 'admin_login' ? (
        <AdminLogin
          onSuccessLocal={(token) => {
            setLocalAdminToken(token);
            setRoute('admin_dashboard');
            window.history.pushState({}, '', '/admin/dashboard');
          }}
          onSuccessSupabase={() => {
            setSupabaseAdminVerified(true);
            setRoute('admin_dashboard');
            window.history.pushState({}, '', '/admin/dashboard');
          }}
          onBackToSite={() => navigateRoute('home')}
        />
      ) : route === 'admin_dashboard' && isAdminAuthenticated ? (
        <AdminDashboard
          data={portfolio}
          localToken={localAdminToken}
          onRefreshData={loadPortfolio}
          onSignOut={handleSignOut}
          onViewSite={() => navigateRoute('home')}
        />
      ) : (
        <main className="flex-1">
          {loading ? (
            <div className="mx-auto max-w-6xl px-6 py-24 text-sm text-slate-400">
              Loading portfolio...
            </div>
          ) : (
            <>
              <HeroSection
                profile={portfolio.profile}
                projectCount={portfolio.projects.filter((p) => p.is_published).length}
                onViewProjects={() => scrollToSection('projects')}
                onHireMe={() => scrollToSection('contact')}
              />

              <AboutSection profile={portfolio.profile} />

              <SkillsSection skills={portfolio.skills} />

              <ProjectsSection
                projects={portfolio.projects.filter((p) => p.is_published)}
                onSelectProject={(project) => setSelectedProject(project)}
              />

              <ExperienceEducationSection
                experiences={portfolio.experiences.filter((e) => e.is_published)}
                education={portfolio.education}
                certifications={portfolio.certifications.filter((c) => c.is_published)}
              />

              <ServicesSection
                services={portfolio.services.filter((s) => s.is_published)}
                onInquire={handleInquire}
              />

              <ContactSection
                profile={portfolio.profile}
                services={portfolio.services.filter((s) => s.is_published)}
                prefilledInterest={prefilledInterest}
              />
            </>
          )}
        </main>
      )}

      {route === 'home' && <Footer profile={portfolio.profile} />}

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onInquireAboutProject={(title) => handleInquire(`Similar to: ${title}`)}
      />
    </div>
  );
}
