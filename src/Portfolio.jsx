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
  const [dialog, setDialog] = useState(null);
  const [portraitFailed, setPortraitFailed] = useState(false);
  const tabRefs = useRef([]);
  const tabsRef = useRef(null);

  const availableProjects = (Array.isArray(content?.projects) && content.projects.length ? content.projects : projects)
    .filter(p => p && typeof p.title === 'string' && p.published !== false);
  const initialIndex = Math.max(0, availableProjects.findIndex(p => p.title.toLowerCase() === 'form studio'));
  const foundIndex = availableProjects.findIndex(p => keyFor(p) === activeId);
  const activeIndex = foundIndex >= 0 ? foundIndex : initialIndex;
  const activeProject = availableProjects[activeIndex];
  const visibleSkills = Array.isArray(content?.skills) && content.skills.length ? content.skills : skillsData;
  const selectedKey = activeProject ? keyFor(activeProject) : '';
  const closeDialog = () => setDialog(null);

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
  }, [selectedKey, activeIndex]);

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

  const activeNumber = String(activeIndex + 1).padStart(2, '0');
  const projectDialog = dialog?.type === 'project' ? dialog.project : null;

  return (
    <div className="portfolio-shell">
      <a href="#selected-work" className="skip-link">Skip to selected work</a>
      <header className="site-header">
        <a href="#home" className="site-wordmark" aria-label="Kalab Awoke home">Kalab Awoke <span>/ Developer</span></a>
        <nav aria-label="Main navigation"><a className="nav-work" href="#selected-work" aria-current="page">Selected work</a><button onClick={() => setDialog({ type: 'about' })}>About</button><button className="hello-link" onClick={() => setDialog({ type: 'contact' })}>Say hello <span aria-hidden="true">↗</span></button></nav>
      </header>

      <main id="home">
        <section className="intro" aria-labelledby="intro-title">
          <div className="intro-main"><p className="eyebrow">Full-stack developer / Addis Ababa</p><h1 id="intro-title">Good ideas, thoughtfully built.</h1></div>
          <div className="intro-person"><div className={`portrait-frame ${photo === defaultPhoto && !portraitFailed ? 'portrait-original' : ''}`}><img src={portraitFailed ? '/avatar-placeholder.svg' : photo} onError={() => { if (!portraitFailed) setPortraitFailed(true); }} alt="Kalab Awoke" width="88" height="88" /></div><p>I'm Kalab. I turn complex ideas into clear digital experiences.</p></div>
        </section>

        <section id="selected-work" className="work-section" aria-label="Selected work">
          {activeProject ? <>
            <div id="project-panel" className="project-spotlight" role="tabpanel" aria-labelledby={`project-tab-${activeIndex}`} tabIndex={0}>
              <div className="spotlight-preview" key={`preview-${selectedKey}`}><ProjectPreview project={activeProject} /></div>
              <div className="spotlight-copy" key={`copy-${selectedKey}`}>
                <p className="project-index">{activeNumber} / Selected work</p>
                <h2>{activeProject.title}</h2>
                <p className="project-summary">{summaries[activeProject.title] || activeProject.description}</p>
                <p className="project-technologies">{tagsFor(activeProject).slice(0, 3).join(' · ')}</p>
                <button className="text-link explore-link" onClick={() => setDialog({ type: 'project', project: activeProject })}>Explore project <span aria-hidden="true">↗</span></button>
              </div>
            </div>
            <div className="project-navigation">
              <div className="project-tabs" role="tablist" aria-label="Choose a project" onKeyDown={navigateTabs} ref={tabsRef}>
                {availableProjects.map((project, index) => <button ref={element => { tabRefs.current[index] = element; }} id={`project-tab-${index}`} key={keyFor(project)} type="button" role="tab" aria-selected={index === activeIndex} aria-controls="project-panel" tabIndex={index === activeIndex ? 0 : -1} onClick={() => selectProject(index)} className={`project-tab ${index === activeIndex ? 'is-selected' : ''}`}><span className="tab-number">{String(index + 1).padStart(2, '0')}</span><span className="tab-copy"><strong>{project.title}</strong><span>{project.category || 'Web development'}</span></span></button>)}
              </div>
              <div className="project-arrows"><button className="icon-button" onClick={() => selectProject(activeIndex - 1)} disabled={availableProjects.length < 2} aria-label="Previous project">←</button><button className="icon-button" onClick={() => selectProject(activeIndex + 1)} disabled={availableProjects.length < 2} aria-label="Next project">→</button></div>
            </div>
            <p className="sr-only" role="status" aria-live="polite">Showing {activeProject.title}, project {activeIndex + 1} of {availableProjects.length}.</p>
          </> : <div className="empty-work"><h2>New work is on the way.</h2><button className="text-link" onClick={() => setDialog({ type: 'contact' })}>Let's talk ↗</button></div>}
        </section>
      </main>

      <footer className="site-footer"><div><span>Good work starts with a conversation.</span><button className="text-link" onClick={() => setDialog({ type: 'contact' })}>Get in touch <span aria-hidden="true">↗</span></button></div><div className="footer-socials"><ExternalLink href="https://github.com/kal400">GitHub</ExternalLink><ExternalLink href="https://www.linkedin.com/">LinkedIn</ExternalLink></div></footer>

      {dialog?.type === 'about' && <Dialog title="A little about me." onClose={closeDialog}>
        <p className="dialog-kicker">Kalab Awoke / Full-stack developer</p>
        <p className="dialog-lead">I care about making digital products feel clear and easy to use.</p>
        <p>Based in Addis Ababa, I work across frontend interfaces, backend systems, and the details that connect them. My approach combines product thinking, considered design, and understandable code.</p>
        <div className="about-disciplines"><h3>Tools I work with</h3><p>{visibleSkills.map(s => typeof s === 'string' ? s : s.name).filter(Boolean).join(' / ')}</p></div>
        <div className="about-disciplines"><h3>How I work</h3><div className="process-list"><div><span>01</span><strong>Understand</strong><p>Start with the people, constraints, and outcome behind the brief.</p></div><div><span>02</span><strong>Shape</strong><p>Turn an open question into a clear product direction.</p></div><div><span>03</span><strong>Build & refine</strong><p>Carry the idea through responsive interfaces, data, and the final details.</p></div></div></div>
        <div className="dialog-actions"><a className="text-link" href={cv?.url || defaultCv.url} download={cv?.filename || defaultCv.filename}>Download CV <span aria-hidden="true">↗</span></a><button className="text-link" onClick={() => setDialog({ type: 'contact' })}>Let's talk <span aria-hidden="true">↗</span></button></div>
      </Dialog>}

      {dialog?.type === 'contact' && <Dialog title="Let's start a conversation." onClose={closeDialog}>
        <p className="dialog-lead">A project, a question, or an opportunity — I'd like to hear about it.</p>
        <a className="text-link contact-address" href={`mailto:${EMAIL}`}>{EMAIL} <span aria-hidden="true">↗</span></a><p className="contact-location">Based in Addis Ababa · UTC+3</p><ContactForm />
      </Dialog>}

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
