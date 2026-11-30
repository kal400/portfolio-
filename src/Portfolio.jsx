import React, { useEffect, useRef, useState } from 'react';
import { fetchPublicContent, supabase } from './backend';
import { CONTENT_KEY, PHOTO_KEY, CV_KEY, defaultPhoto, defaultCv, projects, skillsData } from './data';
import ProjectPreview from './ProjectPreview';
import './editorial.css';

const EMAIL = 'kaleabawoe@gmail.com';
const keyFor = project => String(project.id || project.title);
const tagsFor = project => Array.isArray(project.tags) ? project.tags : Array.isArray(project.tech_stack) ? project.tech_stack : [];
const summaries = {
  'Form Studio': 'A quiet digital home for an architecture practice.',
  'Nova Finance': 'A clearer view of everyday finances.',
  'Field Notes': 'A considered space for stories and ideas.',
};

const currentView = () => ['about', 'contact'].includes(window.location.hash.slice(1)) ? window.location.hash.slice(1) : 'work';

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

function Dialog({ title, onClose, children, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <dialog ref={ref} className={`editorial-dialog ${wide ? 'dialog-wide' : ''}`} aria-labelledby="dialog-title" onClose={event => { if (!event.currentTarget.open) onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="dialog-inner">
        <div className="dialog-heading"><h2 id="dialog-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog" autoFocus>×</button></div>
        {children}
      </div>
    </dialog>
  );
}

function ContactForm() {
  const [fields, setFields] = useState({ name: '', email: '', message: '' });
  const [state, setState] = useState('idle');
  const [feedback, setFeedback] = useState('');
  async function submit(event) {
    event.preventDefault();
    if (state === 'sending') return;
    if (!supabase) {
      const subject = encodeURIComponent(`Portfolio enquiry from ${fields.name}`);
      const body = encodeURIComponent(`${fields.message}\n\nFrom: ${fields.name}\nReply to: ${fields.email}`);
      window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
      setFeedback('Your email draft is ready. Finish sending it in your email app, or email me directly above.');
      setState('draft');
      return;
    }
    setState('sending');
    setFeedback('');
    try {
      const { error } = await supabase.from('messages').insert(fields);
      if (error) throw error;
      setState('sent');
      setFeedback('Thanks for reaching out. Your message has been sent.');
      setFields({ name: '', email: '', message: '' });
    } catch {
      setState('error');
      setFeedback('Your message could not be sent. Please email me directly above.');
    }
  }
  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label htmlFor="contact-name">Your name<input id="contact-name" name="name" autoComplete="name" required maxLength={150} value={fields.name} onChange={e => setFields({ ...fields, name: e.target.value })} /></label>
        <label htmlFor="contact-email">Email address<input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} value={fields.email} onChange={e => setFields({ ...fields, email: e.target.value })} /></label>
      </div>
      <label htmlFor="contact-message">What do you have in mind?<textarea id="contact-message" name="message" rows={4} required maxLength={5000} value={fields.message} onChange={e => setFields({ ...fields, message: e.target.value })} /></label>
      <div className="form-footer"><button className="solid-button" disabled={state === 'sending'} type="submit">{state === 'sending' ? 'Sending…' : supabase ? 'Send message ↗' : 'Continue in email ↗'}</button><span className="form-note">A good conversation is a good start.</span></div>
      <p className={`form-feedback ${state === 'error' ? 'is-error' : ''}`} role={state === 'error' ? 'alert' : 'status'}>{feedback}</p>
    </form>
  );
}

