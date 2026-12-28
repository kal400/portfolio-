import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useIsPresent, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { FiCode, FiLayers, FiMousePointer } from 'react-icons/fi';
import { contactSupabase, fetchPublicContent, supabase } from './backend';
import { CONTENT_KEY, PHOTO_KEY, CV_KEY, defaultPhoto, defaultCv, projects, skillsData } from './data';
import ProjectPreview from './ProjectPreview';
import PortraitArt from './PortraitArt';
import './editorial.css';

const EMAIL = 'kaleabawoe@gmail.com';
const keyFor = project => String(project.id || project.title);
const tagsFor = project => Array.isArray(project.tags) ? project.tags : Array.isArray(project.tech_stack) ? project.tech_stack : [];
const summaries = {
  'Krar': 'The six-string Ethiopian lyre, playable in your browser and on your phone.',
  'Form Studio': 'A quiet digital home for an architecture practice.',
  'Nova Finance': 'A clearer view of everyday finances.',
  'Field Notes': 'A considered space for stories and ideas.',
};

const currentView = () => ['about', 'contact'].includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : 'work';
const easeOut = [0.22, 1, 0.36, 1];
const capabilities = [
  { title: 'Frontend experiences', text: 'Responsive interfaces with React and TypeScript.', icon: FiCode, tone: 'sage' },
  { title: 'Connected applications', text: 'APIs, authentication, and dependable data flows.', icon: FiLayers, tone: 'lilac' },
  { title: 'Interaction & polish', text: 'Motion, accessibility, and the final details.', icon: FiMousePointer, tone: 'peach' },
];
const reveal = (reduced, delay = 0) => ({
  initial: reduced ? false : { opacity: 0, y: 22 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: reduced ? 0 : 0.65, delay: reduced ? 0 : delay, ease: easeOut },
});

function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.2 });
  return <motion.div className="reading-progress" style={{ scaleX: progress }} aria-hidden="true" />;
}

const ProjectCard = React.forwardRef(function ProjectCard({ project, index, onOpen, reduced }, ref) {
  const present = useIsPresent();
  return <motion.article ref={ref} layout={reduced ? false : 'position'} className={`gallery-card card-${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} ${index < 3 ? 'gallery-card-featured' : ''}`} aria-hidden={!present || undefined}
    initial={reduced ? false : { opacity: 0, y: 35 }}
    animate={reduced ? { opacity: 1, y: 0 } : undefined}
    whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.12 }}
    exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98, pointerEvents: 'none' }}
    transition={reduced ? { duration: 0 } : { layout: { type: 'spring', stiffness: 330, damping: 34 }, opacity: { duration: 0.3 }, y: { duration: 0.55, delay: Math.min(index, 3) * 0.075, ease: easeOut }, scale: { duration: 0.2 } }}>
    <motion.button type="button" className="project-card-button" onClick={() => onOpen(project)} aria-label={`View ${project.title} case study`} tabIndex={present ? undefined : -1} whileHover={reduced ? undefined : { y: -7 }} whileFocus={reduced ? undefined : { y: -3 }} whileTap={reduced ? undefined : { scale: 0.99 }} transition={{ duration: reduced ? 0 : 0.25, ease: easeOut }}>
      <span className={`project-visual visual-${project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`} aria-hidden="true"><ProjectPreview project={project} /><span className="card-open-mark">↗</span></span>
      <span className="gallery-card-body">
        <span className="card-meta"><span className="project-category-label">{project.category || 'Web development'}</span>{project.year && <span className="project-year">{project.year}</span>}</span>
        <span className="gallery-card-heading"><span>{project.title}</span><span className="gallery-card-arrow" aria-hidden="true">↗</span></span>
        <span className="gallery-card-summary">{summaries[project.title] || project.category || project.description}</span>
        <span className="gallery-card-technologies">{tagsFor(project).slice(0, 3).map(tag => <span key={tag}>{tag}</span>)}</span>
        <span className="card-view-button">View case study <span aria-hidden="true">↗</span></span>
      </span>
    </motion.button>
  </motion.article>;
});

