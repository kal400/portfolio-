import React, { useId } from 'react';

const silhouette = 'M276 30C335 18 401 53 397 119C394 160 367 185 401 223C425 250 468 271 468 322C470 380 412 397 358 419C301 442 279 497 222 512C162 528 88 479 61 432C26 373 67 308 111 273C152 240 164 215 164 170C163 112 179 47 236 34C249 31 263 30 276 30Z';

export default function PortraitArt({ src, onError }) {
  const id = useId().replace(/:/g, '');
  return <figure className="portrait-art">
    <svg viewBox="0 0 520 560" role="img" aria-labelledby={`${id}-title ${id}-description`}>
      <title id={`${id}-title`}>Kalab Awoke</title>
      <desc id={`${id}-description`}>Portrait with hand-drawn details. Full-stack developer based in Addis Ababa, Ethiopia.</desc>
      <defs><clipPath id={`${id}-clip`}><path d={silhouette} /></clipPath></defs>
      <g className="portrait-grid" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M145 40V519M427 36V490M117 61H448M95 151H451M87 283H478M70 459H387" />
        <path d="M139 51H151M421 51H433M139 505H151M421 144H433" />
      </g>
      <path d={silhouette} className="portrait-backdrop" fill="#ded0bc" aria-hidden="true" />
      <image href={src} x="69" y="61" width="402" height="502" preserveAspectRatio="xMidYMin slice" clipPath={`url(#${id}-clip)`} onError={onError} />
      <path d={silhouette} className="portrait-outline" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true" />
      <path d={silhouette} transform="translate(-5 4)" fill="none" stroke="currentColor" strokeWidth=".65" opacity=".5" aria-hidden="true" />
      <g className="portrait-annotations" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M28 176C60 183 98 200 127 226M113 208L127 226L108 222" />
        <path d="M439 31C419 23 391 25 378 48C367 69 376 76 382 63C388 47 374 43 366 54M366 80L364 94L378 85" />
        <path d="M438 471C442 453 436 436 423 425M424 442L423 425L440 431" />
      </g>
      <g className="portrait-handwriting" fill="currentColor" aria-hidden="true">
        <text x="17" y="163" transform="rotate(-6 17 163)">Code &amp; craft</text>
        <text x="351" y="502" transform="rotate(4 351 502)">Addis Ababa,</text>
        <text x="373" y="527" transform="rotate(4 373 527)">Ethiopia</text>
      </g>
      <g transform="translate(451 17)" aria-hidden="true">
        <path fill="#078541" d="M0 0H39V8H0Z" /><path fill="#f5d526" d="M0 8H39V16H0Z" /><path fill="#d83137" d="M0 16H39V24H0Z" />
        <circle cx="19.5" cy="12" r="7" fill="#2385ba" /><path d="m19.5 6 1.6 4.4h4.6L22 13l1.5 4.3-4-2.7-4 2.7L17 13l-3.7-2.6h4.6Z" fill="none" stroke="#f5d526" strokeWidth=".65" />
      </g>
    </svg>
    <figcaption className="sr-only">Kalab Awoke — Addis Ababa, Ethiopia</figcaption>
  </figure>;
}
