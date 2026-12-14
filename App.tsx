
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Apple, PlayCircle, CheckCircle2, Scan, Activity, 
  ShieldCheck, BrainCircuit, HeartPulse, ChevronRight, ChevronDown, 
  Menu, X, Star, Globe,
  Accessibility, Footprints, Smile, Dumbbell, History,
  ArrowLeft, School, User, Heart, Zap, Timer, Star as StarIcon, Quote,
  Facebook, Instagram, MessageSquare, Trophy, Flame, BatteryCharging, TrendingUp
} from 'lucide-react';
import { UserRole, Sport } from './types';
import { translations } from './translations';
import AppointmentModal from './components/AppointmentModal';
import FAQ from './components/FAQ';
import Programs from './components/Programs';
import pagesData from './data/pages.json';
import { PricingPage } from './components/PricingPage';
import PrivacyPolicy from './components/PrivacyPolicy';

// Pantone Color Codes
const COLORS = {
  NAVY: '#002337', // Pantone 539 C
  TEAL: '#005776', // Pantone 634 C
  GRAY: '#69686C', // Cool Gray 10 C (Used for borders only now)
  WHITE: '#FFFFFF' // Blanc
};

// Logo component now uses the actual client logo
const ProAthleteLogo = ({ className = "w-12 h-12", animate = false }: { className?: string; animate?: boolean }) => (
  <motion.img 
    src="https://assets.bigvu.tv/image/69651f9b96b4ad5756466e3c/asset.png"
    alt="Pro Athlete Logo"
    className={className}
    animate={animate ? { rotate: 360 } : {}}
    transition={animate ? { duration: 40, repeat: Infinity, ease: "linear" } : {}}
  />
);

const PARTNERS: { name: string; logo: string; className?: string }[] = [
  { name: 'Basketball Québec', logo: 'https://assets.bigvu.tv/image/697b99d650728d07219f3857/asset.png' },
  { name: 'TeamSnap', logo: '/partners/teamsnap-white.svg', className: 'h-8 md:h-12' }
];

const ALL_PARTNERS = PARTNERS;

const WhistleIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 5c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v2H9V5Z" />
    <path d="M15 7h5a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-5" />
    <path d="M6 15h9a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2H6a4 4 0 0 0-4 4v0a4 4 0 0 0 6 4Z" />
    <circle cx="9" cy="11" r="1" />
  </svg>
);

const RunningIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M17 12h-3l-2-2.5L14 7l-2-3-3 4-2-1" />
    <path d="M8 15l-1 4" />
    <path d="M11 15l2 4" />
    <path d="M11 12l2-1" />
    <circle cx="15" cy="4" r="1" />
  </svg>
);

const SweatSmileIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
    <path d="M8 13c1 1.5 2 2 4 2s3-0.5 4-2" />
    <path d="M9 9h.01M15 9h.01" />
    <path d="M17 5.5c-.3.5-1 1-1.5 1s-1-.5-1-1 1-1 1.5-1 1 .5 1 1z" />
  </svg>
);