function readLocal(key, fallback, json = true) {
  try {
    const value = localStorage.getItem(key);
    return value ? (json ? JSON.parse(value) : value) : fallback;
  } catch { return fallback; }
}

function writeLocal(key, value, json = true) {
  try { localStorage.setItem(key, json ? JSON.stringify(value) : value); } catch { /* Storage is optional. */ }
}

function ExternalLink({ href, children, className = '' }) {
  return <a className={`text-link ${className}`} href={href} target="_blank" rel="noreferrer">{children}<span aria-hidden="true">↗</span></a>;
}

function Dialog({ title, onClose, children, wide = false, reduced = false }) {
  const ref = useRef(null);
  const [closing, setClosing] = useState(false);
  function requestClose() {
    if (reduced) onClose();
    else setClosing(true);
  }
  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;
    const returnFocus = document.activeElement;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (returnFocus?.isConnected) returnFocus.focus?.({ preventScroll: true });
    };
  }, []);
  return (
    <motion.dialog ref={ref} className={`editorial-dialog ${wide ? 'dialog-wide' : ''}`} data-closing={closing} data-motion={reduced ? 'reduced' : 'full'} aria-labelledby="dialog-title"
      initial={reduced ? false : { opacity: 0, y: 24, scale: 0.975 }}
      animate={closing ? { opacity: 0, y: 16, scale: 0.985 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: reduced ? 0 : closing ? 0.18 : 0.38, ease: easeOut }}
      onAnimationComplete={() => { if (closing) onClose(); }}
      onCancel={event => { event.preventDefault(); requestClose(); }}
      onClose={event => { if (!event.currentTarget.open) onClose(); }} onClick={event => { if (event.target === event.currentTarget) requestClose(); }}>
      <div className="dialog-inner">
        <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" onClick={requestClose} aria-label="Close dialog" disabled={closing} autoFocus>×</button></div>
        {children}
      </div>
    </motion.dialog>
  );
}

