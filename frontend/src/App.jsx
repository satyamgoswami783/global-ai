import React, { useState, useEffect, useRef } from 'react';
import { trackEvent } from './utils/analytics';
import Header from './components/Header';
import Hero from './components/Hero';
import ExploreCategories from './components/ExploreCategories';
import HowItWorksSection from './components/HowItWorksSection';
import DoctorProfileSection from './components/DoctorProfileSection';
import FiveStrengths from './components/common/FiveStrengths';
import DemoVideoSection from './components/DemoVideoSection';
import RiskLevelsSection from './components/RiskLevelsSection';
import DPDPSection from './components/DPDPSection';
import FAQSection from './components/FAQSection';
import FeedbackCard from './components/FeedbackCard';
import DisclaimerModal from './components/DisclaimerModal';
import DraggableDisclaimerBox from './components/DraggableDisclaimerBox';
import AgeVerificationModal from './components/AgeVerificationModal';
import LoginPage from './components/LoginPage';
import RealLoginPage from './components/RealLoginPage';
import UserDashboard from './components/UserDashboard';
import CategoryChatPage from './components/CategoryChatPage';
import WorkflowStepPage from './components/WorkflowStepPage';
import AdminLayout from './admin/components/AdminLayout';
import Footer from './components/Footer';
import { AuthProvider, useAuth } from './context/AuthContext';
import { RealAuthProvider } from './context/RealAuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';

