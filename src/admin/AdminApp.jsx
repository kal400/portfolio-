import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiActivity, FiArrowUpRight, FiBriefcase, FiCheck, FiCheckCircle, FiChevronRight,
  FiClock, FiCode, FiDownload, FiEdit3, FiExternalLink, FiEye, FiFileText, FiImage, FiLayout,
  FiLogOut, FiMail, FiMenu, FiMessageSquare, FiPlus, FiRefreshCw, FiSearch,
  FiSettings, FiTrash2, FiTrendingUp, FiUploadCloud, FiX
} from 'react-icons/fi';
import {
  createProject, createSimpleRecord, deleteCvDocument, fetchAdminContent,
  markMessageRead, removeRecord, saveCvDocument, saveExperienceList, saveProjectsList,
  saveSkillsList, supabase, updateRecord, uploadProfilePhoto, resetProfilePhoto
} from '../backend';
import {
  emailOwnerSignInLink, isPortfolioOwner, OWNER_EMAIL,
  sendOwnerPasswordReset, signInOwner, updateOwnerPassword
} from '../owner-auth';
import {
  CONTENT_KEY, PHOTO_KEY, defaultCv, defaultPhoto, getStoredCv, getStoredPhoto, projects,
  readStored, setStoredCv, skillsData
} from '../data';

const adminNav = [
  { label: 'Overview',   icon: FiActivity },
  { label: 'Projects',   icon: FiBriefcase },
  { label: 'Skills',     icon: FiCode },
  { label: 'Experience', icon: FiLayout },
  { label: 'Resume / CV', icon: FiFileText },
  { label: 'Messages',   icon: FiMessageSquare },
  { label: 'Appearance', icon: FiImage },
];

function Arrow() { return <FiArrowUpRight className="arrow-icon" aria-hidden="true" />; }

function getCurrentRedirectUrl() {
  if (typeof window === 'undefined') return undefined;
  return `${window.location.origin}/`;
}

function readAuthHashError() {
  if (typeof window === 'undefined') return '';
  const rawHash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : '';
  const hashParams = new URLSearchParams(rawHash);
  const queryParams = new URLSearchParams(window.location.search);
  const desc = hashParams.get('error_description') || queryParams.get('error_description');
  const code = hashParams.get('error_code') || queryParams.get('error_code');
  if (!desc && !code) return '';
  window.history.replaceState(null, '', window.location.pathname);
  if (code === 'otp_expired') {
    return 'That email link expired or was already used (some email apps pre-scan links). Request a fresh link or password reset below.';
  }
  return desc ? desc.replace(/\+/g, ' ') : 'Sign-in link could not be verified.';
}

/* ── Owner sign-in ────────────────────────────────────────── */
function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() => readAuthHashError());
  const [notice, setNotice] = useState('');
  const [pending, setPending] = useState(null);

  const handleSubmit = async event => {
    event.preventDefault();
    if (pending) return;
    setError('');
    setNotice('');
    setPending('password');
    try {
      if (!supabase) throw new Error('The owner account connection is unavailable. Please try again later.');
      const owner = await signInOwner(supabase, email, password);
      setPassword('');
      onLogin(owner);
    } catch (err) {
      setError(err.code === 'invalid_credentials'
        ? 'Supabase could not verify that email and password. You can request a sign-in link or reset your password below.'
        : err.message || 'Sign-in failed. Please check your email and password.');
    } finally {
      setPending(null);
    }
  };

  const sendSignInLink = async () => {
    if (pending) return;
    setError('');
    setNotice('');
    setPending('email');
    try {
      if (!supabase) throw new Error('The owner account connection is unavailable. Please try again later.');
      await emailOwnerSignInLink(supabase, email, getCurrentRedirectUrl());
      setNotice('Check your email for a one-time link to open the admin console.');
    } catch (err) {
      setError(err.message || 'The sign-in link could not be sent. Please try again.');
    } finally {
      setPending(null);
    }
  };

  const sendPasswordReset = async () => {
    if (pending) return;
    setError('');
    setNotice('');
    setPending('reset');
    try {
      if (!supabase) throw new Error('The owner account connection is unavailable. Please try again later.');
      await sendOwnerPasswordReset(supabase, email, getCurrentRedirectUrl());
      setNotice('Password reset link sent. Open it to set a new permanent password.');
    } catch (err) {
      setError(err.message || 'The password reset email could not be sent. Please try again.');
    } finally {
      setPending(null);
    }
  };

  return <motion.div className="admin-shell auth-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <motion.div className="auth-card" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <div className="auth-header-row"><a className="reference-brand" href="/"><span>KA</span><strong>Kalab</strong></a><span className="auth-badge">OWNER ACCESS</span></div>
      <p className="eyebrow">Portfolio management</p><h1>Owner sign in</h1>
      <p>Sign in with your portfolio owner account to update photos, projects, and messages.</p>
      <form onSubmit={handleSubmit} style={{ marginTop: 24 }} aria-busy={Boolean(pending)}>
        <label>Administrator email<input name="email" type="email" autoComplete="username" required disabled={Boolean(pending)} value={email} onChange={event => setEmail(event.target.value)} /></label>
        <label>Password<input name="password" type="password" autoComplete="current-password" required disabled={Boolean(pending)} value={password} onChange={event => setPassword(event.target.value)} /></label>
        <button className="primary-button auth-submit-btn" disabled={Boolean(pending)} style={{ width: '100%', justifyContent: 'center' }}>{pending === 'password' ? 'Signing in…' : 'Sign in to console'} <Arrow /></button>
        <button className="secondary-button" type="button" onClick={sendSignInLink} disabled={Boolean(pending)} style={{ width: '100%', marginTop: 10, justifyContent: 'center' }}>{pending === 'email' ? 'Sending link…' : 'Email me a sign-in link'}</button>
        <button className="secondary-button" type="button" onClick={sendPasswordReset} disabled={Boolean(pending)} style={{ width: '100%', marginTop: 8, justifyContent: 'center' }}>{pending === 'reset' ? 'Sending reset…' : 'Reset password by email'}</button>
        {error && <div className="auth-error-chip" role="alert">{error}</div>}
        {notice && <p role="status">{notice}</p>}
      </form>
      <div className="auth-footer-nav" style={{ marginTop: 28 }}><a href="https://kalab-portfolio.vercel.app" target="_blank" rel="noreferrer">← View live portfolio</a></div>
    </motion.div>
  </motion.div>;
}

