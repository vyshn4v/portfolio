import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Compass, X } from 'lucide-react';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import './SectionNav.css';

interface SectionItem {
  id: string;
  label: string;
  index: string;
}

const SECTIONS: SectionItem[] = [
  { id: 'hero', label: 'Overview', index: '01' },
  { id: 'about', label: 'About', index: '02' },
  { id: 'experience', label: 'Experience', index: '03' },
  { id: 'projects', label: 'Featured Work', index: '04' },
  { id: 'skills', label: 'Expertise', index: '05' },
  { id: 'philosophy', label: 'Philosophy', index: '06' },
  { id: 'certifications', label: 'Certifications', index: '07' },
  { id: 'contact', label: 'Get in Touch', index: '08' },
];

const RING_RADIUS = 19;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export const SectionNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);
  const scrollProgress = useScrollProgress();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  // Track active section while scrolling, including clamping to the last section at page bottom
  useEffect(() => {
    const updateActiveSection = () => {
      const totalHeight = document.documentElement.scrollHeight;
      const reachedBottom = window.innerHeight + window.scrollY >= totalHeight - 4;
      if (reachedBottom) {
        setActiveId(SECTIONS[SECTIONS.length - 1].id);
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.35;
      let nextId = SECTIONS[0].id;

      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const target = document.getElementById(SECTIONS[i].id);
        if (target && probeY >= target.offsetTop) {
          nextId = SECTIONS[i].id;
          break;
        }
      }

      setActiveId(nextId);
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();

    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  // Dismiss mobile sheet on outside click or Escape key
  useEffect(() => {
    if (!isMobileOpen) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsMobileOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMobileOpen(false);
        mobileTriggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobileOpen]);

  const handleLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      setActiveId(id);
      setIsMobileOpen(false);
    },
    []
  );

  const activeItem = SECTIONS.find((item) => item.id === activeId) || SECTIONS[0];
  const totalCount = String(SECTIONS.length).padStart(2, '0');
  const ringOffset = RING_CIRCUMFERENCE * (1 - scrollProgress);
  const progressStyle = { '--scroll-progress': scrollProgress } as React.CSSProperties;

  return (
    <div ref={wrapperRef} className="section-nav-root">
      {/* Desktop: Precision Editorial Spine Rail */}
      <nav
        className="section-nav-rail"
        aria-label="Page sections"
        style={progressStyle}
      >
        <div className="section-nav-counter" aria-hidden="true">
          <span className="section-nav-counter-current">{activeItem.index}</span>
          <span className="section-nav-counter-sep">/</span>
          <span className="section-nav-counter-total">{totalCount}</span>
        </div>

        <div className="section-nav-track-wrap">
          <div className="section-nav-track" aria-hidden="true">
            <div className="section-nav-progress-fill" />
          </div>

          <ul className="section-nav-list">
            {SECTIONS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id} className="section-nav-item">
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id)}
                    className={`section-nav-link ${isActive ? 'target-current' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="section-nav-label-chip">
                      <span className="section-nav-index">{item.index}</span>
                      <span className="section-nav-label">{item.label}</span>
                    </span>
                    <span className="section-nav-tick-slot" aria-hidden="true">
                      <span className="section-nav-tick" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {/* Mobile: Circular Progress-Ring Trigger & Frosted Sheet */}
      {isMobileOpen && (
        <div
          className="section-nav-backdrop"
          onClick={() => setIsMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="section-nav-mobile">
        <button
          ref={mobileTriggerRef}
          type="button"
          className="section-nav-mobile-trigger"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-expanded={isMobileOpen}
          aria-controls="section-nav-mobile-sheet"
          aria-label={`Section ${activeItem.index} of ${totalCount}: ${activeItem.label}. Open section menu`}
        >
          <svg
            className="section-nav-ring"
            viewBox="0 0 44 44"
            width="44"
            height="44"
            aria-hidden="true"
          >
            <circle
              className="section-nav-ring-track"
              cx="22"
              cy="22"
              r={RING_RADIUS}
            />
            <circle
              className="section-nav-ring-fill"
              cx="22"
              cy="22"
              r={RING_RADIUS}
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="section-nav-mobile-index">{activeItem.index}</span>
        </button>
      </div>

      {isMobileOpen && (
        <nav
          id="section-nav-mobile-sheet"
          className="section-nav-sheet"
          aria-label="Mobile page sections"
        >
          <div className="section-nav-sheet-header">
            <div className="section-nav-sheet-title-row">
              <Compass size={14} className="section-nav-sheet-icon" aria-hidden="true" />
              <span className="section-nav-sheet-title">SECTIONS</span>
            </div>
            <div className="section-nav-sheet-meta">
              <span className="section-nav-sheet-count">
                {activeItem.index} / {totalCount}
              </span>
              <button
                type="button"
                className="section-nav-sheet-close"
                onClick={() => {
                  setIsMobileOpen(false);
                  mobileTriggerRef.current?.focus();
                }}
                aria-label="Close section menu"
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          <ul className="section-nav-sheet-list">
            {SECTIONS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id)}
                    className={`section-nav-sheet-link ${isActive ? 'target-current' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="section-nav-sheet-index">{item.index}</span>
                    <span className="section-nav-sheet-label">{item.label}</span>
                    {isActive && <span className="section-nav-sheet-dot" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </div>
  );
};