function MainRouter() {
  const { user } = useAuth();
  const pageViewTrackedRef = useRef(false);
  useEffect(() => {
    if (pageViewTrackedRef.current) return;
    pageViewTrackedRef.current = true;
    trackEvent('page_view', import.meta.env);
  }, []);
  const [showDisclaimer, setShowDisclaimer] = useState(() => {
    try {
      return sessionStorage.getItem('healthorbit_disclaimer_ack') !== 'true';
    } catch {
      return true;
    }
  });
  const [showAgeGate, setShowAgeGate] = useState(false);

  const isUserAdmin = () => {
    if (user) {
      return user.role === 'admin';
    }
    try {
      const saved = localStorage.getItem('globalhealth_auth');
      return Boolean(saved && JSON.parse(saved).role === 'admin');
    } catch {
      return false;
    }
  };

  const isUserAuthenticated = () => {
    if (user) return true;
    try {
      return Boolean(localStorage.getItem('globalhealth_auth'));
    } catch {
      return false;
    }
  };

  const [authNotice, setAuthNotice] = useState(() => {
    if (window.location.hash.startsWith('#admin')) {
      try {
        const s = localStorage.getItem('globalhealth_auth');
        if (!s || JSON.parse(s).role !== 'admin') {
          return 'Admin access restricted. Please sign in with administrator credentials.';
        }
      } catch {
        return 'Admin access restricted. Please sign in with administrator credentials.';
      }
    }
    return '';
  });

  const [currentPath, setCurrentPath] = useState(() => {
    if (window.location.hash.startsWith('#admin')) {
      try {
        const s = localStorage.getItem('globalhealth_auth');
        if (s && JSON.parse(s).role === 'admin') return '/admin/dashboard';
      } catch { /* fallback */ }
      return '/login';
    }
    if (window.location.hash.startsWith('#user')) return '/user/dashboard';
    if (window.location.hash.startsWith('#login')) return '/login';
    return window.location.pathname || '/';
  });

  const [adminScreen, setAdminScreen] = useState(() => {
    if (window.location.hash.startsWith('#admin/')) {
      return window.location.hash.replace('#admin/', '');
    }
    return 'dashboard';
  });

  const [initialSymptom, setInitialSymptom] = useState('');
  const [initialCategory, setInitialCategory] = useState(null);

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    // On root page load or refresh, start at top (y=0) and clear any accidental anchor hash
    if (window.location.pathname === '/' && (!window.location.hash || (!window.location.hash.startsWith('#admin') && !window.location.hash.startsWith('#user') && !window.location.hash.startsWith('#login')))) {
      if (window.location.hash) {
        try {
          history.replaceState(null, '', '/');
        } catch (e) { }
      }
      window.scrollTo(0, 0);
    }
    if (window.location.hash.startsWith('#admin') && !isUserAdmin()) {
      window.history.replaceState({}, '', '/login');
      setCurrentPath('/login');
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      const hash = window.location.hash;

      if (path.startsWith('/admin') || hash.startsWith('#admin')) {
        if (isUserAdmin()) {
          setCurrentPath('/admin/dashboard');
          const parts = (hash.startsWith('#admin/') ? hash : path).split('/');
          if (parts[parts.length - 1] && parts[parts.length - 1] !== 'dashboard' && parts[parts.length - 1] !== 'admin') {
            setAdminScreen(parts[parts.length - 1]);
          }
          setAuthNotice('');
        } else {
          setAuthNotice('Admin access restricted. Please sign in with administrator credentials.');
          setCurrentPath('/login');
          try {
            window.history.replaceState({}, '', '/login');
          } catch (e) { }
        }
      } else if (path.startsWith('/user') || hash.startsWith('#user')) {
        setCurrentPath('/user/dashboard');
      } else if (path.startsWith('/category/')) {
        setCurrentPath(path);
      } else if (path.startsWith('/login') || hash.startsWith('#login')) {
        setCurrentPath('/login');
      } else {
        setAuthNotice('');
        setCurrentPath(path || '/');
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, [user]);

  const navigate = (path) => {
    if (path === '/') {
      try {
        window.history.pushState({}, '', '/');
      } catch (e) { }
      setCurrentPath('/');
      setInitialSymptom('');
      setInitialCategory(null);
      setAuthNotice('');
      window.scrollTo(0, 0);
    } else if (path.startsWith('/admin')) {
      if (isUserAdmin()) {
        try {
          window.history.pushState({}, '', path);
        } catch (e) { }
        setCurrentPath('/admin/dashboard');
        setAuthNotice('');
        window.scrollTo(0, 0);
      } else {
        setAuthNotice('Admin access restricted. Please sign in with administrator credentials.');
        try {
          window.history.pushState({}, '', '/login');
        } catch (e) { }
        setCurrentPath('/login');
        window.scrollTo(0, 0);
      }
    } else if (path.startsWith('/user')) {
      if (isUserAuthenticated()) {
        try {
          window.history.pushState({}, '', path);
        } catch (e) { }
        setCurrentPath('/user/dashboard');
        setAuthNotice('');
        window.scrollTo(0, 0);
      } else {
        setAuthNotice('Please sign in to access your Patient Dashboard.');
        try {
          window.history.pushState({}, '', '/login');
        } catch (e) { }
        setCurrentPath('/login');
        window.scrollTo(0, 0);
      }
    } else {
      try {
        window.history.pushState({}, '', path);
      } catch (e) { }
      setCurrentPath(path);
      window.scrollTo(0, 0);
    }
  };

  const handleSearch = (symptom) => {
    setInitialSymptom(symptom);
    navigate('/user/dashboard');
  };

  const handleSelectCategory = (category) => {
    setInitialCategory(category);
    navigate(`/category/${category?.id || 'symptoms'}`);
  };

  // Route: Separate Real Authentication Page (Coexists alongside protected demo /login)
  if (currentPath === '/real-login' || window.location.hash.startsWith('#real-login')) {
    return (
      <RealAuthProvider>
        <RealLoginPage onBackToLanding={() => navigate('/')} />
      </RealAuthProvider>
    );
  }

  // Route: Login Page
  if (currentPath === '/login' || window.location.hash === '#login') {
    return <LoginPage onNavigate={navigate} notice={authNotice} />;
  }

  // Route: Complete 6-Screen Admin Panel (Role Protected)
  if (currentPath === '/admin/dashboard' || currentPath.startsWith('/admin') || window.location.hash.startsWith('#admin')) {
    if (isUserAdmin()) {
      return (
        <AdminLayout
          activeScreen={adminScreen}
          setActiveScreen={(screen) => {
            setAdminScreen(screen);
            window.location.hash = `#admin/${screen}`;
          }}
          onExitToLanding={() => navigate('/')}
        />
      );
    }
    // Redirect unauthenticated or non-admin to login
    return <LoginPage onNavigate={navigate} notice={authNotice || "Admin access restricted. Please sign in with administrator credentials."} />;
  }

  // Route: Dynamic Category Chat Page (/category/:id)
  if (currentPath.startsWith('/category/')) {
    const categoryId = currentPath.replace(/^\/category\//, '').split('/')[0];
    return (
      <>
        <CategoryChatPage
          categoryId={categoryId}
          initialCategory={initialCategory}
          onNavigate={navigate}
          onOpenDisclaimer={() => setShowDisclaimer(true)}
          onOpenAgeGate={() => setShowAgeGate(true)}
        />
        <DisclaimerModal
          isOpen={showDisclaimer}
          onClose={() => {
            try {
              sessionStorage.setItem('healthorbit_disclaimer_ack', 'true');
            } catch {
              // ignore
            }
            setShowDisclaimer(false);
          }}
        />
        <AgeVerificationModal
          isOpenManual={showAgeGate}
          onCloseManual={() => setShowAgeGate(false)}
        />
      </>
    );
  }

  // Route: Workflow Step Feature Pages (/workflow/:stepId)
  if (currentPath.startsWith('/workflow/')) {
    const stepId = currentPath.replace(/^\/workflow\//, '').split('/')[0];
    return (
      <>
        <WorkflowStepPage
          stepId={stepId}
          onNavigate={navigate}
          onOpenDisclaimer={() => setShowDisclaimer(true)}
          onOpenAgeGate={() => setShowAgeGate(true)}
        />
        <DisclaimerModal
          isOpen={showDisclaimer}
          onClose={() => {
            try {
              sessionStorage.setItem('healthorbit_disclaimer_ack', 'true');
            } catch {
              // ignore
            }
            setShowDisclaimer(false);
          }}
        />
        <AgeVerificationModal
          isOpenManual={showAgeGate}
          onCloseManual={() => setShowAgeGate(false)}
        />
      </>
    );
  }

  // Route: User Dashboard (Auth Protected)
  if (currentPath === '/user/dashboard' || window.location.hash.startsWith('#user')) {
    if (isUserAuthenticated()) {
      return (
        <UserDashboard
          onNavigate={navigate}
          initialSymptom={initialSymptom}
          initialCategory={initialCategory}
        />
      );
    }
    return <LoginPage onNavigate={navigate} notice={authNotice || 'Please sign in to access your Patient Dashboard.'} />;
  }

  // Default Route: Health2App™ Redesigned Landing Page
  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F8FAF9] text-slate-900 font-sans selection:bg-emerald-100 selection:text-emerald-900 transition-colors duration-200">
      {/* 1. Header / Navigation Bar matching reference Image 1 */}
      <Header onNavigate={navigate} />

      {/* Main Page Layout */}
      <main>
        {/* 1. Health2App V4 Hero + Primary Symptom Chat & Categories */}
        <Hero onOpenDisclaimer={() => setShowDisclaimer(true)} />
        <div className="scroll-mt-16">
          <ExploreCategories onSelectCategory={handleSelectCategory} />
        </div>

        {/* 2. Multilingual Demo Videos (All 6 Languages: EN, HI, MR, GU, BN, AR) */}
        <div className="lg:min-h-[calc(100vh-4.25rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-16">
          <DemoVideoSection />
        </div>

        {/* 3. How It Works */}
        <div className="lg:min-h-[calc(100vh-4.25rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-16">
          <HowItWorksSection
            onStartAssessment={() => navigate('/user/dashboard')}
            onSelectStep={(stepPath) => navigate(stepPath)}
          />
        </div>

        {/* 4. Doctor Profile */}
        <div className="lg:min-h-[calc(100vh-4.25rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-16">
          <DoctorProfileSection onStartAssessment={() => navigate('/user/dashboard')} />
        </div>

        {/* 4b. Five Strengths Editorial Philosophy */}
        <FiveStrengths />

        {/* 5. Risk Levels: Red, Yellow & Green Clinical Guidance */}
        <div className="lg:min-h-[calc(100vh-4.25rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-16">
          <RiskLevelsSection onStartAssessment={() => navigate('/user/dashboard')} />
        </div>

        {/* 6. FAQ: Frequently Asked Questions */}
        <div className="lg:min-h-[calc(100vh-4.25rem)] lg:flex lg:flex-col lg:justify-center scroll-mt-16">
          <FAQSection />
        </div>
      </main>

      {/* 12. Footer Integration */}
      <Footer
        onOpenDisclaimer={() => setShowDisclaimer(true)}
        onOpenAgeGate={() => setShowAgeGate(true)}
        onNavigate={navigate}
      />

      {/* 13. Clinical Safety & Governance Disclaimer Modal */}
      <DisclaimerModal
        isOpen={showDisclaimer}
        onClose={() => {
          try {
            sessionStorage.setItem('healthorbit_disclaimer_ack', 'true');
          } catch {
            // ignore
          }
          setShowDisclaimer(false);
        }}
      />

      {/* 14. Attractive DPDP 2023 Draggable Box on Landing Page (desktop only) */}
      <div className="hidden md:block">
        <DraggableDisclaimerBox
          isOpenExternal={showDisclaimer}
          onCloseExternal={() => setShowDisclaimer(false)}
        />
      </div>

      <AgeVerificationModal
        isOpenManual={showAgeGate}
        onCloseManual={() => setShowAgeGate(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <ThemeProvider>
        <AuthProvider>
          <MainRouter />
        </AuthProvider>
      </ThemeProvider>
    </LanguageProvider>
  );
}