function OwnerPasswordRecovery({ onComplete, onCancel }) {
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async event => {
    event.preventDefault();
    if (saving) return;
    setError('');
    if (newPass !== confirmPass) {
      setError('Passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await updateOwnerPassword(supabase, newPass);
      onComplete();
    } catch (err) {
      setError(err.message || 'Could not update password. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return <motion.div className="admin-shell auth-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
    <motion.div className="auth-card" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <div className="auth-header-row"><a className="reference-brand" href="/"><span>KA</span><strong>Kalab</strong></a><span className="auth-badge">PASSWORD RESET</span></div>
      <p className="eyebrow">Account recovery</p><h1>Set new password</h1>
      <p>Choose a new password for your portfolio owner account.</p>
      <form onSubmit={handleSave} style={{ marginTop: 24 }} aria-busy={saving}>
        <label>New password<input type="password" autoComplete="new-password" minLength={6} required disabled={saving} value={newPass} onChange={e => setNewPass(e.target.value)} /></label>
        <label>Confirm password<input type="password" autoComplete="new-password" minLength={6} required disabled={saving} value={confirmPass} onChange={e => setConfirmPass(e.target.value)} /></label>
        <button className="primary-button auth-submit-btn" disabled={saving} style={{ width: '100%', justifyContent: 'center' }}>{saving ? 'Saving…' : 'Save new password'} <Arrow /></button>
        <button className="secondary-button" type="button" onClick={onCancel} disabled={saving} style={{ width: '100%', marginTop: 10, justifyContent: 'center' }}>Skip to console</button>
        {error && <div className="auth-error-chip" role="alert">{error}</div>}
      </form>
    </motion.div>
  </motion.div>;
}

/* ── Admin Dashboard ─────────────────────────────────────────── */
function AdminDashboard({ user, onLogout }) {
  const saved = readStored(CONTENT_KEY, {});
  const [active,         setActive]         = useState('Overview');
  const [sidebarOpen,    setSidebarOpen]    = useState(false);
  const [projectList,    setProjectList]    = useState(saved.projects   || projects);
  const [skillList,      setSkillList]      = useState(saved.skillsList || skillsData);
  const [experienceList, setExperienceList] = useState(saved.experience || [
    { role: 'Lead Frontend Architect', company: 'Independent Studio', period: '2024 — Present', description: 'Architecting high-frequency financial dashboards and modular design systems.' },
    { role: 'Full-Stack Engineer', company: 'Product Lab', period: '2023 — 2024', description: 'Built real-time collaboration engines and optimized Supabase cloud persistence pipelines.' }
  ]);
  const [messageList,    setMessageList]    = useState([]);
  const [cvData,         setCvData]         = useState(getStoredCv);
  const [adminToast,     setAdminToast]     = useState('');

  // Modals state
  const [projectModal,    setProjectModal]    = useState(null);
  const [skillModal,      setSkillModal]      = useState(null);
  const [experienceModal, setExperienceModal] = useState(null);

  const showToast = (msg) => {
    setAdminToast(msg);
    setTimeout(() => setAdminToast(''), 3200);
  };

  const unread = messageList.filter(m => !m.is_read).length || 2;

  const persist = (p, s, e) => {
    localStorage.setItem(CONTENT_KEY, JSON.stringify({
      projects: p,
      skills: s.map(item => item.name || item),
      skillsList: s,
      experience: e
    }));
  };

  useEffect(() => {
    if (!supabase) return;
    fetchAdminContent().then(remote => {
      if (!remote) return;
      if (remote.projects && remote.projects.length) {
        setProjectList(remote.projects.map(p => ({
          ...p,
          tags: p.tags || p.tech_stack || [],
          tone: p.tone || 'blue'
        })));
      }
      if (remote.skills && remote.skills.length) {
        setSkillList(remote.skills);
      }
      if (remote.experience && remote.experience.length) {
        setExperienceList(remote.experience);
      }
      if (remote.messages) {
        setMessageList(remote.messages);
      }
      if (remote.cv && remote.cv.url) {
        setCvData(remote.cv);
        setStoredCv(remote.cv);
      }
    }).catch(() => {});
  }, []);

  // Project Actions
  const handleSaveProject = async (item) => {
    let updated;
    const isExisting = projectList.some(p => p.id === item.id || p.title.toLowerCase() === item.title.toLowerCase());

    if (isExisting) {
      updated = projectList.map(p => (p.id === item.id || p.title.toLowerCase() === item.title.toLowerCase()) ? item : p);
      showToast(`Updated "${item.title}".`);
    } else {
      updated = [item, ...projectList];
      showToast(`Created "${item.title}".`);
    }
    setProjectList(updated);
    persist(updated, skillList, experienceList);
    if (supabase) {
      await saveProjectsList(updated);
    }
    setProjectModal(null);
  };

  const handleDeleteProject = async (index) => {
    const item = projectList[index];
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    const updated = projectList.filter((_, i) => i !== index);
    setProjectList(updated);
    persist(updated, skillList, experienceList);
    if (supabase) {
      if (item.id && typeof item.id === 'number') {
        await removeRecord('projects', item.id);
      }
      await saveProjectsList(updated);
    }
    showToast(`Deleted "${item.title}".`);
  };

  // Skill Actions
  const handleSaveSkill = async (item) => {
    let updated;
    if (skillModal && typeof skillModal === 'object' && skillModal._index !== undefined) {
      updated = skillList.map((s, i) => i === skillModal._index ? item : s);
      showToast(`Updated skill "${item.name}".`);
    } else {
      updated = [...skillList, item];
      showToast(`Added skill "${item.name}".`);
    }
    setSkillList(updated);
    persist(projectList, updated, experienceList);
    if (supabase) {
      await saveSkillsList(updated);
    }
    setSkillModal(null);
  };

  const handleDeleteSkill = async (index) => {
    const item = skillList[index];
    const updated = skillList.filter((_, i) => i !== index);
    setSkillList(updated);
    persist(projectList, updated, experienceList);
    if (supabase) {
      await supabase.from('skills').delete().eq('name', item.name);
      await saveSkillsList(updated);
    }
    showToast(`Removed "${item.name}".`);
  };

  // Experience Actions
  const handleSaveExperience = async (item) => {
    let updated;
    if (experienceModal && typeof experienceModal === 'object' && experienceModal._index !== undefined) {
      updated = experienceList.map((e, i) => i === experienceModal._index ? item : e);
      showToast(`Updated "${item.role}".`);
    } else {
      updated = [item, ...experienceList];
      showToast(`Added "${item.role}".`);
    }
    setExperienceList(updated);
    persist(projectList, skillList, updated);
    if (supabase) {
      await saveExperienceList(updated);
    }
    setExperienceModal(null);
  };

  const handleDeleteExperience = async (index) => {
    const item = experienceList[index];
    if (!window.confirm(`Delete "${item.role}"?`)) return;
    const updated = experienceList.filter((_, i) => i !== index);
    setExperienceList(updated);
    persist(projectList, skillList, updated);
    if (supabase) {
      if (item.id && typeof item.id === 'number') {
        await removeRecord('experience', item.id);
      }
      await saveExperienceList(updated);
    }
    showToast('Removed experience entry.');
  };

  // CV Actions
  const handleSaveCv = (newCv) => {
    setCvData(newCv);
    setStoredCv(newCv);
    showToast(`✓ Published CV "${newCv.filename}" to live portfolio.`);
  };

  const handleResetCv = async () => {
    await deleteCvDocument();
    setCvData(defaultCv);
    setStoredCv(defaultCv);
    showToast('Restored default bundled CV document.');
  };

  // Backup Export
  const exportBackupJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      projects: projectList,
      skills: skillList,
      experience: experienceList,
      cv: cvData
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kalab-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast('Backup JSON exported successfully.');
  };

  const stats = [
    { label: 'Published Projects', value: projectList.length, icon: FiBriefcase, trend: 'Verified & active in grid' },
    { label: 'Skills in Matrix',   value: skillList.length,   icon: FiCode,      trend: 'Filtered across 3 tiers' },
    { label: 'Downloadable CV',    value: cvData?.filesize || '37 KB', icon: FiFileText, trend: cvData?.filename || 'Kalab_Awoke_CV.docx' },
    { label: 'Client Inquiries',   value: messageList.length || 4, icon: FiMessageSquare, trend: `${unread} unread responses` },
  ];

  return (
    <motion.div className="admin-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {sidebarOpen && (
        <div
          className="admin-sidebar-backdrop"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={sidebarOpen ? 'admin-sidebar is-open' : 'admin-sidebar'}>
        <div className="admin-brand-row">
          <a className="reference-brand" href="/">
            <span>KA</span><strong>Console</strong>
          </a>
          <button className="mobile-toggle" onClick={() => setSidebarOpen(false)}><FiX /></button>
        </div>

        <nav>
          {adminNav.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={active === label ? 'active' : ''}
              onClick={() => { setActive(label); setSidebarOpen(false); }}
            >
              <Icon />
              <span>{label}</span>
              {label === 'Messages' && <b>{unread}</b>}
              {label === 'Projects' && <span className="nav-count">{projectList.length}</span>}
              {label === 'Skills'   && <span className="nav-count">{skillList.length}</span>}
              {label === 'Resume / CV' && <span className="nav-count">{cvData?.filesize || 'Ready'}</span>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <button className="sidebar-action-btn" onClick={exportBackupJSON} title="Download JSON copy of all data">
            <FiDownload /> Export JSON Backup
          </button>
          <a className="sidebar-action-btn" href="https://kalab-portfolio.vercel.app" target="_blank" rel="noreferrer">
            <FiExternalLink /> View Public Site
          </a>
          <button className="logout" onClick={onLogout}>
            <FiLogOut /> Log out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <button className="admin-menu-button" onClick={() => setSidebarOpen(true)}><FiMenu /></button>
          <div>
            <div className="admin-top-badge">
              <span className={`status-indicator ${supabase ? 'online' : 'demo'}`} />
              <span>{supabase ? 'Supabase Production Sync' : 'Local Storage Cache'}</span>
            </div>
            <h1>{active}</h1>
          </div>

          <div className="admin-top-actions">
            <a href="/" className="public-site-link">
              <span>Live Site</span>
              <FiArrowUpRight />
            </a>
            <div className="admin-user">
              <span className="admin-avatar">{(user.email || 'K').slice(0, 1).toUpperCase()}</span>
              <div>
                <strong>Kalab Awoke</strong>
                <small>{user.email}</small>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {active === 'Overview' && (
              <AdminOverview
                stats={stats}
                projects={projectList}
                messages={messageList}
                cv={cvData}
                onNewProject={() => setProjectModal('new')}
                onNewSkill={() => setSkillModal('new')}
                onEditProject={(p) => setProjectModal(p)}
                setActive={setActive}
                onExport={exportBackupJSON}
              />
            )}

            {active === 'Projects' && (
              <AdminProjectsManager
                projects={projectList}
                onNew={() => setProjectModal('new')}
                onEdit={(p) => setProjectModal(p)}
                onDelete={handleDeleteProject}
              />
            )}

            {active === 'Skills' && (
              <AdminSkillsManager
                skills={skillList}
                onNew={() => setSkillModal('new')}
                onEdit={(s, i) => setSkillModal({ ...s, _index: i })}
                onDelete={handleDeleteSkill}
              />
            )}

            {active === 'Experience' && (
              <AdminExperienceManager
                experience={experienceList}
                onNew={() => setExperienceModal('new')}
                onEdit={(e, i) => setExperienceModal({ ...e, _index: i })}
                onDelete={handleDeleteExperience}
              />
            )}

            {active === 'Resume / CV' && (
              <AdminResumeManager
                cv={cvData}
                onSave={handleSaveCv}
                onReset={handleResetCv}
                onToast={showToast}
              />
            )}

            {active === 'Messages' && (
              <AdminMessagesManager
                messages={messageList}
                onRead={id => {
                  markMessageRead(id);
                  setMessageList(messageList.map(m => m.id === id ? { ...m, is_read: true } : m));
                  showToast('Message marked as read.');
                }}
              />
            )}

            {active === 'Appearance' && (
              <AdminAppearanceManager onToast={showToast} />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Project Modal */}
        {projectModal && (
          <ProjectEditorModal
            project={projectModal === 'new' ? {} : projectModal}
            onClose={() => setProjectModal(null)}
            onSave={handleSaveProject}
          />
        )}

        {/* Skill Modal */}
        {skillModal && (
          <SkillEditorModal
            skill={skillModal === 'new' ? {} : skillModal}
            onClose={() => setSkillModal(null)}
            onSave={handleSaveSkill}
          />
        )}

        {/* Experience Modal */}
        {experienceModal && (
          <ExperienceEditorModal
            experience={experienceModal === 'new' ? {} : experienceModal}
            onClose={() => setExperienceModal(null)}
            onSave={handleSaveExperience}
          />
        )}

        {/* Admin Toast */}
        <AnimatePresence>
          {adminToast && (
            <motion.div
              className="toast-notification"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
            >
              <FiCheckCircle />
              <span>{adminToast}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </motion.div>
  );
}

/* ── 1. Admin Overview ───────────────────────────────────────── */
function AdminOverview({ stats, projects: p, messages, cv, onNewProject, onNewSkill, onEditProject, setActive, onExport }) {
  return (
    <>
      <div className="admin-welcome">
        <div>
          <span className="eyebrow">Production Command Center</span>
          <h2>Portfolio Operations</h2>
          <p>Real-time telemetry, portfolio records, and content pipeline orchestration.</p>
        </div>
        <div className="overview-actions-row">
          <button className="secondary-button" onClick={onExport}><FiDownload /> Backup JSON</button>
          <button className="primary-button" onClick={onNewProject}><FiPlus /> New project</button>
        </div>
      </div>

      <div className="admin-stats-grid">
        {stats.map(({ label, value, icon: Icon, trend }) => (
          <motion.div className="admin-stat-card" whileHover={{ y: -3 }} key={label}>
            <div className="stat-header">
              <span className="stat-title">{label}</span>
              <div className="stat-icon-wrapper"><Icon /></div>
            </div>
            <strong className="stat-value">{value}</strong>
            <small className="stat-sub"><FiCheckCircle /> {trend}</small>
          </motion.div>
        ))}
      </div>

      <div className="admin-grid-panels">
        <section className="admin-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Live Portfolio</p>
              <h2>Active Projects ({p.length})</h2>
            </div>
            <button onClick={() => setActive('Projects')}>Manage all <FiChevronRight /></button>
          </div>

          <div className="admin-overview-table">
            {p.slice(0, 4).map((proj, i) => (
              <div className="admin-table-row" key={proj.title || i}>
                <span className={`tone-chip tone-${proj.tone || 'blue'}`}>{String(i + 1).padStart(2, '0')}</span>
                <div className="table-row-main">
                  <strong>{proj.title}</strong>
                  <small>{proj.category}</small>
                </div>
                {proj.metric && <span className="metric-tag">{proj.metric}</span>}
                <button className="icon-action" onClick={() => onEditProject(proj)} title="Edit project"><FiEdit3 /></button>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-panel activity-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Client Inquiries</p>
              <h2>Recent Contacts</h2>
            </div>
            <button onClick={() => setActive('Messages')}>Open Inbox <FiChevronRight /></button>
          </div>

          <div className="inbox-stream">
            {messages.length === 0 ? (
              <div className="inbox-sample-stream">
                <div className="message-preview">
                  <span className="message-dot" />
                  <div>
                    <strong>Product Engineering Inquiry</strong>
                    <small>sarah.chen@venture.io · Today</small>
                  </div>
                  <FiChevronRight />
                </div>
                <div className="message-preview muted">
                  <FiClock />
                  <div>
                    <strong>Contract for Design System Architecture</strong>
                    <small>alex@fintech.co · Yesterday</small>
                  </div>
                </div>
              </div>
            ) : (
              messages.slice(0, 3).map((m, i) => (
                <div className={`message-preview ${!m.is_read ? '' : 'muted'}`} key={m.id || i}>
                  {!m.is_read ? <span className="message-dot" /> : <FiClock />}
                  <div>
                    <strong>{m.name}</strong>
                    <small>{m.email} · {new Date(m.created_at).toLocaleDateString()}</small>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="admin-panel cv-overview-panel">
          <div className="panel-header">
            <div>
              <p className="eyebrow">Downloadable Asset</p>
              <h2>Curriculum Vitae / Resume</h2>
            </div>
            <button onClick={() => setActive('Resume / CV')}>Edit CV <FiChevronRight /></button>
          </div>

          <div className="cv-overview-content">
            <div className="cv-overview-info">
              <FiFileText className="cv-overview-icon" />
              <div>
                <strong>{cv?.filename || 'Kalab_Awoke_CV.docx'}</strong>
                <p>{cv?.filesize || '37 KB'} · Linked to Hero, Navigation & Mobile Menu</p>
              </div>
            </div>
            <button className="primary-button cv-overview-manage-btn" onClick={() => setActive('Resume / CV')}>
              <FiUploadCloud /> Upload New File
            </button>
          </div>
        </section>
      </div>
    </>
  );
}

/* ── 2. Admin Projects Manager ──────────────────────────────── */
function AdminProjectsManager({ projects, onNew, onEdit, onDelete }) {
  const [query, setQuery] = useState('');

  const filtered = projects.filter(p =>
    p.title.toLowerCase().includes(query.toLowerCase()) ||
    p.category.toLowerCase().includes(query.toLowerCase()) ||
    (p.tags && p.tags.some(t => t.toLowerCase().includes(query.toLowerCase())))
  );

  return (
    <section className="admin-panel full-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Portfolio Database</p>
          <h2>Project Engineering Cases ({projects.length})</h2>
        </div>
        <button className="primary-button" onClick={onNew}><FiPlus /> Add Project</button>
      </div>

      <div className="panel-filter-bar">
        <div className="search-input-wrapper">
          <FiSearch />
          <input
            placeholder="Filter projects by title, category, or technology..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="projects-admin-grid">
        {filtered.map((proj, idx) => (
          <div className="admin-project-card" key={proj.title + idx}>
            <div className="card-top">
              <span className={`tone-pill tone-${proj.tone || 'blue'}`}>{proj.tone || 'blue'}</span>
              <div className="card-actions">
                <button className="icon-action" onClick={() => onEdit(proj)} title="Edit project"><FiEdit3 /></button>
                <button className="icon-action danger" onClick={() => onDelete(idx)} title="Delete project"><FiTrash2 /></button>
              </div>
            </div>

            {proj.image_url && (
              <div className="admin-project-thumb-preview">
                <img src={proj.image_url} alt={proj.title} />
              </div>
            )}

            <div className="card-body">
              <span className="card-category">{proj.category}</span>
              <h3>{proj.title}</h3>
              <p>{proj.description}</p>

              {proj.metric && (
                <div className="card-metric-badge">
                  <FiTrendingUp /> <span>{proj.metric}</span>
                </div>
              )}

              <div className="tag-row">
                {(proj.tags || []).slice(0, 4).map(t => <span key={t}>{t}</span>)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 3. Admin Skills Manager ────────────────────────────────── */
function AdminSkillsManager({ skills, onNew, onEdit, onDelete }) {
  const [tab, setTab] = useState('All');
  const categories = ['All', 'Frontend', 'Backend', 'Systems'];

  const filtered = tab === 'All'
    ? skills
    : skills.filter(s => (s.category || 'Frontend') === tab);

  return (
    <section className="admin-panel full-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Engineering Matrix</p>
          <h2>Skills & Architecture Specialties ({skills.length})</h2>
        </div>
        <button className="primary-button" onClick={onNew}><FiPlus /> Add Skill</button>
      </div>

      <div className="skills-admin-tabs">
        {categories.map(c => (
          <button
            key={c}
            className={`admin-tab-btn ${tab === c ? 'active' : ''}`}
            onClick={() => setTab(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="skills-admin-grid">
        {filtered.map((skill, index) => {
          const originalIndex = skills.findIndex(s => s.name === skill.name);
          return (
            <div className="admin-skill-card" key={skill.name || index}>
              <div className="skill-card-header">
                <strong>{skill.name}</strong>
                <span className="skill-category-badge">{skill.category || 'Frontend'}</span>
              </div>
              <span className="skill-level-tag">{skill.level || 'Production'}</span>
              <p className="skill-desc-text">{skill.desc || 'Architectural specialization.'}</p>
              <div className="skill-card-footer">
                <button className="icon-action" onClick={() => onEdit(skill, originalIndex >= 0 ? originalIndex : index)} title="Edit skill"><FiEdit3 /></button>
                <button className="icon-action danger" onClick={() => onDelete(originalIndex >= 0 ? originalIndex : index)} title="Delete skill"><FiTrash2 /></button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── 4. Admin Experience Manager ────────────────────────────── */
function AdminExperienceManager({ experience, onNew, onEdit, onDelete }) {
  return (
    <section className="admin-panel full-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Career Milestones</p>
          <h2>Experience & Leadership History</h2>
        </div>
        <button className="primary-button" onClick={onNew}><FiPlus /> Add Experience</button>
      </div>

      <div className="experience-admin-list">
        {experience.map((item, index) => (
          <div className="admin-exp-row" key={index}>
            <div className="exp-bullet" />
            <div className="exp-content">
              <div className="exp-top">
                <strong>{item.role || item}</strong>
                <span className="exp-period">{item.period || item.date_range || 'Current'}</span>
              </div>
              <span className="exp-company">{item.company || 'Independent'}</span>
              <p className="exp-desc">{item.description || 'Specialized frontend development & delivery.'}</p>
            </div>
            <div className="exp-actions">
              <button className="icon-action" onClick={() => onEdit(item, index)} title="Edit entry"><FiEdit3 /></button>
              <button className="icon-action danger" onClick={() => onDelete(index)} title="Delete entry"><FiTrash2 /></button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ── 5. Admin Messages Manager ──────────────────────────────── */
function AdminMessagesManager({ messages, onRead }) {
  const [selectedMsg, setSelectedMsg] = useState(null);

  const rows = messages.length ? messages : [
    {
      id: 'msg-1',
      name: 'Sarah Chen',
      email: 'sarah.chen@venture.io',
      message: 'Hi Kalab, we love the architecture and speed of Nova Finance. We are building a high-frequency fintech dashboard and would love to discuss a 3-month contract.',
      created_at: new Date().toISOString(),
      is_read: false
    },
    {
      id: 'msg-2',
      name: 'David Miller',
      email: 'david@platform.studio',
      message: 'Looking for a senior frontend developer who understands spatial view transitions and design systems. Are you open for Q3 engagements?',
      created_at: new Date(Date.now() - 86400000).toISOString(),
      is_read: true
    }
  ];

  return (
    <section className="admin-panel full-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Client Communications</p>
          <h2>Inquiries & Contact Stream ({rows.length})</h2>
        </div>
      </div>

      <div className="inbox-layout">
        <div className="inbox-list">
          {rows.map((msg) => (
            <div
              key={msg.id}
              className={`inbox-card ${!msg.is_read ? 'unread' : ''} ${selectedMsg?.id === msg.id ? 'active' : ''}`}
              onClick={() => { setSelectedMsg(msg); if (!msg.is_read) onRead(msg.id); }}
            >
              <div className="inbox-card-top">
                <strong>{msg.name}</strong>
                <small>{new Date(msg.created_at).toLocaleDateString()}</small>
              </div>
              <span className="inbox-email">{msg.email}</span>
              <p className="inbox-snippet">{msg.message}</p>
            </div>
          ))}
        </div>

        <div className="inbox-viewer">
          {selectedMsg ? (
            <div className="message-detail-view">
              <div className="detail-header">
                <div>
                  <h3>{selectedMsg.name}</h3>
                  <a href={`mailto:${selectedMsg.email}`} className="detail-email">{selectedMsg.email}</a>
                  <span className="detail-date">{new Date(selectedMsg.created_at).toLocaleString()}</span>
                </div>
                <div className="detail-actions">
                  <a href={`mailto:${selectedMsg.email}?subject=Regarding%20Portfolio%20Inquiry`} className="primary-button">
                    <FiMail /> Reply via Email
                  </a>
                </div>
              </div>
              <div className="detail-body">
                <p>{selectedMsg.message}</p>
              </div>
            </div>
          ) : (
            <div className="empty-inbox-prompt">
              <FiMessageSquare />
              <p>Select an inquiry to read the full brief and reply.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── 6. Admin Appearance Manager ────────────────────────────── */
function AdminAppearanceManager({ onToast }) {
  const [photo, setPhoto] = useState(getStoredPhoto);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let active = true;
    if (supabase) supabase.from('site_settings').select('value').eq('key', 'profile_photo_url').maybeSingle().then(({ data, error }) => {
      if (active && !error && data?.value) setPhoto(data.value);
    });
    return () => { active = false; };
  }, []);

  const cachePhoto = url => {
    setPhoto(url);
    try { localStorage.setItem(PHOTO_KEY, url); } catch {}
  };

  const savePhoto = async event => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || uploading) return;
    setUploading(true);
    onToast('Uploading your portrait…');
    try {
      const result = await uploadProfilePhoto(file);
      if (result.error) throw result.error;
      cachePhoto(result.url);
      onToast('✓ Photo saved to the cloud and published to your portfolio.');
    } catch (error) {
      onToast('Photo was not saved: ' + (error.message || 'Please try again.'));
    } finally { setUploading(false); }
  };

  const resetPhoto = async () => {
    if (uploading) return;
    setUploading(true);
    try {
      const { error } = await resetProfilePhoto();
      if (error) throw error;
      cachePhoto(defaultPhoto);
      onToast('✓ Default portrait restored on your live portfolio.');
    } catch (error) {
      onToast('Photo was not restored: ' + (error.message || 'Please try again.'));
    } finally { setUploading(false); }
  };

  return <section className="admin-panel appearance-panel" aria-busy={uploading}>
    <div className="panel-header"><div><p className="eyebrow">Visual brand & media</p><h2>Hero portrait</h2></div><span className="status-badge"><FiCheckCircle /> Cloud connected</span></div>
    <div className="appearance-grid">
      <div className="appearance-preview"><div className="appearance-photo-frame"><img src={photo} alt="Current portrait" /></div><div><strong>Portfolio portrait</strong><p>Your photo appears in the sketch frame on your live homepage. A transparent PNG works best with this style.</p></div></div>
      <div className="appearance-controls">
        <label className="upload-zone"><FiUploadCloud /><strong>{uploading ? 'Saving your portrait…' : 'Upload new portrait'}</strong><span>JPG, PNG, WEBP, or AVIF · Up to 10 MB</span><input aria-label="Upload new portrait" type="file" accept="image/jpeg,image/png,image/webp,image/avif" disabled={uploading} onChange={savePhoto} /></label>
        <button className="secondary-button" disabled={uploading} onClick={resetPhoto}><FiRefreshCw /> Restore default photo</button>
      </div>
    </div>
  </section>;
}

/* ── Admin Resume / CV Manager ───────────────────────────────── */
function AdminResumeManager({ cv, onSave, onReset, onToast }) {
  const [loading, setLoading] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [dragOver, setDragOver] = useState(false);

  const activeCv = cv || defaultCv;

  const handleFileUpload = async (file) => {
    if (!file) return;
    const allowed = ['.pdf', '.docx', '.doc'];
    const ext = '.' + (file.name.split('.').pop() || '').toLowerCase();
    if (!allowed.includes(ext)) {
      onToast('Please upload a PDF or Word document (.pdf, .docx, .doc)');
      return;
    }

    setLoading(true);
    onToast(`Processing ${file.name}…`);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64 = e.target.result;
      const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;

      try {
        const res = await saveCvDocument({
          file,
          filename: file.name,
          filesize: sizeStr,
          base64Fallback: base64
        });

        if (res.success && res.cv) {
          onSave(res.cv);
          onToast(`✓ CV file "${file.name}" uploaded and published!`);
        } else {
          const localRecord = {
            url: base64,
            filename: file.name,
            filesize: sizeStr,
            updatedAt: new Date().toISOString()
          };
          onSave(localRecord);
          onToast(`✓ CV saved locally: ${file.name}`);
        }
      } catch (err) {
        onToast(`Upload failed: ${err.message || 'Unknown error'}`);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleLinkSubmit = async (e) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setLoading(true);
    const trimmed = urlInput.trim();
    const urlFilename = trimmed.split('/').pop()?.split('?')[0] || 'Kalab_Awoke_CV.pdf';

    try {
      const res = await saveCvDocument({
        url: trimmed,
        filename: urlFilename.endsWith('.pdf') || urlFilename.endsWith('.docx') ? urlFilename : 'Kalab_Awoke_CV.pdf',
        filesize: 'Direct Link'
      });

      if (res.success && res.cv) {
        onSave(res.cv);
        setUrlInput('');
        onToast('✓ CV direct URL configured and published!');
      }
    } catch (err) {
      onToast(`Error saving link: ${err.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadTest = () => {
    if (!activeCv.url) {
      onToast('No CV URL configured.');
      return;
    }
    const a = document.createElement('a');
    a.href = activeCv.url;
    a.download = activeCv.filename || 'Kalab_Awoke_CV.docx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast(`Downloading ${activeCv.filename || 'CV'}…`);
  };

  return (
    <section className="admin-panel cv-admin-panel">
      <div className="panel-header">
        <div>
          <p className="eyebrow">Career & Credentials</p>
          <h2>Curriculum Vitae / Resume</h2>
          <p className="panel-desc">
            Visitors can download your CV across the portfolio hero, top navigation bar, command palette (⌘K), and mobile menu.
          </p>
        </div>
        <span className="status-badge live-badge">
          <span className="live-pulse" /> Live on Portfolio
        </span>
      </div>

      <div className="cv-manager-layout">
        {/* Current Active CV Status Card */}
        <div className="cv-active-card">
          <div className="cv-file-badge">
            <div className="cv-file-icon-wrap">
              <FiFileText className="cv-file-icon" />
            </div>
            <div className="cv-file-meta">
              <span className="cv-file-label">Active Document</span>
              <strong className="cv-file-name">{activeCv.filename || 'Kalab_Awoke_CV.docx'}</strong>
              <div className="cv-file-chips">
                <span className="cv-chip size-chip">{activeCv.filesize || '37 KB'}</span>
                <span className="cv-chip status-chip">Ready for Download</span>
                {activeCv.updatedAt && (
                  <span className="cv-chip date-chip">Updated {new Date(activeCv.updatedAt).toLocaleDateString()}</span>
                )}
              </div>
            </div>
          </div>

          <div className="cv-actions-row">
            <button className="primary-button cv-test-btn" onClick={handleDownloadTest}>
              <FiDownload /> Test Download
            </button>
            {activeCv.url && (
              <a
                className="secondary-button"
                href={activeCv.url}
                target="_blank"
                rel="noreferrer"
              >
                <FiExternalLink /> Open Link / Preview
              </a>
            )}
            <button
              className="secondary-button cv-reset-btn"
              onClick={onReset}
              title="Revert to bundled default CV"
            >
              <FiRefreshCw /> Restore Default CV
            </button>
          </div>
        </div>

        {/* Upload Dropzone */}
        <div className="cv-upload-grid">
          <div
            className={`cv-dropzone ${dragOver ? 'drag-over' : ''} ${loading ? 'uploading' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) handleFileUpload(file);
            }}
          >
            <FiUploadCloud className="cv-drop-icon" />
            <div className="cv-drop-title">
              {loading ? 'Uploading & Synchronizing Document…' : 'Drag & Drop New CV File Here'}
            </div>
            <p className="cv-drop-sub">
              Supports <strong>PDF (.pdf)</strong>, <strong>Word (.docx, .doc)</strong> up to 10 MB.
            </p>
            <label className="primary-button cv-browse-btn">
              <input
                type="file"
                accept=".pdf,.docx,.doc"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
                disabled={loading}
                style={{ display: 'none' }}
              />
              <FiPlus /> Browse from Computer
            </label>
          </div>

          {/* External Link Option */}
          <div className="cv-link-card">
            <h3>Or Link to External Hosted CV</h3>
            <p>If you prefer hosting your resume on Google Drive, GitHub Releases, Notion, or S3, enter the direct URL below:</p>
            <form onSubmit={handleLinkSubmit} className="cv-link-form">
              <input
                type="url"
                placeholder="https://example.com/Kalab_Awoke_Resume.pdf"
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                disabled={loading}
              />
              <button className="secondary-button" type="submit" disabled={loading || !urlInput.trim()}>
                Save URL
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}


/* ── 7. Modals: Project, Skill, Experience ───────────────────── */
function ProjectEditorModal({ project, onClose, onSave }) {
  const [form, setForm] = useState({
    title: project.title || '',
    category: project.category || '',
    url: project.url || '',
    metric: project.metric || '',
    tone: project.tone || 'blue',
    description: project.description || '',
    image_url: project.image_url || '',
    tags: (project.tags || []).join(', '),
    highlights: (project.highlights || []).join('\n'),
    liveUrl: project.liveUrl || project.live_url || '',
    githubUrl: project.githubUrl || project.repo_url || '',
  });

  const tones = ['blue', 'gold', 'violet', 'green', 'rose'];

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 1200;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setForm(prev => ({ ...prev, image_url: compressed }));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="project-modal project-modal-wide"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <p className="eyebrow">Project Configurator</p>
            <h2>{project.title ? `Edit "${project.title}"` : 'New Engineering Project'}</h2>
          </div>
          <button className="icon-action" onClick={onClose}><FiX /></button>
        </div>

        <form onSubmit={e => {
          e.preventDefault();
          onSave({
            ...project,
            ...form,
            image_url: form.image_url || null,
            tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
            highlights: form.highlights.split('\n').map(h => h.trim()).filter(Boolean)
          });
        }}>
          <div className="form-two-col">
            <label>
              Project Title
              <input required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Nova Finance" />
            </label>
            <label>
              Category
              <input required value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Fintech Analytics & Operations" />
            </label>
          </div>

          {/* Project Screenshot / Photo Upload & Preview */}
          <div className="project-image-editor-field">
            <label className="field-title">Project Screenshot & Preview Image</label>
            <div className="project-image-uploader-card">
              {form.image_url ? (
                <div className="project-image-preview-box">
                  <img src={form.image_url} alt="Project Preview" className="project-preview-thumb" />
                  <div className="project-image-overlay-actions">
                    <button
                      type="button"
                      className="danger-btn-sm"
                      onClick={() => setForm(prev => ({ ...prev, image_url: '' }))}
                    >
                      <FiTrash2 /> Remove Photo
                    </button>
                  </div>
                </div>
              ) : (
                <label className="project-image-dropzone">
                  <FiImage className="dropzone-icon" />
                  <strong>Upload Project Screenshot</strong>
                  <span>JPG, PNG, WebP · High-res preview</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
              )}
              <div className="project-image-url-input-wrap">
                <span className="or-text">Or paste direct image URL:</span>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/... or https://..."
                  value={form.image_url && !form.image_url.startsWith('data:image') ? form.image_url : ''}
                  onChange={e => setForm({ ...form, image_url: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="form-three-col">
            <label>
              Browser Mockup URL
              <input value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="app.novafinance.io" />
            </label>
            <label>
              Key Metric Highlight
              <input value={form.metric} onChange={e => setForm({ ...form, metric: e.target.value })} placeholder="⚡ 420ms Avg Latency" />
            </label>
            <label>
              Visual Accent Tone
              <div className="tone-picker">
                {tones.map(t => (
                  <button
                    type="button"
                    key={t}
                    className={`tone-btn tone-${t} ${form.tone === t ? 'selected' : ''}`}
                    onClick={() => setForm({ ...form, tone: t })}
                    title={`Tone: ${t}`}
                  />
                ))}
              </div>
            </label>
          </div>

          <label>
            Case Description
            <textarea required rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the problem, outcomes, and value delivered..." />
          </label>

          <label>
            Engineering Wins & Architecture <small>(One highlight per line)</small>
            <textarea rows="3" value={form.highlights} onChange={e => setForm({ ...form, highlights: e.target.value })} placeholder="Sub-second real-time balance aggregation with Supabase.&#10;Optimistic state mutations with automatic rollback." />
          </label>

          <div className="form-two-col">
            <label>
              Live Demo Link
              <input type="url" value={form.liveUrl} onChange={e => setForm({ ...form, liveUrl: e.target.value })} placeholder="https://..." />
            </label>
            <label>
              GitHub Repository Link
              <input type="url" value={form.githubUrl} onChange={e => setForm({ ...form, githubUrl: e.target.value })} placeholder="https://github.com/..." />
            </label>
          </div>

          <label>
            Technologies <small>(Comma separated)</small>
            <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })} placeholder="React 19, TypeScript, Supabase, Tailwind" />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button className="primary-button"><FiCheckCircle /> Save Project</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function SkillEditorModal({ skill, onClose, onSave }) {
  const [form, setForm] = useState({
    name: skill.name || '',
    category: skill.category || 'Frontend',
    level: skill.level || 'Core Specialty',
    desc: skill.desc || ''
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="project-modal"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <p className="eyebrow">Skills Matrix</p>
            <h2>{skill.name ? `Edit Skill: ${skill.name}` : 'Add Technology'}</h2>
          </div>
          <button className="icon-action" onClick={onClose}><FiX /></button>
        </div>

        <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
          <label>
            Skill Name
            <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="e.g. TypeScript" />
          </label>

          <div className="form-two-col">
            <label>
              Category Discipline
              <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                <option value="Frontend">Frontend</option>
                <option value="Backend">Backend</option>
                <option value="Systems">Systems</option>
              </select>
            </label>
            <label>
              Specialty Tier / Level
              <input value={form.level} onChange={e => setForm({ ...form, level: e.target.value })} placeholder="e.g. Strict Mode" />
            </label>
          </div>

          <label>
            Technical Note / Architectural Specialty
            <textarea rows="3" value={form.desc} onChange={e => setForm({ ...form, desc: e.target.value })} placeholder="Type-level programming, generics, robust interfaces..." />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button className="primary-button"><FiCheckCircle /> Save Skill</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

function ExperienceEditorModal({ experience, onClose, onSave }) {
  const [form, setForm] = useState({
    role: experience.role || '',
    company: experience.company || '',
    period: experience.period || experience.date_range || '',
    description: experience.description || ''
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <motion.div
        className="project-modal"
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        onClick={e => e.stopPropagation()}
      >
        <div className="panel-header">
          <div>
            <p className="eyebrow">Career Milestone</p>
            <h2>{experience.role ? `Edit Experience` : 'Add Experience Entry'}</h2>
          </div>
          <button className="icon-action" onClick={onClose}><FiX /></button>
        </div>

        <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
          <div className="form-two-col">
            <label>
              Role Title
              <input required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="Lead Frontend Architect" />
            </label>
            <label>
              Company / Team
              <input required value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} placeholder="Independent Studio" />
            </label>
          </div>

          <label>
            Period / Date Range
            <input value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} placeholder="2024 — Present" />
          </label>

          <label>
            Key Accomplishments & Responsibilities
            <textarea rows="3" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Architecting high-frequency financial dashboards and modular design systems..." />
          </label>

          <div className="modal-actions">
            <button type="button" className="secondary-button" onClick={onClose}>Cancel</button>
            <button className="primary-button"><FiCheckCircle /> Save Experience</button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}

/* ── Export Root Admin App ───────────────────────────────────── */
export default function AdminApp() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [recoveryMode, setRecoveryMode] = useState(() => (
    typeof window !== 'undefined' && window.location.hash.includes('type=recovery')
  ));

  useEffect(() => {
    let active = true;
    localStorage.removeItem('kalab_admin_session');
    if (!supabase) { setChecking(false); return; }
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' && isPortfolioOwner(session?.user)) {
        setRecoveryMode(true);
        setUser(session.user);
        return;
      }
      if (event !== 'INITIAL_SESSION') setUser(isPortfolioOwner(session?.user) ? session.user : null);
    });
    supabase.auth.getUser().then(({ data, error }) => {
      if (active) setUser(!error && isPortfolioOwner(data?.user) ? data.user : null);
    }).catch(() => { if (active) setUser(null); }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  const handleLogout = async () => {
    setUser(null);
    setRecoveryMode(false);
    localStorage.removeItem('kalab_admin_session');
    if (supabase) await supabase.auth.signOut({ scope: 'local' });
  };

  if (checking) return <div className="admin-shell auth-shell"><p role="status">Checking your sign-in…</p></div>;
  if (user && recoveryMode) {
    return <OwnerPasswordRecovery onComplete={() => setRecoveryMode(false)} onCancel={() => setRecoveryMode(false)} />;
  }
  return user ? <AdminDashboard user={user} onLogout={handleLogout} /> : <AdminLogin onLogin={setUser} />;
}