const LogoMarquee = ({ partners }: { partners: { name: string; logo: string; className?: string }[] }) => {
  // Create a large enough set to fill wide screens.
  // 12 repeats ensures enough length for most screens before the wrap happens.
  const repeated = Array(12).fill(partners).flat();

  return (
    <div className="w-full overflow-hidden"
         style={{ maskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 10%, black 90%, transparent)' }}>
      <div className="flex w-max animate-marquee hover:[animation-play-state:paused] gap-12 md:gap-32 items-center">
        {/* We double the content to allow the -50% translate to work seamlessly */}
        {[...repeated, ...repeated].map((partner, i) => (
          <img 
            key={i}
            src={partner.logo} 
            alt={partner.name} 
            className={`${partner.className || 'h-12 md:h-20'} w-auto object-contain transition-all duration-300 cursor-pointer hover:scale-105`}
          />
        ))}
      </div>
    </div>
  );
};

type Page = 'home' | 'programs' | 'pricing';
// Address, title and description of each page in English and French (also used at build time to make
// one HTML file per page, so Google and link previews get the right language: see vite.config.ts)
const PAGES = pagesData as Record<Page, { path: { en: string; fr: string }; title: { en: string; fr: string }; description: { en: string; fr: string } }>;
const pageFromPath = (path: string): Page => {
  const clean = path.endsWith('/') ? path : path + '/';
  for (const [page, info] of Object.entries(PAGES)) {
    if (page !== 'home' && (clean === info.path.en || clean === info.path.fr)) return page as Page;
  }
  return 'home';
};

const App: React.FC = () => {
  // French when the address starts with /fr/ (or the older ?lang=fr)
  const [lang, setLang] = useState<'en' | 'fr'>(() =>
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).get('lang') === 'fr' || /^\/fr(\/|$)/.test(window.location.pathname))
      ? 'fr'
      : 'en'
  );
  const [activeRole, setActiveRole] = useState<UserRole>('ATHLETES');
  const [isAppointmentOpen, setIsAppointmentOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  // Separate pages, each with its own address: /programs/, /pricing/ (FR: /fr/programmes/, /fr/tarifs/). Features are a section of the Programs page (#features).
  const [currentPage, setCurrentPage] = useState<Page>(() =>
    typeof window !== 'undefined' ? pageFromPath(window.location.pathname) : 'home'
  );
  
  const t = translations[lang];

  const pageUrl = (page: Page, l: 'en' | 'fr' = lang) => PAGES[page].path[l];
  // Go to a page: update the address bar (so each page can be shared and found on Google) and scroll to the top
  const goToPage = (page: Page, e?: React.MouseEvent) => {
    e?.preventDefault();
    setIsMobileMenuOpen(false);
    if (page !== currentPage || window.location.pathname !== pageUrl(page)) {
      window.history.pushState({}, '', pageUrl(page));
    }
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };
  // Features section of the Programs page (the old Features page)
  const goToFeatures = (e?: React.MouseEvent) => {
    goToPage('programs', e);
    setTimeout(() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }), 100);
  };
  // Show the homepage (keeps any #section in the address), used before scrolling to a homepage section
  const goHome = () => {
    if (currentPage !== 'home') window.history.pushState({}, '', pageUrl('home'));
    setCurrentPage('home');
  };
  // Back/forward buttons
  useEffect(() => {
    const onPop = () => setCurrentPage(pageFromPath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  // Keep the address in the current language (e.g. the FR/EN button on the homepage switches / and /fr/), keeping any #section
  useEffect(() => {
    const target = PAGES[currentPage].path[lang];
    if (window.location.pathname !== target || window.location.search.includes('lang=')) {
      window.history.replaceState({}, '', target + window.location.hash);
    }
  }, [lang, currentPage]);
  // Title, description and canonical address of each page
  useEffect(() => {
    const info = PAGES[currentPage];
    document.title = info.title[lang];
    document.documentElement.lang = lang;
    document.querySelector('meta[name="description"]')?.setAttribute('content', info.description[lang]);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', 'https://www.proathlete.ca' + info.path[lang]);
  }, [currentPage, lang]);

  // Open the right section when arriving from another page (e.g. /#pricing from Resources)
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (!hash) return;
    if (hash === 'features' && pageFromPath(window.location.pathname) === 'programs') {
      setTimeout(() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }), 300);
      return;
    }
    if (hash === 'pricing' || hash === 'features' || hash === 'programs') {
      const l = new URLSearchParams(window.location.search).get('lang') === 'fr' || /^\/fr(\/|$)/.test(window.location.pathname) ? 'fr' : 'en';
      const page: Page = hash === 'features' ? 'programs' : hash;
      window.history.replaceState({}, '', PAGES[page].path[l] + (hash === 'features' ? '#features' : ''));
      setCurrentPage(page);
      window.scrollTo(0, 0);
      if (hash === 'features') setTimeout(() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }), 300);
      return;
    }
    if (hash === 'contact') { setIsAppointmentOpen(true); return; }
    setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' }), 300);
  }, []);

  // FAQ links (#faq, or #faq-parents etc. to open a persona tab): show the homepage and close the mobile menu
  useEffect(() => {
    const onHash = () => {
      if (!window.location.hash.startsWith('#faq')) return;
      setIsMobileMenuOpen(false);
      setCurrentPage('home');
      const home = /^\/fr(\/|$)/.test(window.location.pathname) ? '/fr/' : '/';
      if (window.location.pathname !== home) window.history.replaceState({}, '', home + window.location.hash);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);
  const FAQ_URL = PAGES.home.path[lang] + '#faq';
  const goToFaq = (e: React.MouseEvent) => {
    e.preventDefault();
    goHome();
    setTimeout(() => document.getElementById('faq')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const RESOURCES_URL = lang === 'fr' ? '/fr/ressources/' : '/resources/';
  const RESOURCES_MENU = lang === 'fr'
    ? [
        { href: '/fr/ressources/prevention-blessures-sportives/', label: 'Guide : prévention des blessures', desc: 'Le guide complet pour athlètes, parents et coachs' },
        { href: '/fr/ressources/gratuites/', label: 'Ressources gratuites', desc: 'Formations vidéo, guides PDF et encore plus' },
        { href: '/fr/ressources/articles/', label: 'Articles', desc: 'Conseils de prévention et performance' },
        { href: '/fr/#faq', label: 'Questions fréquentes', desc: 'Réponses pour athlètes, parents, coachs et directeurs' },
      ]
    : [
        { href: '/resources/injury-prevention/', label: 'Injury prevention guide', desc: 'The complete guide for athletes, parents and coaches' },
        { href: '/resources/free/', label: 'Free resources', desc: 'Video courses, PDF guides, and more' },
        { href: '/resources/articles/', label: 'Articles', desc: 'Injury prevention and performance tips' },
        { href: '/#faq', label: 'FAQ', desc: 'Answers for athletes, parents, coaches and directors' },
      ];
  // Opens the contact form and reports it to Google Analytics
  const openContact = (source: string) => {
    (window as any).gtag?.('event', 'open_contact_form', { source });
    setIsAppointmentOpen(true);
  };
  // Mobile menu: go to a section and close the menu
  const goToSection = (item: string) => {
    setIsMobileMenuOpen(false);
    if (item === 'Home' || item === 'Pricing' || item === 'Programs') { goToPage(item.toLowerCase() as Page); return; }
    goHome();
    setTimeout(() => document.getElementById(item.toLowerCase())?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const APPLE_STORE_URL = "https://apps.apple.com/ca/app/pro-athlete-training-app/id6768344217";
  const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=ca.proathlete.proathlete&hl=en_CA";
  // Phone mockup in the hero: visitors tap it (Clarity dead clicks), so it opens the store for their device.
  const isAndroid = typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent);
  const MOCKUP_STORE_URL = isAndroid ? GOOGLE_PLAY_URL : APPLE_STORE_URL;

  // Mobile sticky download bar: shows once the hero download buttons have scrolled away,
  // hides again over the footer so it never covers the footer links.
  const heroCtaRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLElement>(null);
  const [heroCtaPassed, setHeroCtaPassed] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observers: IntersectionObserver[] = [];
    if (heroCtaRef.current) {
      const o = new IntersectionObserver(([entry]) => {
        setHeroCtaPassed(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      o.observe(heroCtaRef.current);
      observers.push(o);
    }
    if (footerRef.current) {
      const o = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
      o.observe(footerRef.current);
      observers.push(o);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, [currentPage]);

  const currentRoleData = (t.roles as any)[activeRole];
  const roleDescription = currentRoleData.desc;

  return (
    <div className="bg-[#002337] text-white min-h-screen selection:bg-[#005776] selection:text-white">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 60s linear infinite;
        }
      `}</style>
      
      <nav className="fixed top-0 w-full z-50 bg-[#002337]/90 backdrop-blur-md border-b border-white/10 px-4 md:px-16 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => {
              goHome();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }} 
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            title="PRO ATHLETE"
          >
            <ProAthleteLogo className="w-10 h-10" />
            <span className="font-heading text-xl md:text-2xl font-black italic uppercase whitespace-nowrap">PRO <span className="text-white">ATHLETE</span></span>
          </button>
        </div>
        
        <div className="hidden xl:flex gap-6 items-center">
          <div className="flex gap-5 2xl:gap-8 text-[10px] font-bold uppercase tracking-[0.2em] items-center whitespace-nowrap">
            {['Home', 'Founder', 'Programs', 'Pricing', 'Community'].map(item => {
              const page = ({ Home: 'home', Programs: 'programs', Pricing: 'pricing' } as Record<string, Page>)[item];
              const label = (t.nav as any)[item.toLowerCase()] || item;

              // Home, Programs, Features and Pricing are separate pages (real links, so Google can find them)
              if (page) {
                return (
                  <a
                    key={item}
                    href={pageUrl(page)}
                    onClick={(e) => goToPage(page, e)}
                    className={`transition-all duration-300 px-3 py-1.5 ${item === 'Programs' && lang === 'fr' ? 'rounded-2xl text-center leading-[1.35]' : 'rounded-full'} ${
                      currentPage === page
                        ? 'bg-[#5CE1E6] text-[#002337] font-black shadow-lg shadow-[#5CE1E6]/20'
                        : 'hover:text-[#5CE1E6] text-white/80'
                    }`}
                  >
                    {item === 'Programs' && lang === 'fr' ? <>Programmes<br />d'entraînement</> : label}
                  </a>
                );
              }

              return (
                <button
                  key={item}
                  onClick={() => {
                    goHome();
                    setTimeout(() => {
                      const element = document.getElementById(item.toLowerCase());
                      if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                      }
                    }, 50);
                  }}
                  className="hover:text-[#5CE1E6] text-white/80 transition-colors"
                >
                  {label}
                </button>
              );
            })}
            <div className="relative group">
              <a href={RESOURCES_URL} className="normal-case hover:text-[#5CE1E6] text-white/80 transition-colors inline-flex items-center gap-1.5" aria-haspopup="true">
                {t.nav.resources}
                <ChevronDown size={12} className="transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
              </a>
              <div className="absolute left-[-16px] top-full pt-4 z-50 hidden group-hover:block group-focus-within:block">
                <div className="w-[290px] bg-[#001726] border border-white/10 rounded-2xl p-2 shadow-2xl shadow-black/50 flex flex-col gap-0.5 normal-case tracking-normal whitespace-normal">
                  {RESOURCES_MENU.map(link => (
                    <a key={link.href} href={link.href} className="flex flex-col gap-1 px-3.5 py-3 rounded-xl hover:bg-white/5 transition-colors">
                      <span className="text-sm font-bold text-white">{link.label}</span>
                      <span className="text-xs font-medium text-white/60">{link.desc}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="h-4 w-px bg-white/20 mx-2" />
          <button 
            onClick={() => setLang(prev => prev === 'en' ? 'fr' : 'en')}
            className="flex items-center gap-1.5 text-[10px] font-black hover:text-[#005776] transition-colors tracking-widest border border-white/20 px-3 py-1.5 rounded-full"
          >
            <Globe size={12} /> {lang.toUpperCase()}
          </button>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-4 md:gap-6">
          <div className="hidden md:flex xl:hidden 2xl:flex items-center gap-4 border-r border-white/20 pr-6">
            <a href="https://www.facebook.com/proathletebasketball/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#005776] transition-colors" title="Facebook" aria-label="Facebook">
              <Facebook size={20} />
            </a>
            <a href="https://www.instagram.com/proathlete.app/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#005776] transition-colors" title="Instagram" aria-label="Instagram">
              <Instagram size={20} />
            </a>
          </div>

          <button 
            onClick={() => openContact('header')}
            className="flex items-center gap-2 whitespace-nowrap bg-[#005776] text-white px-3 sm:px-4 md:px-6 py-1.5 sm:py-2 rounded-full font-bold text-xs md:text-sm hover:bg-white hover:text-[#002337] transition-all"
          >
            <MessageSquare size={16} className="hidden sm:block" /> 
            <span className="hidden sm:inline">{t.nav.talkToUs}</span>
            <span className="sm:hidden">Contact</span>
          </button>

          <button 
            onClick={() => setLang(prev => prev === 'en' ? 'fr' : 'en')}
            className="xl:hidden flex items-center gap-1.5 text-[10px] font-black hover:text-[#005776] transition-colors tracking-widest border border-white/20 px-2.5 py-1.5 rounded-full"
          >
            <Globe size={12} /> {lang.toUpperCase()}
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(prev => !prev)}
            className="xl:hidden flex items-center justify-center w-9 h-9 rounded-full border border-white/20 hover:border-white transition-colors"
            aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {isMobileMenuOpen && (
          <div className="xl:hidden absolute top-full left-0 w-full bg-[#002337] border-b border-white/10 shadow-2xl">
            <div className="flex flex-col px-6 py-2">
              {['Home', 'Founder', 'Programs', 'Pricing', 'Community'].map(item => (
                <button
                  key={item}
                  onClick={() => goToSection(item)}
                  className="text-left py-4 border-b border-white/10 text-xs font-bold uppercase tracking-[0.2em] text-white/80 hover:text-[#5CE1E6] transition-colors"
                >
                  {(t.nav as any)[item.toLowerCase()] || item}
                </button>
              ))}
              <a href={RESOURCES_URL} className="pt-4 pb-2 text-xs font-bold uppercase tracking-[0.2em] text-white/80 hover:text-[#5CE1E6] transition-colors">
                {t.nav.resources}
              </a>
              <div className="flex flex-col pl-4 pb-3 border-b border-white/10">
                {RESOURCES_MENU.map(link => (
                  <a key={link.href} href={link.href} className="py-2.5 text-sm font-semibold text-white/80 hover:text-[#5CE1E6] transition-colors">
                    {link.label}
                    <span className="block text-xs font-medium text-white/50">{link.desc}</span>
                  </a>
                ))}
              </div>
              <div className="flex items-center gap-6 py-4">
                <a href="https://www.facebook.com/proathletebasketball/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#5CE1E6] transition-colors" aria-label="Facebook">
                  <Facebook size={20} />
                </a>
                <a href="https://www.instagram.com/proathlete.app/" target="_blank" rel="noopener noreferrer" className="text-white hover:text-[#5CE1E6] transition-colors" aria-label="Instagram">
                  <Instagram size={20} />
                </a>
              </div>
            </div>
          </div>
        )}
      </nav>

      {currentPage === 'pricing' ? (
        <PricingPage 
          lang={lang} 
          activeSport="ALL" 
          section="pricing"
          onContactClick={() => openContact(currentPage)} 
          onBackToHome={() => goToPage('home')}
          onPricingClick={() => goToPage('pricing')}
          onFeaturesClick={() => goToFeatures()}
        />
      ) : currentPage === 'programs' ? (
        <Programs
          lang={lang}
          variant="full"
          storeUrl={MOCKUP_STORE_URL}
          onContactClick={() => openContact('programs')}
          onPricingClick={() => goToPage('pricing')}
          onBackToHome={() => goToPage('home')}
        />
      ) : (
        <>
          {/* HERO SECTION WITH VIDEO BACKGROUND & MOBILE APP MOCKUP */}
      <section className="relative min-h-screen flex items-center overflow-hidden py-24 sm:py-28 lg:py-32 px-4 sm:px-6 lg:px-8">
        {/* Video Background */}
        <div className="absolute inset-0 w-full h-full pointer-events-none">
          <video 
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay 
            muted 
            loop 
            playsInline
          >
            <source src="https://assets.bigvu.tv/video/69651fc2b4517a3552cd569f/2c36455f-2105-4f80-a137-3108e40260a6/asset_1080.mp4" type="video/mp4" />
          </video>
          {/* Dark teal overlay for optimal contrast and readability */}
          <div className="absolute inset-0 bg-[#002337]/75" />
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 max-w-7xl mx-auto w-full pt-12 sm:pt-16 lg:pt-0">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-stretch">
            {/* Left Column: Heading, Description & Download CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="lg:col-span-7 flex flex-col justify-between items-start text-left"
            >
              <div>
                <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.25rem] xl:text-[6.5rem] font-heading font-black italic leading-[0.88] uppercase tracking-tight text-white mb-4">
                  {lang === 'fr' ? (
                    <>
                      PERFORME.<br/>
                      PRÉVIENS.<br/>
                      JOUE PLUS<br/>
                      LONGTEMPS.
                    </>
                  ) : (
                    <>
                      PERFORM.<br/>
                      PREVENT.<br/>
                      PLAY<br/>
                      LONGER.
                    </>
                  )}
                </h1>

                {/* Bold Red Accent Bar matching screenshot */}
                <div 
                  className={`h-2 sm:h-2.5 bg-[#DC2626] mb-6 sm:mb-8 ${
                    lang === 'fr' ? 'w-56 sm:w-72 md:w-88' : 'w-48 sm:w-60 md:w-72'
                  }`} 
                />

                {/* First sentence (what it is, who made it) stands out; the second explains what's inside */}
                <p className="text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mb-8 text-pretty">
                  <span className="block font-semibold text-white">{t.hero.desc.split(/(?<=\.)\s/)[0]}</span>
                  <span className="block mt-2 font-light text-white/85">{t.hero.desc.split(/(?<=\.)\s/).slice(1).join(' ')}</span>
                </p>
              </div>

              {/* App Store & Google Play CTA Buttons */}
              <div ref={heroCtaRef} data-cta="hero" className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mt-auto">
                <a 
                  href={APPLE_STORE_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-[#005776] hover:bg-[#006b91] text-white px-6 sm:px-7 py-3 rounded-2xl font-bold transition-all shadow-lg shadow-[#005776]/40 hover:scale-[1.02] active:scale-[0.98]"
                >
                  <Apple size={26} className="shrink-0" /> 
                  <div className="text-left">
                    <div className="text-[9px] sm:text-[10px] text-white/90 uppercase tracking-wider font-semibold">{t.hero.appStore}</div>
                    <div className="text-base sm:text-lg font-bold leading-tight">App Store</div>
                  </div>
                </a>
                <a 
                  href={GOOGLE_PLAY_URL} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 bg-transparent hover:bg-white/10 border border-white/25 hover:border-white text-white px-6 sm:px-7 py-3 rounded-2xl font-bold transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <PlayCircle size={26} className="text-[#5CE1E6] shrink-0" />
                  <div className="text-left">
                    <div className="text-[9px] sm:text-[10px] text-white/80 uppercase tracking-wider font-semibold">{t.hero.googlePlay}</div>
                    <div className="text-base sm:text-lg font-bold leading-tight text-white">Google Play</div>
                  </div>
                </a>
              </div>

              {/* What is free vs premium, right where people decide to download */}
              <p className="mt-4 flex items-start gap-2 text-xs sm:text-sm text-white/80 max-w-2xl text-pretty">
                <CheckCircle2 size={16} className="text-[#5CE1E6] shrink-0 mt-0.5" />
                <span>
                  {t.hero.offer}
                  {' · '}
                  <a
                    href={pageUrl('pricing')}
                    onClick={(e) => goToPage('pricing', e)}
                    className="font-semibold text-white underline decoration-[#5CE1E6] underline-offset-4 hover:text-[#5CE1E6] transition-colors"
                  >
                    {lang === 'fr' ? 'Premium dès 19,99 $/mois' : 'Premium from $19.99/month'}
                  </a>
                </span>
              </p>
            </motion.div>

            {/* Right Column: Embedded Mobile App Mockup */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.15 }}
              className="lg:col-span-5 flex flex-col items-center justify-center lg:items-end lg:justify-stretch mt-8 lg:mt-0 h-full"
            >
              <div className="relative w-full max-w-[275px] sm:max-w-[323px] md:max-w-[361px] lg:max-w-none lg:w-auto lg:h-full flex items-center lg:items-stretch justify-center lg:justify-end">
                <a
                  href={MOCKUP_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={lang === 'fr' ? "Télécharger l'application PRO ATHLETE" : 'Download the PRO ATHLETE app'}
                  title={lang === 'fr' ? "Télécharger l'application" : 'Download the app'}
                  className="group relative overflow-hidden rounded-[36px] sm:rounded-[42px] md:rounded-[46px] lg:rounded-[48px] h-auto lg:h-full aspect-[352/762] max-h-[520px] sm:max-h-[580px] lg:max-h-full flex items-center justify-center cursor-pointer transition-transform hover:scale-[1.01]"
                >
                  <video
                    className="w-full h-full object-contain select-none pointer-events-none"
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="auto"
                  >
                    <source src="/phone-preview.mp4" type="video/mp4" />
                    <source src="https://assets.bigvu.tv/video/6a959f1e9404970da2a8ed3d/4ea1c1c0-c5c5-4e40-9e87-fe0246598f8b/temp_bgNaQsIo_480.mp4" type="video/mp4" />
                  </video>
                  <span className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#005776] px-4 py-2 text-[10px] sm:text-xs font-bold uppercase tracking-wider text-white shadow-lg shadow-black/40 group-hover:bg-[#006b91]">
                    {lang === 'fr' ? "Essayer l'app gratuitement" : 'Try the app for free'}
                  </span>
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* What the app includes */}
      <section className="bg-[#001f30] py-10 md:py-14 px-4 border-b border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {t.hero.pillars.map((pillar: { title: string; desc: string }, i: number) => {
            const Icon = [Dumbbell, Flame, BatteryCharging, TrendingUp][i];
            // Each card opens the Programs page
            const target: Page = 'programs';
            return (
              <a
                key={pillar.title}
                href={pageUrl(target)}
                onClick={(e) => goToPage(target, e)}
                className="group flex flex-col items-start gap-3 p-5 md:p-6 rounded-2xl bg-[#002337] border border-white/10 hover:border-[#5CE1E6]/60 hover:bg-[#002b42] transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-[#005776]/30 flex items-center justify-center">
                  <Icon size={20} className="text-[#5CE1E6]" />
                </div>
                <div className="font-heading font-black italic uppercase tracking-wide text-white text-lg md:text-xl">{pillar.title}</div>
                <p className="text-white/80 text-xs sm:text-sm leading-relaxed">{pillar.desc}</p>
                <span className="mt-auto inline-flex items-center gap-1 text-[#5CE1E6] text-[10px] sm:text-xs font-bold uppercase tracking-widest group-hover:gap-2 transition-all">
                  {lang === 'fr' ? 'En savoir plus' : 'Learn more'} <ChevronRight size={14} />
                </span>
              </a>
            );
          })}
        </div>
      </section>

      {/* Partners Section */}
      <section className="bg-[#002337] py-10 md:py-20 px-4 border-b border-white/5">
        <div className="max-w-7xl mx-auto">
           <h3 className="text-center font-medium text-white/90 text-sm md:text-base tracking-wide mb-8 md:mb-10 uppercase">
             {t.partners.trustedTitle}
           </h3>
           <LogoMarquee partners={ALL_PARTNERS} />
        </div>
      </section>

      {/* Role Switcher Section */}
      <section id="mission" className="py-12 md:py-20 lg:py-32 px-4 md:px-6 bg-[#002337]">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl md:text-6xl font-heading font-black italic mb-4 md:mb-6 uppercase tracking-tight">{t.entrance.title}</h2>
          <p className="text-center text-white/80 text-sm sm:text-base md:text-lg mb-8 md:mb-12 max-w-2xl mx-auto text-balance">{t.entrance.lead}</p>
          
          <div className="flex justify-center mb-12 md:mb-16 lg:mb-24 overflow-x-auto hide-scrollbar pb-2">
            <div className="bg-[#005776]/10 p-1.5 rounded-full border border-white/20 flex gap-1 whitespace-nowrap">
              {(['COACHES', 'ATHLETES', 'ATHLETIC_DIRECTORS', 'PARENTS'] as UserRole[]).map(role => (
                <button
                  key={role}
                  onClick={() => setActiveRole(role)}
                  className={`px-4 sm:px-6 md:px-8 py-2 md:py-3 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest transition-all ${
                    activeRole === role ? 'bg-[#005776] text-white' : 'text-white hover:text-white'
                  }`}
                >
                  {role === 'COACHES' ? t.entrance.coaches : 
                   role === 'PARENTS' ? t.entrance.parents : 
                   role === 'ATHLETES' ? t.entrance.athletes : t.entrance.athleticDirectors}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-20 items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeRole + lang}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <div className="font-mono text-[10px] text-white bg-[#005776]/10 border border-white/10 p-4 rounded-xl mb-6 md:mb-10 max-w-md">
                  {currentRoleData.badge}
                </div>
                <h3 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-heading font-black italic mb-6 md:mb-8 leading-tight tracking-tight">
                  {currentRoleData.title}
                </h3>
                <p className="text-base sm:text-lg md:text-xl text-white leading-relaxed mb-6 md:mb-8">
                  {roleDescription}
                </p>
                {/* Athletes and parents download the app; coaches and athletic directors talk to us */}
                {activeRole === 'ATHLETES' || activeRole === 'PARENTS' ? (
                  <a
                    href={MOCKUP_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => (window as any).gtag?.('event', 'role_cta', { role: activeRole })}
                    className="inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors group"
                  >
                    {currentRoleData.cta} <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openContact('role_' + activeRole.toLowerCase())}
                    className="inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-6 py-3 rounded-full font-bold uppercase tracking-[0.15em] text-xs transition-colors group"
                  >
                    {currentRoleData.cta} <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="space-y-3 md:space-y-4">
              {currentRoleData.features.map((feature: any, i: number) => (
                <motion.div
                  key={activeRole + i + lang}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-[#005776]/10 border border-white/10 p-5 sm:p-6 md:p-8 rounded-2xl flex items-start gap-4 md:gap-5 group hover:border-[#005776] transition-colors"
                >
                  <div className="p-2 md:p-3 rounded-full bg-[#005776]/20 group-hover:bg-[#005776] transition-colors shrink-0">
                    <CheckCircle2 className="text-white w-4 h-4 md:w-6 md:h-6" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-lg md:text-xl font-bold mb-1">{feature.title}</h4>
                    <p className="text-white text-xs sm:text-sm group-hover:text-white transition-colors">{feature.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Founder Section */}
      <section id="founder" className="py-12 md:py-20 lg:py-32 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-[#002337] to-[#001f30]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            {/* Left Column: Story & Stats */}
            <div className="lg:col-span-7 flex flex-col items-start text-left">
              <div className="inline-flex items-center gap-2 bg-[#005776]/20 border border-[#5CE1E6]/30 px-3.5 py-1.5 rounded-full text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-[#5CE1E6] mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-[#5CE1E6]" />
                {t.founder.tag}
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-heading font-black italic leading-[1.08] mb-4 uppercase text-white tracking-tight text-balance">
                {t.founder.title}
              </h2>
              <p className="text-[#5CE1E6] italic text-sm sm:text-base mb-6 md:mb-8">{t.founder.quote}</p>

              <div className="space-y-6 text-sm sm:text-base text-white/85 font-light leading-relaxed max-w-xl">
                <div className="space-y-2">
                  <h3 className="text-base sm:text-lg font-heading font-black italic uppercase tracking-wider text-white">
                    <span className="text-[#5CE1E6]">{t.founder.founder1.name}</span> — {t.founder.founder1.role}
                  </h3>
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {t.founder.founder1.creds.map((c: string) => (
                      <li key={c} className="text-[11px] sm:text-xs font-semibold text-white bg-[#005776]/30 border border-[#5CE1E6]/25 rounded-full px-3 py-1">{c}</li>
                    ))}
                  </ul>
                  <p className="text-white/80 leading-relaxed font-light text-sm sm:text-base">
                    {t.founder.founder1.bio}
                  </p>
                </div>

                <div className="space-y-2 pt-2">
                  <h3 className="text-base sm:text-lg font-heading font-black italic uppercase tracking-wider text-white">
                    <span className="text-[#5CE1E6]">{t.founder.founder2.name}</span> — {t.founder.founder2.role}
                  </h3>
                  <ul className="flex flex-wrap gap-2 pt-1">
                    {t.founder.founder2.creds.map((c: string) => (
                      <li key={c} className="text-[11px] sm:text-xs font-semibold text-white bg-[#005776]/30 border border-[#5CE1E6]/25 rounded-full px-3 py-1">{c}</li>
                    ))}
                  </ul>
                  <p className="text-white/80 leading-relaxed font-light text-sm sm:text-base">
                    {t.founder.founder2.bio}
                  </p>
                </div>
              </div>

              <p className="mt-6 text-sm sm:text-base text-white/85 max-w-xl">{t.founder.team}</p>
              <div className="flex flex-wrap justify-start gap-x-8 gap-y-6 sm:gap-x-10 mt-8 sm:mt-10 pt-8 border-t border-white/10 w-full max-w-xl">
                {t.founder.stats.map((stat: { value: string; label: string }) => (
                  <div key={stat.label}>
                    <div className="text-3xl sm:text-4xl md:text-5xl font-black italic text-white mb-1.5 font-heading whitespace-nowrap">{stat.value}</div>
                    <div className="text-[10px] sm:text-xs tracking-widest text-white/70 uppercase max-w-[180px] leading-tight font-semibold">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Column: Video Embed & Photo Underneath */}
            <div className="lg:col-span-5 w-full flex flex-col gap-5 sm:gap-6 items-center justify-center">
              <div className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-[#001726]">
                <iframe
                  key={lang}
                  src={
                    lang === 'fr'
                      ? "https://desk.bigvu.tv/embed/6a46c5dece88297190dfe38a/6a46c5dece88297190dfe392"
                      : "https://desk.bigvu.tv/embed/6a46c7f0ce88297190e01216/6a46c7f1ce88297190e01225"
                  }
                  title={lang === 'fr' ? "PRO ATHLETE - Rencontrez les fondatrices" : "PRO ATHLETE - Meet the Founders"}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>

              {/* Photo Under Video */}
              <div className="relative w-full rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-[#001726]">
                <img
                  src="https://assets.bigvu.tv/image/6aa8269fbe3f4bc30a49a1ed/asset.jpeg"
                  alt="Elyse Jobin & Léa Couture Fernandez"
                  className="w-full h-auto object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Programs preview (full version on the Programs page) */}
      <Programs
        lang={lang}
        variant="teaser"
        storeUrl={MOCKUP_STORE_URL}
        onContactClick={() => openContact('programs')}
        onPricingClick={() => goToPage('pricing')}
        onSeeAll={() => goToPage('programs')}
      />

      {/* Testimonials Section */}
      <section id="community" className="py-12 md:py-20 lg:py-32 px-4 bg-[#001f30] border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-center text-3xl sm:text-4xl md:text-6xl font-heading font-black italic mb-12 md:mb-16 uppercase tracking-tight">{t.testimonials.title}</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 lg:gap-8">
            {t.testimonials.list.map((testimonial: any, i: number) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-[#002337] border border-white/10 p-6 sm:p-8 rounded-2xl md:rounded-3xl hover:border-[#005776] transition-all"
              >
                <div className="flex flex-col md:flex-row gap-6 items-start h-full">
                  {testimonial.image ? (
                    <div className="shrink-0">
                      <img 
                        src={testimonial.image} 
                        alt={testimonial.author} 
                        className="w-16 h-16 md:w-20 md:h-20 rounded-full object-cover border-2 border-[#005776]/30"
                      />
                    </div>
                  ) : (
                    <div className="shrink-0 w-16 h-16 md:w-20 md:h-20 rounded-full bg-[#005776]/20 flex items-center justify-center border-2 border-[#005776]/30">
                        <User size={32} className="text-[#005776]" />
                    </div>
                  )}
                  
                  <div className="flex-1 flex flex-col h-full justify-between">
                    <div>
                      <Quote className="text-[#005776] w-6 h-6 md:w-8 md:h-8 mb-4" />
                      <p className="text-white text-xs sm:text-sm md:text-base leading-relaxed mb-6 italic">"{testimonial.content}"</p>
                    </div>
                    <div>
                      <div className="font-bold text-white mb-1 text-sm sm:text-base">{testimonial.author}</div>
                      <div className="text-[10px] font-bold text-white uppercase tracking-widest">{testimonial.role}</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <FAQ lang={lang} storeUrl={MOCKUP_STORE_URL} onContactClick={() => openContact('faq')} />

        </>
      )}

      <footer ref={footerRef} className="py-12 md:py-20 lg:py-32 px-4 border-t border-white/5 bg-[#001f30]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 lg:gap-20">
          <div className="col-span-1 sm:col-span-2">
            <div className="flex items-center gap-3 mb-6 md:mb-8">
              <ProAthleteLogo className="w-10 h-10 md:w-12 md:h-12" />
              <span className="font-heading text-2xl md:text-3xl font-black italic uppercase">PRO <span className="text-white">ATHLETE</span></span>
            </div>
            <p className="text-white max-w-sm text-sm sm:text-base md:text-lg leading-relaxed">
              {t.footer.description}
            </p>
          </div>
          <div>
            <h4 className="font-heading text-base md:text-lg font-black italic mb-6 md:mb-8 uppercase tracking-widest text-white">{t.footer.product}</h4>
            <ul className="space-y-3 md:space-y-4 text-white text-xs sm:text-sm">
              <li><a href={pageUrl('programs')} onClick={(e) => goToPage('programs', e)} className="hover:text-white transition-colors">{t.nav.programs}</a></li>
              <li><a href={pageUrl('programs') + '#features'} onClick={(e) => goToFeatures(e)} className="hover:text-white transition-colors">{t.footer.features}</a></li>
              <li><a href={pageUrl('pricing')} onClick={(e) => goToPage('pricing', e)} className="hover:text-white transition-colors">{t.footer.pricing}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t.footer.forTeams}</a></li>
              <li><a href="#" className="hover:text-white transition-colors">{t.footer.apiAccess}</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-heading text-base md:text-lg font-black italic mb-6 md:mb-8 uppercase tracking-widest text-white">{t.footer.company}</h4>
            <ul className="space-y-3 md:space-y-4 text-white text-xs sm:text-sm">
              <li><a href="#" className="hover:text-white transition-colors">{t.footer.aboutUs}</a></li>
              <li><a href={RESOURCES_URL} className="hover:text-white transition-colors">{t.footer.blog}</a></li>
              <li><a href={FAQ_URL} onClick={goToFaq} className="hover:text-white transition-colors">{lang === 'fr' ? 'Questions fréquentes' : 'FAQ'}</a></li>
              <li>
                <button 
                  onClick={() => openContact('footer')}
                  className="hover:text-white transition-colors text-left"
                >
                  {t.footer.contact}
                </button>
              </li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-12 md:mt-20 pt-8 md:pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-8 text-[9px] sm:text-[10px] font-bold tracking-widest text-white uppercase">
          <div>© 2026 PRO ATHLETE INC. {t.footer.rights}</div>
          <div className="flex gap-4 sm:gap-6 md:gap-8">
            <a href={lang === 'fr' ? '/fr/confidentialite/' : '/privacy/'} className="hover:text-white transition-colors">{t.footer.privacy}</a>
            <a href={lang === 'fr' ? '/fr/conditions/' : '/terms/'} className="hover:text-white transition-colors">{t.footer.terms}</a>
            <a href="#" className="hover:text-white transition-colors">{t.footer.cookies}</a>
          </div>
        </div>
      </footer>
      {/* Mobile sticky download bar (home page only) */}
      {currentPage === 'home' && (
        <div
          data-cta="sticky-mobile"
          aria-hidden={!(heroCtaPassed && !footerVisible && !isMobileMenuOpen && !isAppointmentOpen)}
          className={`lg:hidden fixed inset-x-0 bottom-0 z-40 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-[#001726]/95 backdrop-blur border-t border-white/10 shadow-[0_-8px_24px_rgba(0,0,0,0.35)] transition-transform duration-300 ${
            heroCtaPassed && !footerVisible && !isMobileMenuOpen && !isAppointmentOpen ? 'translate-y-0' : 'translate-y-full pointer-events-none'
          }`}
        >
          <div className="max-w-xl mx-auto flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="text-white font-bold text-sm leading-tight">
                {lang === 'fr' ? 'Débutez votre entraînement gratuitement' : 'Start training for free'}
              </div>
              <a
                href={pageUrl('pricing')}
                onClick={(e) => goToPage('pricing', e)}
                tabIndex={heroCtaPassed && !footerVisible ? 0 : -1}
                className="text-[11px] text-white/70 underline underline-offset-2 hover:text-white"
              >
                {lang === 'fr' ? 'Premium dès 19,99 $/mois' : 'Premium from $19.99/month'}
              </a>
            </div>
            <a
              href={MOCKUP_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={heroCtaPassed && !footerVisible ? 0 : -1}
              className="shrink-0 inline-flex items-center gap-2 bg-[#005776] hover:bg-[#006b91] text-white px-4 py-3 rounded-xl font-bold text-sm shadow-lg shadow-[#005776]/40"
            >
              {isAndroid ? <PlayCircle size={18} className="text-[#5CE1E6]" /> : <Apple size={18} />}
              {lang === 'fr' ? 'Télécharger' : 'Download'}
            </a>
          </div>
        </div>
      )}
      <AppointmentModal 
        isOpen={isAppointmentOpen} 
        onClose={() => setIsAppointmentOpen(false)} 
        lang={lang} 
      />
            {isPrivacyOpen && (
        <PrivacyPolicy 
          onClose={() => setIsPrivacyOpen(false)} 
          lang={lang} 
        />
      )}
    </div>
  );
};

export default App;
