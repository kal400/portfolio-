import React, { useEffect, useId, useState } from 'react';
import { projects } from './data';

const assets = {
  architecture: '/images/form-studio.jpg',
  landscape: '/images/field-notes.jpg',
};

function PreviewImage({ src, alt, className = '' }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  return failed
    ? <div className={`preview-image-fallback ${className}`} role="img" aria-label={alt} />
    : <img className={className} src={src} alt={alt} onError={() => setFailed(true)} />;
}

function ArchitecturePreview() {
  return (
    <div className="architecture-preview">
      <div className="preview-masthead">
        <span className="architecture-wordmark">Form Studio</span>
        <span className="preview-mini-nav">Work <span>Studio</span> <span>Journal</span> Contact</span>
      </div>
      <div className="architecture-cover">
        <div className="architecture-copy">
          <span className="preview-eyebrow">Architecture & interiors</span>
          <h3>Architecture<br />for people<br />and place.</h3>
          <span className="architecture-rule" />
          <p>A design practice focused on thoughtful, enduring spaces.</p>
        </div>
        <PreviewImage src={assets.architecture} alt="Contemporary architecture with clean geometric forms" className="architecture-photo" />
      </div>
      <div className="preview-colophon"><span>Spaces for everyday life</span><span>Selected works / 2025</span></div>
    </div>
  );
}

function FinancePreview() {
  const chartId = useId();
  return (
    <div className="finance-preview">
      <div className="finance-sidebar" aria-hidden="true">
        <strong><span className="finance-symbol">n</span> Nova Finance</strong>
        {['Overview', 'Transactions', 'Budgets', 'Accounts', 'Reports'].map((label, index) => (
          <span key={label} className={index === 0 ? 'finance-nav-active' : ''}><i>{['▦', '⇄', '◫', '▤', '↗'][index]}</i>{label}</span>
        ))}
        <small>Your finances, clearly.</small>
      </div>
      <div className="finance-main">
        <div className="finance-heading"><div><h3>Overview</h3><p>A little clarity for your everyday finances.</p></div><span className="finance-avatar">K</span></div>
        <div className="finance-stats">
          {[['Total balance', '$24,560', '+6.2%'], ['Income', '$8,320', '+4.8%'], ['Expenses', '$3,760', '−1.3%']].map(([label, value, change]) => (
            <div key={label}><span>{label}</span><strong>{value}</strong><small>{change} <span>this month</span></small></div>
          ))}
        </div>
        <div className="finance-chart">
          <div><strong>Balance over time</strong><span>Last 6 months ⌄</span></div>
          <svg viewBox="0 0 520 155" role="img" aria-label="Illustrative balance chart trending upward">
            <defs><clipPath id={chartId}><rect x="0" y="0" width="520" height="155" /></clipPath></defs>
            <g className="chart-grid">{[25, 60, 95, 130].map(y => <line key={y} x1="0" y1={y} x2="520" y2={y} />)}</g>
            <g clipPath={`url(#${chartId})`}><path className="chart-area" d="M0 122 C45 119 59 94 103 99 S164 119 211 91 S276 83 312 66 S370 66 414 41 S479 38 520 16 L520 155 L0 155 Z" /><path className="chart-line" d="M0 122 C45 119 59 94 103 99 S164 119 211 91 S276 83 312 66 S370 66 414 41 S479 38 520 16" /></g>
          </svg>
          <div className="chart-months"><span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span></div>
        </div>
      </div>
    </div>
  );
}

function EditorialPreview() {
  return (
    <div className="notes-preview">
      <div className="preview-masthead"><span className="notes-wordmark">Field Notes</span><span className="preview-mini-nav">Stories <span>Journal</span> About</span></div>
      <div className="notes-cover">
        <PreviewImage src={assets.landscape} alt="Green hills and an open landscape" className="notes-photo" />
        <div className="notes-copy"><span className="preview-eyebrow">A slower perspective</span><h3>Stories from<br />the landscape.</h3><p>A place for people, places, and the things we notice along the way.</p><span className="notes-read">Read the journal ↗</span></div>
      </div>
      <div className="preview-colophon"><span>Independent stories. Thoughtfully told.</span><span>Field Notes / Journal</span></div>
    </div>
  );
}

function WorkflowPreview() {
  const columns = [
    ['Planned', ['Project search', 'Account settings']],
    ['In progress', ['Dashboard layout', 'API integration']],
    ['Complete', ['Navigation', 'Release checklist']],
  ];
  return <div className="workflow-preview"><div className="workflow-header"><strong>◫ &nbsp; Ops Board</strong><span>Workspace / Product</span><span className="workflow-avatar">K</span></div><div className="workflow-title"><h3>Product workspace</h3><span>Board &nbsp; / &nbsp; Overview</span></div><div className="workflow-columns">{columns.map(([title, items], index) => <div className="workflow-column" key={title}><div className="workflow-column-title"><span className={`workflow-dot dot-${index}`} />{title}<span>2</span></div>{items.map((item, itemIndex) => <div className="workflow-card" key={item}><small>{index === 2 ? 'Completed' : itemIndex ? 'Development' : 'Interface'}</small><strong>{item}</strong><div><span>Product team</span><i>{index === 2 ? '✓' : 'K'}</i></div></div>)}</div>)}</div></div>;
}

function CommercePreview() {
  return <div className="commerce-preview"><div className="commerce-header"><strong>market home.</strong><span>Lighting &nbsp; Furniture &nbsp; Objects</span><span>Bag (0)</span></div><div className="commerce-product"><div className="commerce-product-art"><svg viewBox="0 0 250 220" aria-hidden="true"><ellipse cx="131" cy="201" rx="66" ry="6" fill="#c7c0af" /><path d="M128 190 V86 Q128 56 155 56" fill="none" stroke="#7d6f54" strokeWidth="7" /><path d="M103 190 Q128 180 153 190 L162 198 H94 Z" fill="#8c7d60" /><path d="M115 85 Q145 23 181 72 L184 86 Z" fill="#b9aa87" /><ellipse cx="149" cy="86" rx="35" ry="7" fill="#e6d5a7" /><path d="M131 194 V89" stroke="#b8a888" strokeWidth="2" /></svg><span>Objects for everyday living.</span></div><div className="commerce-product-copy"><span className="preview-eyebrow">The lighting collection</span><h3>A softer<br />kind of light.</h3><p>Considered form. Everyday function.</p><strong>Arc Table Light <span>$129</span></strong><div className="commerce-swatches"><i /><i /><i /></div><span className="commerce-shop">Discover the collection &nbsp; ↗</span></div></div></div>;
}

export default function ProjectPreview({ project }) {
  const title = project.title.toLowerCase();
  const original = projects.find(item => item.title.toLowerCase() === title);
  const hasCustomImage = project.image_url && project.image_url !== original?.image_url;
  if (!hasCustomImage && title === 'form studio') return <ArchitecturePreview />;
  if (!hasCustomImage && title === 'nova finance') return <FinancePreview />;
  if (!hasCustomImage && title === 'field notes') return <EditorialPreview />;
  if (!hasCustomImage && title === 'ops board') return <WorkflowPreview />;
  if (!hasCustomImage && title === 'market home') return <CommercePreview />;
  return (
    <div className="custom-preview">
      {project.image_url ? <PreviewImage src={project.image_url} alt={`${project.title} preview`} /> : <div className="custom-preview-title">{project.title}<span>{project.category}</span></div>}
    </div>
  );
}