function ContactForm() {
  const [fields, setFields] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState('idle');
  const [feedback, setFeedback] = useState('');
  const sending = useRef(false);
  async function submit(event) {
    event.preventDefault();
    if (sending.current) return;
    const payload = Object.fromEntries(Object.entries(fields).map(([key, value]) => [key, value.trim()]));
    if (!payload.name || !payload.email || !payload.message) {
      setState('error');
      setFeedback('Please enter your name, email address, and a message.');
      return;
    }
    if (!contactSupabase) {
      setFeedback('Message delivery is temporarily unavailable. Please try again later or use the email link.');
      setState('error');
      return;
    }
    sending.current = true;
    setState('sending');
    setFeedback('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 15000);
    try {
      const { error } = await contactSupabase.from('messages').insert(payload).abortSignal(controller.signal);
      if (error) throw error;
      setState('sent');
      setFeedback('Thanks for reaching out. Your message has been received.');
      setFields({ name: '', email: '', message: '' });
    } catch {
      setState('error');
      setFeedback('Your message could not be sent. Please try again or use the email link.');
    } finally {
      window.clearTimeout(timeout);
      sending.current = false;
    }
  }
  return (
    <form className="contact-form" onSubmit={submit} aria-busy={state === 'sending'}>
      <div className="form-row">
        <label htmlFor="contact-name">Your name<input id="contact-name" name="name" autoComplete="name" disabled={state === 'sending'} required maxLength={150} value={fields.name} onChange={e => setFields({ ...fields, name: e.target.value })} /></label>
        <label htmlFor="contact-email">Email address<input id="contact-email" name="email" type="email" autoComplete="email" disabled={state === 'sending'} required maxLength={254} value={fields.email} onChange={e => setFields({ ...fields, email: e.target.value })} /></label>
      </div>
      <label htmlFor="contact-message">What do you have in mind?<textarea id="contact-message" name="message" rows={4} disabled={state === 'sending'} required maxLength={5000} value={fields.message} onChange={e => setFields({ ...fields, message: e.target.value })} /></label>
      <div className="form-footer"><button className="solid-button" disabled={state === 'sending'} type="submit">{state === 'sending' ? 'Sending…' : 'Send message ↗'}</button><span className="form-note">A good conversation is a good start.</span></div>
      <p className={`form-feedback ${state === 'error' ? 'is-error' : ''}`} role={state === 'error' ? 'alert' : 'status'}>{feedback}</p>
    </form>
  );
}

export default function Portfolio() {
  const [content, setContent] = useState(() => readLocal(CONTENT_KEY, {}));
  const [photo, setPhoto] = useState(() => readLocal(PHOTO_KEY, defaultPhoto, false));
  const [cv, setCv] = useState(() => readLocal(CV_KEY, defaultCv));
  const [view, setView] = useState(currentView);
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState(null);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const [theme, setTheme] = useState(() => {
    const saved = readLocal('kalab-theme', null, false);
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const systemReduced = useReducedMotion();
  const [motionPaused, setMotionPaused] = useState(() => readLocal('kalab-motion-paused', false));
  const reducedMotion = Boolean(systemReduced || motionPaused);
  const [headerScrolled, setHeaderScrolled] = useState(() => window.scrollY > 8);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', position => setHeaderScrolled(position > 8));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#1f2422' : '#faf9f6');
  }, [theme]);

  const lampTimers = useRef([]);

  useEffect(() => {
    return () => {
      lampTimers.current.forEach(id => window.clearTimeout(id));
      delete document.documentElement.dataset.lampPhase;
    };
  }, []);

  const toggleTheme = event => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const commitTheme = () => {
      writeLocal('kalab-theme', next, false);
      setTheme(next);
      document.documentElement.dataset.theme = next;
    };

    if (reducedMotion) {
      commitTheme();
      return;
    }

    lampTimers.current.forEach(id => window.clearTimeout(id));
    lampTimers.current = [];

    const rect = event?.currentTarget?.getBoundingClientRect?.();
    const x = rect ? rect.left + rect.width / 2 : window.innerWidth - 48;
    const y = rect ? rect.top + rect.height / 2 : 38;
    document.documentElement.style.setProperty('--lamp-x', `${x}px`);
    document.documentElement.style.setProperty('--lamp-y', `${y}px`);

    document.documentElement.dataset.lampPhase = 'dim';

    lampTimers.current.push(window.setTimeout(() => {
      commitTheme();
      document.documentElement.dataset.lampPhase = 'spill';
    }, 170));

    lampTimers.current.push(window.setTimeout(() => {
      delete document.documentElement.dataset.lampPhase;
    }, 760));
  };

  useEffect(() => { writeLocal('kalab-motion-paused', motionPaused); }, [motionPaused]);
  useEffect(() => { document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'; }, [reducedMotion]);

  const savedProjects = Array.isArray(content?.projects) ? content.projects : [];
  const missing = projects.filter(p => p.builtIn && !savedProjects.some(saved => saved?.title === p.title));
  const allProjects = (savedProjects.length ? [...missing, ...savedProjects] : [projects[0], projects[2], projects[1], ...projects.slice(3)])
    .filter(p => p && typeof p.title === 'string' && p.published !== false);
  const search = query.trim().toLowerCase();
  const availableProjects = allProjects.filter(project => [project.title, project.category, ...tagsFor(project)].filter(Boolean).join(' ').toLowerCase().includes(search));
  const visibleSkills = Array.isArray(content?.skills) && content.skills.length ? content.skills : skillsData;
  const closeDialog = () => setDialog(null);

  function navigate(nextView) {
    window.location.hash = nextView;
    setView(nextView);
    setDialog(null);
  }

  useEffect(() => {
    const syncView = () => { if (window.location.hash !== '#main-content') setView(currentView()); setDialog(null); };
    window.addEventListener('hashchange', syncView);
    return () => window.removeEventListener('hashchange', syncView);
  }, []);

  useEffect(() => {
    document.title = view === 'work' ? 'Kalab Awoke — Developer' : `${view === 'about' ? 'About' : 'Contact'} — Kalab Awoke`;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [view]);

  useEffect(() => {
    let cancelled = false;
    if (supabase) {
      fetchPublicContent().then(remote => {
        if (!remote || cancelled) return;
        const next = { projects: remote.projects, skills: remote.skills };
        setContent(next);
        writeLocal(CONTENT_KEY, next);
        if (remote.photo) { setPhoto(remote.photo); writeLocal(PHOTO_KEY, remote.photo, false); }
        if (remote.cv?.url) { setCv(remote.cv); writeLocal(CV_KEY, remote.cv); }
      }).catch(() => { /* Keep the local content when offline. */ });
    }
    const sync = event => {
      if (!event.key || event.key === CONTENT_KEY) setContent(readLocal(CONTENT_KEY, {}));
      if (!event.key || event.key === PHOTO_KEY) setPhoto(readLocal(PHOTO_KEY, defaultPhoto, false));
      if (!event.key || event.key === CV_KEY) setCv(readLocal(CV_KEY, defaultCv));
    };
    window.addEventListener('storage', sync);
    return () => { cancelled = true; window.removeEventListener('storage', sync); };
  }, []);

  useEffect(() => { setPortraitFailed(false); }, [photo]);
  const projectDialog = dialog?.type === 'project' ? dialog.project : null;

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'} transition={{ duration: reducedMotion ? 0 : 0.4, ease: easeOut }}>
      <div className="portfolio-shell" data-motion={reducedMotion ? 'reduced' : 'full'}>
        {!reducedMotion && <div className="lamp-spill-overlay" aria-hidden="true" />}
        {!reducedMotion && <ScrollProgress />}
        <a href="#main-content" className="skip-link">Skip to content</a>
        <motion.header className={`site-header ${headerScrolled ? 'is-scrolled' : ''}`} initial={reducedMotion ? false : { opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.55, ease: easeOut }}>
          <a href="#work" className="site-wordmark" aria-label="Kalab Awoke home">Kalab Awoke <span>/ Developer</span></a>
          <nav aria-label="Main navigation">{[['work', 'Work'], ['about', 'About'], ['contact', 'Contact']].map(([id, label]) => <a key={id} href={`#${id}`} aria-current={view === id ? 'page' : undefined}>{label}{view === id && <motion.span className="nav-active-line" layoutId="active-page-underline" transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 32 }} />}</a>)}<button type="button" className="sky-toggle" onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={theme === 'dark'} title={theme === 'dark' ? 'Light mode' : 'Dark mode'}><span className="sky-orb-track" aria-hidden="true"><span className="sky-orb-sun" /><span className="sky-orb-moon" /></span></button><a className="header-email" href="#contact" aria-label="Contact Kalab">Let's talk <span aria-hidden="true">↗</span></a></nav>
        </motion.header>

        <AnimatePresence mode="wait">
          <motion.main key={view} id="main-content" className="app-main" initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }} transition={{ duration: reducedMotion ? 0 : 0.22, ease: easeOut }}>

            {view === 'work' && <>
              <section className="home-hero" aria-labelledby="intro-title">
                <div className="hero-celestial-orb" aria-hidden="true" />
                <div className="hero-copy">
                  <motion.p className="eyebrow" initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 0.1, duration: reducedMotion ? 0 : 0.5 }}>Kalab Awoke / Full-stack developer</motion.p>
                  <h1 id="intro-title" aria-label="Full-stack development, with an eye for design."><span className="hero-title-line"><motion.span initial={reducedMotion ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.85, delay: reducedMotion ? 0 : 0.12, ease: easeOut }}>Full-stack development,</motion.span></span>{' '}<span className="hero-title-line hero-title-muted"><motion.span initial={reducedMotion ? false : { y: '110%' }} animate={{ y: 0 }} transition={{ duration: reducedMotion ? 0 : 0.85, delay: reducedMotion ? 0 : 0.24, ease: easeOut }}>with an eye <span className="hero-title-break">for design.</span></motion.span></span></h1>
                  <motion.p className="hero-description" initial={reducedMotion ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 0.38, duration: reducedMotion ? 0 : 0.6, ease: easeOut }}>I build websites and applications with clear interfaces and reliable foundations.</motion.p>
                  <motion.div className="hero-actions" initial={reducedMotion ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : 0.48, duration: reducedMotion ? 0 : 0.55, ease: easeOut }}><a className="solid-button" href="#selected-work">Explore my work <span aria-hidden="true">↓</span></a><a className="outline-button" href="#about">A little about me <span aria-hidden="true">↗</span></a></motion.div>
                </div>
                <motion.div className="hero-profile" initial={reducedMotion ? false : { opacity: 0, x: 24, y: 10 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 95, damping: 22, delay: 0.2 }}>
                  <PortraitArt src={portraitFailed ? '/avatar-placeholder.svg' : photo === defaultPhoto ? '/images/kalab-cutout.png' : photo} onError={() => { if (!portraitFailed) setPortraitFailed(true); }} />
                </motion.div>
              </section>

              <section id="selected-work" className="gallery-section" aria-labelledby="work-title">
                <motion.div className="gallery-toolbar" {...reveal(reducedMotion, 0.08)}>
                  <div><p className="eyebrow">A selection of my work</p><h2 id="work-title">Projects, from idea to interface.<span>{allProjects.length.toString().padStart(2, '0')}</span></h2></div>
                  <label className="project-search"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.4" /><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.4" /></svg><input aria-label="Search projects" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Find a project or technology" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label>
                </motion.div>
                <motion.div layout={!reducedMotion} className="project-gallery" transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 330, damping: 34 }}>
                  <AnimatePresence mode="popLayout">{availableProjects.map((project, index) => <ProjectCard key={keyFor(project)} project={project} index={index} reduced={reducedMotion} onOpen={project => setDialog({ type: 'project', project })} />)}</AnimatePresence>
                </motion.div>
                {!availableProjects.length && <motion.div className="empty-work" {...reveal(reducedMotion)}><h3>{search ? 'No matching projects.' : 'New work is on the way.'}</h3><p>{search ? 'Try a project name or a technology like React.' : 'Get in touch to talk about what we can build.'}</p><button className="text-link" onClick={() => search ? setQuery('') : navigate('contact')}>{search ? 'Clear search' : "Let's talk ↗"}</button></motion.div>}
                <p className="sr-only" role="status" aria-live="polite">Showing {availableProjects.length} of {allProjects.length} projects.</p>
              </section>
              <section className="capability-grid" aria-label="What I help with">{capabilities.map(({ title, text, icon: Icon, tone }, index) => <motion.article key={title} className={`capability-box capability-${tone}`} {...reveal(reducedMotion, index * 0.06)} whileHover={reducedMotion ? undefined : { y: -3, transition: { duration: 0.2 } }}><span className="capability-icon" aria-hidden="true"><Icon /></span><div><h3>{title}</h3><p>{text}</p></div></motion.article>)}</section>
              <motion.section className="collaboration-section" aria-labelledby="collaboration-title" {...reveal(reducedMotion)}><div><p className="eyebrow">Have a project in mind?</p><h2 id="collaboration-title">Let's make something useful.</h2><p>A good idea deserves a thoughtful build.</p></div><a className="solid-button" href="#contact">Start a conversation <span aria-hidden="true">↗</span></a></motion.section>
            </>}
            {view === 'about' && <section className="section-page" aria-labelledby="about-title">
              <div className="page-heading"><p className="eyebrow">About / Kalab Awoke</p><h1 id="about-title">Good work starts with understanding.</h1><p>I build thoughtful digital products, from the interface to the systems behind it.</p></div>
              <div className="about-page-grid"><div className="about-page-copy"><h2>Frontend care. Full-stack thinking.</h2><p>Based in Addis Ababa, I work across frontend interfaces, backend systems, and the details that connect them. My approach combines product thinking, considered design, and understandable code.</p><p>I care about making digital products feel clear and easy to use, with attention to responsive layouts, accessibility, data flows, and performance.</p><div className="about-page-actions"><a className="solid-button" href={cv?.url || defaultCv.url} download={cv?.filename || defaultCv.filename}>Download CV ↓</a><a className="text-link" href="#contact">Get in touch ↗</a></div></div><div className="tools-panel"><h2>Tools & disciplines</h2><div className="tools-list">{visibleSkills.map((skill, index) => <span key={typeof skill === 'string' ? skill : skill.name || index}>{typeof skill === 'string' ? skill : skill.name}</span>)}</div></div></div>
              <div className="process-section"><h2>How I work</h2><div className="process-list"><div><span>01</span><strong>Understand</strong><p>Start with the people, constraints, and outcome behind the brief.</p></div><div><span>02</span><strong>Shape</strong><p>Turn an open question into a clear product direction.</p></div><div><span>03</span><strong>Build & refine</strong><p>Carry the idea through responsive interfaces, data, and the final details.</p></div></div></div>
            </section>}
            {view === 'contact' && <section className="section-page" aria-labelledby="contact-title"><div className="page-heading"><p className="eyebrow">Contact / Let's talk</p><h1 id="contact-title">What are you working on?</h1><p>A project, a question, or an opportunity — I'd like to hear about it.</p></div><div className="contact-page-grid"><div className="contact-page-copy"><h2>Start with a conversation.</h2><p>Tell me a little about your project, what you need, and where you'd like to take it.</p><a className="text-link contact-address" href={`mailto:${EMAIL}`}>{EMAIL} ↗</a><p className="contact-location">Addis Ababa, Ethiopia · UTC+3</p><ExternalLink href="https://github.com/kal400">Find me on GitHub</ExternalLink></div><ContactForm /></div></section>}
          </motion.main>
        </AnimatePresence>

        <footer className="site-footer"><div><span>© {new Date().getFullYear()} Kalab Awoke</span><a className="text-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a></div><div className="footer-socials"><button className="motion-toggle" type="button" aria-label="Reduce animations" aria-pressed={reducedMotion} disabled={Boolean(systemReduced)} onClick={() => setMotionPaused(paused => !paused)}><span aria-hidden="true">≋</span>{reducedMotion ? 'Motion reduced' : 'Motion on'}</button><ExternalLink href="https://github.com/kal400">GitHub</ExternalLink><a className="text-link" href={`mailto:${EMAIL}`}>Email ↗</a></div></footer>

        {projectDialog && <Dialog title={projectDialog.title} onClose={closeDialog} wide reduced={reducedMotion}>
          <p className="dialog-kicker">{projectDialog.category} {projectDialog.year ? ` / ${projectDialog.year}` : ''}</p>
          <div className="case-study-preview"><ProjectPreview project={projectDialog} /></div>
          <p className="dialog-lead">{projectDialog.description}</p>
          {projectDialog.highlights?.length > 0 && <div className="about-disciplines"><h3>Project details</h3><ul className="project-highlights">{projectDialog.highlights.map(item => <li key={item}>{item}</li>)}</ul></div>}
          <p className="case-technologies">{tagsFor(projectDialog).join(' · ')}</p>
          <div className="dialog-actions">{(projectDialog.liveUrl || projectDialog.live_url) && <ExternalLink href={projectDialog.liveUrl || projectDialog.live_url}>Visit project</ExternalLink>}{projectDialog.androidUrl && <a className="text-link" href={projectDialog.androidUrl} download>Get the Android app<span aria-hidden="true">↓</span></a>}{(projectDialog.githubUrl || projectDialog.repo_url) && <ExternalLink href={projectDialog.githubUrl || projectDialog.repo_url}>View source</ExternalLink>}</div>
        </Dialog>}
      </div>
    </MotionConfig>
  );
}
