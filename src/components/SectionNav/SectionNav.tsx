import React, { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import './SectionNav.css';

interface SectionItem {
  id: string;
  label: string;
  short: string;
  index: string;
}

const SECTIONS: SectionItem[] = [
  { id: 'hero', label: 'Overview', short: 'Intro', index: '01' },
  { id: 'about', label: 'About', short: 'About', index: '02' },
  { id: 'experience', label: 'Experience', short: 'Roles', index: '03' },
  { id: 'projects', label: 'Featured Work', short: 'Work', index: '04' },
  { id: 'skills', label: 'Expertise', short: 'Skills', index: '05' },
  { id: 'philosophy', label: 'Philosophy', short: 'Approach', index: '06' },
  { id: 'certifications', label: 'Certifications', short: 'Certs', index: '07' },
  { id: 'contact', label: 'Get in Touch', short: 'Contact', index: '08' },
];

/**
 * Scrolls to a target section while respecting reduced-motion preferences.
 */
function scrollToSection(id: string): void {
  const target = document.getElementById(id);
  if (!target) return;

  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
}

export const SectionNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(SECTIONS[0].id);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const scrollProgress = useScrollProgress();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeItem = SECTIONS.find((item) => item.id === activeId) || SECTIONS[0];
  const progressStyle = { '--scroll-progress': scrollProgress } as React.CSSProperties;

  // Keep active section synchronized with scroll position (clamped to final section at bottom)
  useEffect(() => {
    const updateActive = () => {
      const totalHeight = document.documentElement.scrollHeight;
      if (window.innerHeight + window.scrollY >= totalHeight - 4) {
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

    window.addEventListener('scroll', updateActive, { passive: true });
    updateActive();
    return () => window.removeEventListener('scroll', updateActive);
  }, []);

  const openSheet = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    try {
      if (typeof dialog.showModal === 'function' && !dialog.open) {
        dialog.showModal();
      } else {
        dialog.setAttribute('open', '');
      }
      setIsSheetOpen(true);
    } catch {
      setIsSheetOpen(false);
    }
  }, []);

  const closeSheet = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      try {
        dialog.close();
      } catch {
        dialog.removeAttribute('open');
      }
    }
    setIsSheetOpen(false);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setIsSheetOpen(false);
      triggerRef.current?.focus();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  const handleLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string, shouldCloseSheet: boolean) => {
      if (
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      ) {
        return;
      }
      if (!document.getElementById(id)) return;

      event.preventDefault();
      if (shouldCloseSheet) closeSheet();
      setActiveId(id);
      scrollToSection(id);
    },
    [closeSheet]
  );

  return (
    <>
      {/* Desktop: Minimal floating dot rail (no box, no extra chrome) */}
      <nav
        className="section-dots"
        aria-label="Page sections"
        style={progressStyle}
      >
        <div className="section-dots-thread" aria-hidden="true">
          <div className="section-dots-thread-fill" />
        </div>

        <ul className="section-dots-list">
          {SECTIONS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <li key={item.id} className="section-dots-item">
                <a
                  href={`#${item.id}`}
                  onClick={(event) => handleLinkClick(event, item.id, false)}
                  className={`section-dots-link ${isActive ? 'target-current' : ''}`}
                  aria-current={isActive ? 'true' : undefined}
                  aria-label={item.label}
                >
                  <span className="section-dots-tooltip" aria-hidden="true">
                    {item.label}
                  </span>
                  <span className="section-dots-marker" aria-hidden="true" />
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile: Minimal bottom-left active section chip */}
      <button
        ref={triggerRef}
        type="button"
        className="section-mobile-chip"
        onClick={openSheet}
        aria-haspopup="dialog"
        aria-expanded={isSheetOpen}
        aria-controls="section-mobile-dialog"
        aria-label={`${activeItem.label}. Open section menu`}
      >
        <span className="section-mobile-dot" aria-hidden="true" />
        <span className="section-mobile-text">{activeItem.short}</span>
      </button>

      {/* Mobile: Clean native <dialog> bottom sheet */}
      <dialog
        ref={dialogRef}
        id="section-mobile-dialog"
        className="section-mobile-dialog"
        aria-label="Sections"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeSheet();
          }
        }}
      >
        <nav className="section-mobile-sheet" aria-label="Section menu">
          <div className="section-mobile-handle" aria-hidden="true" />

          <div className="section-mobile-header">
            <span className="section-mobile-title">Sections</span>
            <button
              type="button"
              className="section-mobile-close"
              onClick={closeSheet}
              aria-label="Close section menu"
              autoFocus
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <ul className="section-mobile-list">
            {SECTIONS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id, true)}
                    className={`section-mobile-link ${isActive ? 'target-current' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <span className="section-mobile-index">{item.index}</span>
                    <span className="section-mobile-label">{item.label}</span>
                    {isActive && <span className="section-mobile-active-dot" aria-hidden="true" />}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </dialog>
    </>
  );
};