export default function Portfolio() {
  const [content, setContent] = useState(() => readLocal(CONTENT_KEY, {}));
  const [photo, setPhoto] = useState(() => readLocal(PHOTO_KEY, defaultPhoto, false));
  const [cv, setCv] = useState(() => readLocal(CV_KEY, defaultCv));
  const [activeId, setActiveId] = useState(null);
  const [view, setView] = useState(currentView);
  const [query, setQuery] = useState('');
  const [dialog, setDialog] = useState(null);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const tabRefs = useRef([]);
  const tabsRef = useRef(null);

  const allProjects = (Array.isArray(content?.projects) && content.projects.length ? content.projects : projects)
    .filter(p => p && typeof p.title === 'string' && p.published !== false);
  const search = query.trim().toLowerCase();
  const availableProjects = allProjects.filter(project => [project.title, project.category, ...tagsFor(project)].filter(Boolean).join(' ').toLowerCase().includes(search));
  const initialIndex = Math.max(0, availableProjects.findIndex(p => p.title.toLowerCase() === 'form studio'));
  const foundIndex = availableProjects.findIndex(p => keyFor(p) === activeId);
  const activeIndex = foundIndex >= 0 ? foundIndex : initialIndex;
  const activeProject = availableProjects[activeIndex];
  const visibleSkills = Array.isArray(content?.skills) && content.skills.length ? content.skills : skillsData;
  const selectedKey = activeProject ? keyFor(activeProject) : '';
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
    document.documentElement.dataset.theme = 'light';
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
  useEffect(() => {
    const tab = tabRefs.current[activeIndex];
    const list = tabsRef.current;
    if (!tab || !list) return;
    const revealTab = () => {
      const left = tab.offsetLeft - list.offsetLeft;
      list.scrollLeft = Math.max(0, left - (list.clientWidth - tab.offsetWidth) / 2);
    };
    revealTab();
    const observer = new ResizeObserver(revealTab);
    observer.observe(list);
    return () => observer.disconnect();
  }, [selectedKey, activeIndex, view, search]);

  function selectProject(index, focus = false) {
    if (!availableProjects.length) return;
    const nextIndex = (index + availableProjects.length) % availableProjects.length;
    setActiveId(keyFor(availableProjects[nextIndex]));
    if (focus) tabRefs.current[nextIndex]?.focus();
  }

  function navigateTabs(event) {
    const next = { ArrowRight: activeIndex + 1, ArrowLeft: activeIndex - 1, Home: 0, End: availableProjects.length - 1 }[event.key];
    if (next !== undefined) { event.preventDefault(); selectProject(next, true); }
  }

  const activeNumber = String(allProjects.indexOf(activeProject) + 1).padStart(2, '0');
  const projectDialog = dialog?.type === 'project' ? dialog.project : null;

  return (
    <div className="portfolio-shell">
      <a href="#main-content" className="skip-link">Skip to content</a>
      <header className="site-header">
        <a href="#work" className="site-wordmark" aria-label="Kalab Awoke home">Kalab Awoke <span>/ Developer</span></a>
        <nav aria-label="Main navigation">{[['work', 'Work'], ['about', 'About'], ['contact', 'Contact']].map(([id, label]) => <a key={id} href={`#${id}`} aria-current={view === id ? 'page' : undefined}>{label}</a>)}<a className="header-email" href={`mailto:${EMAIL}`} aria-label="Email Kalab">Let's talk <span aria-hidden="true">↗</span></a></nav>
      </header>

      <main id="main-content" className="app-main">
        {view === 'work' && <>
        <section className="intro" aria-labelledby="intro-title">
          <div className="intro-main"><p className="eyebrow">Full-stack developer · Addis Ababa</p><h1 id="intro-title">Thoughtful products. Built to work.</h1><p className="intro-description">I'm Kalab. I build clear interfaces and the reliable systems behind them.</p></div>
          <div className="intro-person"><div className={`portrait-frame ${photo === defaultPhoto && !portraitFailed ? 'portrait-original' : ''}`}><img src={portraitFailed ? '/avatar-placeholder.svg' : photo} onError={() => { if (!portraitFailed) setPortraitFailed(true); }} alt="Kalab Awoke" width="56" height="56" /></div><div><strong>Kalab Awoke</strong><span>Frontend & full-stack</span><a href="#about">More about me ↗</a></div></div>
        </section>

        <section id="selected-work" className="work-section" aria-label="Selected work">
          <div className="work-toolbar"><div><h2>Selected projects <span>{allProjects.length}</span></h2><p>Explore the work, the approach, and the details.</p></div><label className="project-search"><span aria-hidden="true">⌕</span><input aria-label="Search projects" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search projects or technologies" />{query && <button type="button" onClick={() => setQuery('')} aria-label="Clear search">×</button>}</label></div>
          {activeProject ? <>
            <div className="project-navigation">
              <div className="project-tabs" role="tablist" aria-label="Choose a project" onKeyDown={navigateTabs} ref={tabsRef}>
                {availableProjects.map((project, index) => <button ref={element => { tabRefs.current[index] = element; }} id={`project-tab-${index}`} key={keyFor(project)} type="button" role="tab" aria-selected={index === activeIndex} aria-controls="project-panel" tabIndex={index === activeIndex ? 0 : -1} onClick={() => selectProject(index)} className={`project-tab ${index === activeIndex ? 'is-selected' : ''}`}><span className="tab-number">{String(allProjects.indexOf(project) + 1).padStart(2, '0')}</span><span className="tab-copy"><strong>{project.title}</strong><span>{tagsFor(project).slice(0, 2).join(' · ') || project.category || 'Web development'}</span></span></button>)}
              </div>
              <div className="project-arrows"><button className="icon-button" onClick={() => selectProject(activeIndex - 1)} disabled={availableProjects.length < 2} aria-label="Previous project">←</button><button className="icon-button" onClick={() => selectProject(activeIndex + 1)} disabled={availableProjects.length < 2} aria-label="Next project">→</button></div>
            </div>
            <div id="project-panel" className="project-spotlight" role="tabpanel" aria-labelledby={`project-tab-${activeIndex}`} tabIndex={0}>
              <div className="spotlight-preview" key={`preview-${selectedKey}`}><ProjectPreview project={activeProject} /></div>
              <div className="spotlight-copy" key={`copy-${selectedKey}`}>
                <p className="project-index">{activeNumber} / Selected work</p>
                <h2>{activeProject.title}</h2>
                <p className="project-summary">{summaries[activeProject.title] || activeProject.description}</p>
                {summaries[activeProject.title] && <p className="project-description">{activeProject.description}</p>}
                <p className="project-technologies">{tagsFor(activeProject).slice(0, 3).join(' · ')}</p>
                <div className="spotlight-actions"><button className="solid-button" onClick={() => setDialog({ type: 'project', project: activeProject })}>View case study <span aria-hidden="true">↗</span></button>{(activeProject.githubUrl || activeProject.repo_url) && <ExternalLink href={activeProject.githubUrl || activeProject.repo_url}>Source</ExternalLink>}</div>
              </div>
            </div>
            <p className="sr-only" role="status" aria-live="polite">Showing {activeProject.title}, project {activeIndex + 1} of {availableProjects.length}.</p>
          </> : <div className="empty-work"><h2>{search ? 'No matching projects.' : 'New work is on the way.'}</h2><p>{search ? 'Try a project name or a technology like React.' : 'Get in touch to talk about what we can build.'}</p><button className="text-link" onClick={() => search ? setQuery('') : navigate('contact')}>{search ? 'Clear search' : "Let's talk ↗"}</button></div>}
          <div className="work-capabilities"><span>From interface to infrastructure</span><p>React <i>/</i> TypeScript <i>/</i> Next.js <i>/</i> Node.js <i>/</i> Supabase</p><a href="#about" className="text-link">My approach ↗</a></div>
        </section>
        </>}
        {view === 'about' && <section className="section-page" aria-labelledby="about-title">
          <div className="page-heading"><p className="eyebrow">About / Kalab Awoke</p><h1 id="about-title">Good work starts with understanding.</h1><p>I build thoughtful digital products, from the interface to the systems behind it.</p></div>
          <div className="about-page-grid"><div className="about-page-copy"><h2>Frontend care. Full-stack thinking.</h2><p>Based in Addis Ababa, I work across frontend interfaces, backend systems, and the details that connect them. My approach combines product thinking, considered design, and understandable code.</p><p>I care about making digital products feel clear and easy to use, with attention to responsive layouts, accessibility, data flows, and performance.</p><div className="about-page-actions"><a className="solid-button" href={cv?.url || defaultCv.url} download={cv?.filename || defaultCv.filename}>Download CV ↓</a><a className="text-link" href="#contact">Get in touch ↗</a></div></div><div className="tools-panel"><h2>Tools & disciplines</h2><div className="tools-list">{visibleSkills.map((skill, index) => <span key={typeof skill === 'string' ? skill : skill.name || index}>{typeof skill === 'string' ? skill : skill.name}</span>)}</div></div></div>
          <div className="process-section"><h2>How I work</h2><div className="process-list"><div><span>01</span><strong>Understand</strong><p>Start with the people, constraints, and outcome behind the brief.</p></div><div><span>02</span><strong>Shape</strong><p>Turn an open question into a clear product direction.</p></div><div><span>03</span><strong>Build & refine</strong><p>Carry the idea through responsive interfaces, data, and the final details.</p></div></div></div>
        </section>}
        {view === 'contact' && <section className="section-page" aria-labelledby="contact-title"><div className="page-heading"><p className="eyebrow">Contact / Let's talk</p><h1 id="contact-title">What are you working on?</h1><p>A project, a question, or an opportunity — I'd like to hear about it.</p></div><div className="contact-page-grid"><div className="contact-page-copy"><h2>Start with a conversation.</h2><p>Tell me a little about your project, what you need, and where you'd like to take it.</p><a className="text-link contact-address" href={`mailto:${EMAIL}`}>{EMAIL} ↗</a><p className="contact-location">Addis Ababa, Ethiopia · UTC+3</p><ExternalLink href="https://github.com/kal400">Find me on GitHub</ExternalLink></div><ContactForm /></div></section>}
      </main>

      <footer className="site-footer"><div><span>© {new Date().getFullYear()} Kalab Awoke</span><a className="text-link" href="#contact">Get in touch <span aria-hidden="true">↗</span></a></div><div className="footer-socials"><ExternalLink href="https://github.com/kal400">GitHub</ExternalLink><a className="text-link" href={`mailto:${EMAIL}`}>Email ↗</a></div></footer>

      {projectDialog && <Dialog title={projectDialog.title} onClose={closeDialog} wide>
        <p className="dialog-kicker">{projectDialog.category} {projectDialog.year ? ` / ${projectDialog.year}` : ''}</p>
        <div className="case-study-preview"><ProjectPreview project={projectDialog} /></div>
        <p className="dialog-lead">{projectDialog.description}</p>
        {projectDialog.highlights?.length > 0 && <div className="about-disciplines"><h3>Project details</h3><ul className="project-highlights">{projectDialog.highlights.map(item => <li key={item}>{item}</li>)}</ul></div>}
        <p className="case-technologies">{tagsFor(projectDialog).join(' · ')}</p>
        <div className="dialog-actions">{(projectDialog.liveUrl || projectDialog.live_url) && <ExternalLink href={projectDialog.liveUrl || projectDialog.live_url}>Visit project</ExternalLink>}{(projectDialog.githubUrl || projectDialog.repo_url) && <ExternalLink href={projectDialog.githubUrl || projectDialog.repo_url}>View source</ExternalLink>}</div>
      </Dialog>}
    </div>
  );
}
