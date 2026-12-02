import { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TimelineSection from './components/TimelineSection';
import HoliAnnouncementModal from './components/HoliAnnouncementModal';
import GuidelinesSection from './components/GuidelinesSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AboutPage from './pages/About';
import GuidlinesPage from './pages/Guidlines';
import RegistrationPage from './pages/Registration';
import FilmSubmissionPage, { FilmSubmissionSelectionPage } from './pages/FilmSubmission';
import GalleryUploadPage from './pages/GalleryUpload';
import HoliGalleryPage from './pages/HoliGallery';
import CrewLoginPage from './pages/CrewLogin';
import CrewDashboardPage from './pages/CrewDashboard';
import CrewGalleryReviewPage from './pages/CrewGalleryReview';
import { SchoolRegistrationsPage, UniversityRegistrationsPage } from './pages/RegistrationManagement';
import Swal from 'sweetalert2';
import 'sweetalert2/dist/sweetalert2.min.css';
import './App.css';

// Registration opens automatically on 27 October 2026 at 00:00 AM (SL Time / UTC+5:30)
const REGISTRATION_OPEN_TIME = new Date('2026-10-27T00:00:00+05:30').getTime();
// Registration stays open through 4 December 2026 (SL Time / UTC+5:30)
const REGISTRATION_CLOSE_TIME = new Date('2026-12-05T00:00:00+05:30').getTime();
const FILM_SUBMISSION_CLOSE_TIME = new Date('2026-12-09T00:00:00+05:30').getTime();
const MAX_TIMEOUT_DELAY = 2_147_483_647;

const ENFORCE_REGISTRATION_DATES = true;

const isRegistrationClosed = () => Date.now() >= REGISTRATION_CLOSE_TIME;
const isRegistrationOpen = () =>
  !isRegistrationClosed() && (!ENFORCE_REGISTRATION_DATES || Date.now() >= REGISTRATION_OPEN_TIME);
const isFilmSubmissionClosed = () => Date.now() >= FILM_SUBMISSION_CLOSE_TIME;

const showRegistrationNotOpenAlert = () => {
  void Swal.fire({
    title: 'Registration not started yet',
    text: 'Registration opens on 27 October 2026 at 12:00 AM Sri Lanka time.',
    icon: 'error',
    confirmButtonText: 'OK',
    confirmButtonColor: '#d4a642',
    background: '#171518',
    color: '#fff',
  });
};

const showRegistrationClosedAlert = () => {
  void Swal.fire({
    title: 'Registration closed',
    text: 'Registration closed on 4 December 2026.',
    icon: 'error',
    confirmButtonText: 'OK',
    confirmButtonColor: '#d4a642',
    background: '#171518',
    color: '#fff',
  });
};

const showFilmSubmissionClosedAlert = () => {
  void Swal.fire({
    title: 'Film submission closed',
    text: 'Film submissions closed on 8 December 2026 at 11:59 PM Sri Lanka time.',
    icon: 'error',
    confirmButtonText: 'OK',
    confirmButtonColor: '#d4a642',
    background: '#171518',
    color: '#fff',
  });
};

const showRegistrationUnavailableAlert = () => {
  if (isRegistrationClosed()) {
    showRegistrationClosedAlert();
  } else {
    showRegistrationNotOpenAlert();
  }
};

type PageName =
  | 'home'
  | 'about'
  | 'guidelines'
  | 'register'
  | 'film-submission-selection'
  | 'film-submission-school'
  | 'film-submission-university'
  | 'gallery-upload'
  | 'holi-gallery'
  | 'crew-login'
  | 'crew-dashboard'
  | 'crew-dashboard-school'
  | 'crew-dashboard-university'
  | 'crew-gallery-review'
  | 'crew-school-registrations'
  | 'crew-university-registrations';

function App() {
  const [currentPage, setCurrentPage] = useState<PageName>('home');
  const [selectedCategory, setSelectedCategory] = useState<'university' | 'school'>('university');
  const [isLoading, setIsLoading] = useState(true);
  const [showLoader, setShowLoader] = useState(true);

  useEffect(() => {
    const minimumDisplayTime = 450;
    const startedAt = Date.now();
    let hideTimer: number | undefined;
    let removeTimer: number | undefined;

    const finishLoading = () => {
      const remainingTime = Math.max(0, minimumDisplayTime - (Date.now() - startedAt));
      hideTimer = window.setTimeout(() => {
        setIsLoading(false);
        removeTimer = window.setTimeout(() => setShowLoader(false), 350);
      }, remainingTime);
    };

    if (document.readyState === 'complete') {
      finishLoading();
    } else {
      window.addEventListener('load', finishLoading, { once: true });
    }

    return () => {
      window.removeEventListener('load', finishLoading);
      if (hideTimer !== undefined) window.clearTimeout(hideTimer);
      if (removeTimer !== undefined) window.clearTimeout(removeTimer);
    };
  }, []);

  useEffect(() => {
    if (currentPage !== 'register') return;

    const closeRegistrationPage = () => {
      showRegistrationClosedAlert();
      setCurrentPage('home');
      window.location.hash = '#register';
      window.setTimeout(() => {
        document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    };

    let closeTimer: number | undefined;
    const scheduleRegistrationClose = () => {
      const timeUntilClose = REGISTRATION_CLOSE_TIME - Date.now();
      if (timeUntilClose <= 0) {
        closeRegistrationPage();
        return;
      }

      closeTimer = window.setTimeout(
        scheduleRegistrationClose,
        Math.min(timeUntilClose, MAX_TIMEOUT_DELAY),
      );
    };

    closeTimer = window.setTimeout(scheduleRegistrationClose, 0);

    return () => {
      if (closeTimer !== undefined) window.clearTimeout(closeTimer);
    };
  }, [currentPage]);

  useEffect(() => {
    if (
      currentPage !== 'film-submission-selection'
      && currentPage !== 'film-submission-school'
      && currentPage !== 'film-submission-university'
    ) return;

    const closeSubmissionPage = () => {
      showFilmSubmissionClosedAlert();
      setCurrentPage('home');
      window.history.replaceState({}, '', '/');
      window.scrollTo({ top: 0 });
    };

    let closeTimer: number | undefined;
    const scheduleSubmissionClose = () => {
      const timeUntilClose = FILM_SUBMISSION_CLOSE_TIME - Date.now();
      if (timeUntilClose <= 0) {
        closeSubmissionPage();
        return;
      }

      closeTimer = window.setTimeout(
        scheduleSubmissionClose,
        Math.min(timeUntilClose, MAX_TIMEOUT_DELAY),
      );
    };

    closeTimer = window.setTimeout(scheduleSubmissionClose, 0);

    return () => {
      if (closeTimer !== undefined) window.clearTimeout(closeTimer);
    };
  }, [currentPage]);

  const pageLoader = showLoader ? (
    <div
      className={`site-loader${isLoading ? '' : ' site-loader--dismissed'}`}
      role="status"
      aria-live="polite"
      aria-hidden={!isLoading}
    >
      <span className="site-loader__spinner" aria-hidden="true" />
      <span className="site-loader__label">Loading...</span>
    </div>
  ) : null;

  const resolveRouteFromLocation = useCallback((): PageName => {
    const path = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const hash = window.location.hash.toLowerCase();

    if (path === '/gallery/upload') {
      return 'gallery-upload';
    }

    if (path === '/submission') {
      if (isFilmSubmissionClosed()) {
        showFilmSubmissionClosedAlert();
        window.history.replaceState({}, '', '/');
        return 'home';
      }
      return 'film-submission-selection';
    }

    if (path === '/submission/school') {
      if (isFilmSubmissionClosed()) {
        showFilmSubmissionClosedAlert();
        window.history.replaceState({}, '', '/');
        return 'home';
      }
      return 'film-submission-school';
    }

    if (path === '/submission/university') {
      if (isFilmSubmissionClosed()) {
        showFilmSubmissionClosedAlert();
        window.history.replaceState({}, '', '/');
        return 'home';
      }
      return 'film-submission-university';
    }

    if (path === '/holi-gallery') {
      return 'holi-gallery';
    }

    if (path === '/crew/login' || path === '/crew/login/' || hash === '#hr-crew-login' || hash === '#crew-login') {
      return 'crew-login';
    }

    if ((path === '/crew/dashboard/school' || path === '/crew/dashboard/school/') || hash === '#crew-dashboard-school') {
      return 'crew-dashboard-school';
    }

    if ((path === '/crew/dashboard/university' || path === '/crew/dashboard/university/') || hash === '#crew-dashboard-university') {
      return 'crew-dashboard-university';
    }

    if (path === '/crew/dashboard' || path === '/crew/dashboard/' || hash === '#crew-dashboard') {
      return 'crew-dashboard';
    }

    if (path === '/crew/gallery-review') {
      return 'crew-gallery-review';
    }

    if ((path === '/crew/registrations/school' || path === '/crew/registrations/school/') || hash === '#crew-school-registrations') {
      return 'crew-school-registrations';
    }

    if ((path === '/crew/registrations/university' || path === '/crew/registrations/university/') || hash === '#crew-university-registrations') {
      return 'crew-university-registrations';
    }

    if (hash === '#register-page' || hash === '#register-form') {
      if (!isRegistrationOpen()) {
        showRegistrationUnavailableAlert();
        window.location.hash = '#register';
        return 'home';
      }
      return 'register';
    }

    if (hash === '#register') {
      return 'home';
    }

    if (hash === '#guidelines-university') {
      setSelectedCategory('university');
      return 'guidelines';
    }

    if (hash === '#guidelines-school') {
      setSelectedCategory('school');
      return 'guidelines';
    }

    if (hash === '#guidelines-detail') {
      return 'guidelines';
    }

    if (hash === '#about' || hash.startsWith('#about-')) {
      return 'about';
    }

    if (hash === '#home' || hash === '' || hash === '#guidelines' || hash === '#timeline' || hash === '#contact') {
      return 'home';
    }

    return currentPage;
  }, [currentPage]);

  const clearAuthState = useCallback(() => {
    localStorage.removeItem('crewToken');
    localStorage.removeItem('crewUser');
    sessionStorage.removeItem('crewToken');
    sessionStorage.removeItem('crewUser');
    document.cookie = 'crew_session=; Path=/; Max-Age=0; SameSite=Lax';
  }, []);

  const verifyCrewSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch(`${window.location.origin}/api/crew-session`, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
      });

      const payload = await res.json().catch(() => ({}));
      if (!res.ok || !payload?.success) {
        console.warn('[crew-session] verification failed', {
          ok: res.ok,
          status: res.status,
          message: payload?.message || 'session invalid',
        });
        clearAuthState();
        return false;
      }

      return true;
    } catch (error) {
      console.warn('[crew-session] verification error', {
        message: error instanceof Error ? error.message : 'unknown error',
      });
      clearAuthState();
      return false;
    }
  }, [clearAuthState]);

  useEffect(() => {
    const handleRouteChange = async () => {
      const nextPage = resolveRouteFromLocation();
      if (
        nextPage === 'crew-dashboard'
        || nextPage === 'crew-dashboard-school'
        || nextPage === 'crew-dashboard-university'
        || nextPage === 'crew-gallery-review'
        || nextPage === 'crew-school-registrations'
        || nextPage === 'crew-university-registrations'
      ) {
        const isVerified = await verifyCrewSession();
        if (!isVerified) {
          setCurrentPage('crew-login');
          window.history.pushState({}, '', '/crew/login');
          window.dispatchEvent(new PopStateEvent('popstate'));
          return;
        }
      }

      if (nextPage !== currentPage) {
        setCurrentPage(nextPage);
      }
    };

    void handleRouteChange();
    window.addEventListener('hashchange', handleRouteChange);
    window.addEventListener('popstate', handleRouteChange);
    return () => {
      window.removeEventListener('hashchange', handleRouteChange);
      window.removeEventListener('popstate', handleRouteChange);
    };
  }, [currentPage, resolveRouteFromLocation, verifyCrewSession]);

  const handleOpenCategoryGuidelines = (category: 'university' | 'school') => {
    setSelectedCategory(category);
    setCurrentPage('guidelines');
    window.location.hash = `#guidelines-${category}`;
  };

  const handleBackToHome = () => {
    setCurrentPage('home');
    window.history.pushState({}, '', '/');
    window.location.hash = '#home';
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  };

  const handleLogout = () => {
    clearAuthState();
    setCurrentPage('crew-login');
    window.history.pushState({}, '', '/crew/login');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0 });
  };

  const handleOpenRegistrations = (category: 'school' | 'university') => {
    const nextPage = category === 'school' ? 'crew-school-registrations' : 'crew-university-registrations';
    setCurrentPage(nextPage);
    window.history.pushState({}, '', category === 'school' ? '/crew/registrations/school' : '/crew/registrations/university');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenGalleryReview = () => {
    setCurrentPage('crew-gallery-review');
    window.history.pushState({}, '', '/crew/gallery-review');
    window.dispatchEvent(new PopStateEvent('popstate'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavClick = (href: string) => {
    const currentPath = window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    if (
      (currentPage === 'gallery-upload' && currentPath === '/gallery/upload')
      || (currentPage === 'holi-gallery' && currentPath === '/holi-gallery')
    ) {
      window.history.pushState({}, '', '/');
    }

    if (href === '/holi-gallery') {
      setCurrentPage('holi-gallery');
      window.history.pushState({}, '', href);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Crew Login route
    if (href === '#hr-crew-login' || href === '#crew-login') {
      setCurrentPage('crew-login');
      window.history.pushState({}, '', '/crew/login');
      window.dispatchEvent(new PopStateEvent('popstate'));
      window.scrollTo({ top: 0 });
      return;
    }

    if (href === '#register-page' || href === '#register-form') {
      if (!isRegistrationOpen()) {
        showRegistrationUnavailableAlert();
        return;
      }
      setCurrentPage('register');
      window.location.hash = '#register-page';
      return;
    }

    if (href === '#register') {
      if (isRegistrationClosed()) {
        showRegistrationClosedAlert();
        return;
      }

      const scrollToRegisterSection = () => {
        document.getElementById('register')?.scrollIntoView({ behavior: 'smooth' });
      };

      if (currentPage !== 'home') {
        setCurrentPage('home');
        window.location.hash = '#register';
        window.setTimeout(scrollToRegisterSection, 80);
        return;
      }

      window.location.hash = '#register';
      scrollToRegisterSection();
      return;
    }

    if (href === '#guidelines-university' || href === '#guidelines-school') {
      handleOpenCategoryGuidelines(href.endsWith('university') ? 'university' : 'school');
      return;
    }

    if (href === '#about' || href.startsWith('#about-')) {
      setCurrentPage('about');
      window.location.hash = href;
      window.setTimeout(() => {
        document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }

    const scrollToTarget = () => {
      document.getElementById(href.slice(1))?.scrollIntoView({ behavior: 'smooth' });
    };

    if (currentPage !== 'home') {
      setCurrentPage('home');
      window.location.hash = href;
      window.setTimeout(scrollToTarget, 80);
      return;
    }

    window.location.hash = href;
    scrollToTarget();
  };

  // ── CREW LOGIN PAGE ──
  if (currentPage === 'crew-login') {
    return (
      <>
        {pageLoader}
        <CrewLoginPage
          onBack={handleBackToHome}
          onRegisterClick={() => handleNavClick('#register-page')}
          onLoginSuccess={() => {
            setCurrentPage('crew-dashboard');
            const dashboardPath = '/crew/dashboard';
            if (window.location.pathname !== dashboardPath) {
              window.history.pushState({}, '', dashboardPath);
            }
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </>
    );
  }

  // ── CREW DASHBOARD ──
  if (currentPage === 'crew-dashboard' || currentPage === 'crew-dashboard-school' || currentPage === 'crew-dashboard-university') {
    return (
      <>
        {pageLoader}
        <CrewDashboardPage
          onLogout={handleLogout}
          onOpenRegistrations={handleOpenRegistrations}
          onOpenGalleryReview={handleOpenGalleryReview}
          view={currentPage === 'crew-dashboard-school' ? 'school' : currentPage === 'crew-dashboard-university' ? 'university' : 'all'}
        />
      </>
    );
  }

  if (currentPage === 'crew-gallery-review') {
    return (
      <>
        {pageLoader}
        <CrewGalleryReviewPage
          onLogout={handleLogout}
          onBack={() => {
            setCurrentPage('crew-dashboard');
            window.history.pushState({}, '', '/crew/dashboard');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </>
    );
  }

  if (currentPage === 'crew-school-registrations') {
    return (
      <>
        {pageLoader}
        <SchoolRegistrationsPage
          onLogout={handleLogout}
          onBack={() => {
            setCurrentPage('crew-dashboard');
            window.history.pushState({}, '', '/crew/dashboard');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </>
    );
  }

  if (currentPage === 'crew-university-registrations') {
    return (
      <>
        {pageLoader}
        <UniversityRegistrationsPage
          onLogout={handleLogout}
          onBack={() => {
            setCurrentPage('crew-dashboard');
            window.history.pushState({}, '', '/crew/dashboard');
            window.dispatchEvent(new PopStateEvent('popstate'));
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </>
    );
  }

  // ── GUIDELINES PAGE ──
  if (currentPage === 'guidelines') {
    return (
      <>
        {pageLoader}
        <GuidlinesPage
          key={selectedCategory}
          initialCategory={selectedCategory}
          onBack={handleBackToHome}
          onRegisterClick={() => {
            handleNavClick('#register');
          }}
        />
      </>
    );
  }

  // ── ABOUT PAGE ──
  if (currentPage === 'about') {
    return (
      <>
        {pageLoader}
        <AboutPage onNavigate={handleNavClick} />
        <Footer onNavigate={handleNavClick} />
      </>
    );
  }

  // ── REGISTRATION PAGE ──
  if (currentPage === 'register') {
    return (
      <>
        {pageLoader}
        <RegistrationPage onBack={handleBackToHome} />
      </>
    );
  }

  if (currentPage === 'gallery-upload') {
    return (
      <>
        {pageLoader}
        <Navbar onNavigate={handleNavClick} variant="solid" />
        <GalleryUploadPage />
        <Footer onNavigate={handleNavClick} />
      </>
    );
  }

  if (
    currentPage === 'film-submission-selection'
    || currentPage === 'film-submission-school'
    || currentPage === 'film-submission-university'
  ) {
    return (
      <>
        {pageLoader}
        <Navbar onNavigate={handleNavClick} variant="solid" />
        {currentPage === 'film-submission-selection'
          ? <FilmSubmissionSelectionPage />
          : <FilmSubmissionPage category={currentPage === 'film-submission-school' ? 'school' : 'university'} />}
        <Footer onNavigate={handleNavClick} />
      </>
    );
  }

  if (currentPage === 'holi-gallery') {
    return (
      <>
        {pageLoader}
        <Navbar onNavigate={handleNavClick} variant="solid" />
        <HoliGalleryPage />
        <Footer onNavigate={handleNavClick} />
      </>
    );
  }

  // ── HOME PAGE ──
  return (
    <>
      {pageLoader}
      <HoliAnnouncementModal />
      <Navbar onNavigate={handleNavClick} />
      <main>
        {/* Hero Section */}
        <Hero
          onExploreClick={() => {
            const el = document.getElementById('about-preview');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onRegisterClick={() => handleNavClick('#register')}
        />

        {/* About Section */}
        <section id="about-preview" className="section section--about">
          <picture className="section-bg-art section-bg-art--about" aria-hidden="true">
            <source
              type="image/webp"
              media="(max-width: 768px)"
              srcSet="/images/about-background-480.webp 480w, /images/about-background-960.webp 960w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/images/about-background-960.webp 960w, /images/about-background-1600.webp 1600w"
              sizes="100vw"
            />
            <img
              src="/images/background%20for%20about%20section%20and%20page.png"
              alt=""
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className="section-container">
            <div className="about-section__header">
              <div className="about-section__eyebrow">
                <span>CINERO'26</span>
                <span className="about-section__eyebrow-line" aria-hidden="true" />
              </div>
              <h2 className="about-section__title">ABOUT</h2>
              <p className="section-desc">
                CINERO'26 is an inter-school and inter-university short film festival celebrating
                the stories, ideas, and creative voices of emerging filmmakers.
              </p>
            </div>

            <div className="about-grid">
              <div className="about-card">
                <span className="about-card__num">01 / SPOTLIGHT</span>
                <h3 className="about-card__title">Our Concept</h3>
                <p className="about-card__text">
                  Every story deserves to be told, and every vision deserves the chance to be seen.
                </p>
              </div>

              <div className="about-card">
                <span className="about-card__num">02 / MASTERY</span>
                <h3 className="about-card__title">Our Purpose</h3>
                <p className="about-card__text">
                  Encourage creativity, celebrate diverse perspectives, and support the next generation of filmmakers.
                </p>
              </div>

              <div className="about-card">
                <span className="about-card__num">03 / HORIZONS</span>
                <h3 className="about-card__title">Two Categories</h3>
                <p className="about-card__text">
                  A shared platform for school students and university undergraduates to express themselves through film.
                </p>
              </div>
            </div>
            <div className="about-preview__actions">
              <button
                type="button"
                className="about-preview__button"
                onClick={() => handleNavClick('#about')}
              >
                <span>Discover Our Story</span>
                <span className="about-preview__button-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Timeline Section */}
        <TimelineSection />

        {/* Guidelines Section on Home Page */}
        <GuidelinesSection onSelectCategory={handleOpenCategoryGuidelines} />

        {/* Register Section */}
        <section id="register" className="section section--register">
          <picture className="section-bg-art section-bg-art--register" aria-hidden="true">
            <source
              type="image/webp"
              media="(max-width: 768px)"
              srcSet="/images/registration-background-480.webp 480w, /images/registration-background-960.webp 960w"
              sizes="100vw"
            />
            <source
              type="image/webp"
              srcSet="/images/registration-background-960.webp 960w, /images/registration-background-1600.webp 1600w"
              sizes="100vw"
            />
            <img
              src="/images/background%20for%20registration%20section%20and%20page.png"
              alt=""
              width={1672}
              height={941}
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className="section-container">
            <div className="register-card">
              <div className="guidelines-section__eyebrow register-card__eyebrow">
                <span className="eyebrow-text">CINERO'26</span>
                <span className="eyebrow-line" />
              </div>
              <h2 className="register-card__title">REGISTRATION</h2>
              <p>
                Register your film crew and team entry for CINERO'26.<br />
                Be heard, be recognized, and take the first step towards the spotlight.
              </p>
              <button
                type="button"
                className="register-btn"
                onClick={() => handleNavClick('#register-page')}
              >
                <span>Register Your Team</span>
                <span className="about-preview__button-arrow" aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <ContactSection />
      </main>

      {/* Professional Industry-Level Footer */}
      <Footer onNavigate={handleNavClick} />
    </>
  );
}

export default App;
