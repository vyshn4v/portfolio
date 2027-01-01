import React, { useCallback, useEffect, useRef, useState } from 'react';
import { LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, ChevronUp, Mail, Pin, PinOff, X } from 'lucide-react';
import { useScrollProgress } from '../../hooks/useScrollProgress';
import { NAV_SECTIONS } from './sections';
import './SectionNav.css';

const MINI_RING_RADIUS = 13;
const MINI_RING_CIRCUMFERENCE = 2 * Math.PI * MINI_RING_RADIUS;
const TOTAL_COUNT = String(NAV_SECTIONS.length).padStart(2, '0');
const SPRING_TRANSITION = { type: 'spring' as const, stiffness: 460, damping: 36, mass: 0.7 };

/**
 * Safely scrolls to a section element by ID while respecting reduced-motion preferences.
 */
function scrollElementIntoView(id: string, prefersReduced: boolean): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
}

/**
 * Safely scrolls the page back to the top while respecting reduced-motion preferences.
 */
function scrollToPageTop(prefersReduced: boolean): void {
  window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
}

export const SectionNav: React.FC = () => {
  const [activeId, setActiveId] = useState<string>(NAV_SECTIONS[0].id);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [isFocusInside, setIsFocusInside] = useState<boolean>(false);
  const [isPinned, setIsPinned] = useState<boolean>(false);
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);

  const scrollProgress = useScrollProgress();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const dockRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetTriggerRef = useRef<HTMLButtonElement>(null);

  const isExpanded = isPinned || isHovered || isFocusInside;
  const percentRead = Math.round(scrollProgress * 100);
  const activeItem = NAV_SECTIONS.find((item) => item.id === activeId) || NAV_SECTIONS[0];
  const ActiveIcon = activeItem.icon;
  const ringOffset = MINI_RING_CIRCUMFERENCE * (1 - scrollProgress);
  const progressStyle = { '--scroll-progress': scrollProgress } as React.CSSProperties;

  // Keep active section synchronized with scroll position (with bottom clamp for Contact)
  useEffect(() => {
    const updateActiveSection = () => {
      const totalHeight = document.documentElement.scrollHeight;
      const reachedBottom = window.innerHeight + window.scrollY >= totalHeight - 4;
      if (reachedBottom) {
        setActiveId(NAV_SECTIONS[NAV_SECTIONS.length - 1].id);
        return;
      }

      const probeY = window.scrollY + window.innerHeight * 0.35;
      let nextId = NAV_SECTIONS[0].id;

      for (let i = NAV_SECTIONS.length - 1; i >= 0; i--) {
        const target = document.getElementById(NAV_SECTIONS[i].id);
        if (target && probeY >= target.offsetTop) {
          nextId = NAV_SECTIONS[i].id;
          break;
        }
      }

      setActiveId(nextId);
    };

    window.addEventListener('scroll', updateActiveSection, { passive: true });
    updateActiveSection();
    return () => window.removeEventListener('scroll', updateActiveSection);
  }, []);

  // Sync mobile native <dialog> top-layer modal open/close state safely
  const openMobileSheet = useCallback(() => {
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

  const closeMobileSheet = useCallback(() => {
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

  // Keep React state in sync when native Escape or browser close fires on <dialog>
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setIsSheetOpen(false);
      sheetTriggerRef.current?.focus();
    };

    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, []);

  // Collapse desktop focus-expanded dock when clicking outside
  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setIsFocusInside(false);
        setIsHovered(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, []);

  const handleLinkClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, id: string, closeSheet: boolean) => {
      const target = document.getElementById(id);
      if (!target) return;

      event.preventDefault();
      if (closeSheet) {
        closeMobileSheet();
      }
      setActiveId(id);
      scrollElementIntoView(id, prefersReducedMotion);
    },
    [closeMobileSheet, prefersReducedMotion]
  );

  const handleDockFocus = (event: React.FocusEvent<HTMLElement>) => {
    if (event.target.matches(':focus-visible')) {
      setIsFocusInside(true);
    }
  };

  const handleDockBlur = (event: React.FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsFocusInside(false);
    }
  };

  return (
    <>
      {/* ============================================================
          DESKTOP: Unified Tactile Icon Dock + Morphing Glass Drawer
          Icons stay pinned to the right edge so cursor never loses target
          ============================================================ */}
      <nav
        ref={dockRef}
        className={`chapter-dock ${isExpanded ? 'is-expanded' : ''} ${isPinned ? 'is-pinned' : ''}`}
        aria-label="Page sections"
        style={progressStyle}
        data-expanded={isExpanded ? 'true' : 'false'}
        onMouseEnter={() => {
          if (window.matchMedia('(hover: hover)').matches) {
            setIsHovered(true);
          }
        }}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={handleDockFocus}
        onBlur={handleDockBlur}
      >
        {/* Vertical hairline progress rail along the dock's outer right edge */}
        <div className="chapter-dock-progress-rail" aria-hidden="true">
          <div className="chapter-dock-progress-fill" />
        </div>

        {/* Header (unmasks smoothly when dock expands) */}
        <div className="chapter-dock-header">
          <div className="chapter-dock-header-meta">
            <span className="chapter-dock-eyebrow">CHAPTERS</span>
            <span className="chapter-dock-percent">
              {activeItem.index}/{TOTAL_COUNT} · {percentRead}%
            </span>
          </div>

          <button
            type="button"
            className="chapter-dock-pin-btn"
            onClick={() => setIsPinned((prev) => !prev)}
            aria-pressed={isPinned}
            aria-label={isPinned ? 'Unpin chapter menu' : 'Pin chapter menu'}
            title={isPinned ? 'Unpin menu' : 'Pin menu open'}
          >
            {isPinned ? <PinOff size={14} aria-hidden="true" /> : <Pin size={14} aria-hidden="true" />}
          </button>
        </div>

        {/* Horizontal progress track under header when expanded */}
        <div className="chapter-dock-header-track" aria-hidden="true">
          <div className="chapter-dock-header-fill" />
        </div>

        {/* Chapter rows */}
        <LayoutGroup id="chapter-dock-indicator">
          <ul className="chapter-dock-list">
            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;

              return (
                <li key={item.id} className="chapter-dock-item">
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id, false)}
                    className={`chapter-dock-link ${isActive ? 'target-current' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                    title={!isExpanded ? `${item.index} · ${item.label}` : undefined}
                  >
                    {/* Smooth spring-gliding active background */}
                    {isActive && (
                      <motion.span
                        className="chapter-dock-active-bg"
                        layoutId={prefersReducedMotion ? undefined : 'chapter-dock-active-pill'}
                        layoutDependency={activeId}
                        transition={SPRING_TRANSITION}
                        aria-hidden="true"
                      />
                    )}

                    {/* Left-side rich metadata (unmasks as dock widens) */}
                    <span className="chapter-dock-copy">
                      <span className="chapter-dock-title-row">
                        <span className="chapter-dock-title">{item.label}</span>
                        <span className="chapter-dock-row-index">{item.index}</span>
                      </span>
                      <span className="chapter-dock-subtitle">{item.subtitle}</span>
                    </span>

                    {/* Right-pinned fixed icon column (stays stationary while expanding) */}
                    <span className="chapter-dock-icon-slot" aria-hidden="true">
                      <Icon size={16} strokeWidth={isActive ? 2.25 : 1.85} />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </LayoutGroup>

        {/* Integrated footer actions */}
        <div className="chapter-dock-footer">
          <button
            type="button"
            className="chapter-dock-action chapter-dock-top-btn"
            onClick={() => scrollToPageTop(prefersReducedMotion)}
            aria-label="Scroll back to top"
            title="Back to top"
          >
            <span className="chapter-dock-action-copy">
              <span>Back to top</span>
            </span>
            <span className="chapter-dock-icon-slot" aria-hidden="true">
              <ArrowUp size={15} />
            </span>
          </button>

          <a
            href="#contact"
            className="chapter-dock-contact-chip"
            onClick={(event) => handleLinkClick(event, 'contact', false)}
          >
            <Mail size={13} aria-hidden="true" />
            <span>Contact</span>
          </a>
        </div>
      </nav>

      {/* ============================================================
          MOBILE: Bottom-Left Progress Pill + Native <dialog> Bottom Sheet
          Balances Meet Yoho on bottom-right with zero mid-screen clutter
          ============================================================ */}
      <button
        ref={sheetTriggerRef}
        type="button"
        className="chapter-mobile-pill"
        onClick={openMobileSheet}
        aria-haspopup="dialog"
        aria-expanded={isSheetOpen}
        aria-controls="chapter-mobile-dialog"
        aria-label={`${activeItem.short} section (${activeItem.index} of ${TOTAL_COUNT}). Open chapter menu`}
      >
        <span className="chapter-mobile-ring-wrap" aria-hidden="true">
          <svg
            className="chapter-mobile-ring"
            viewBox="0 0 32 32"
            width="32"
            height="32"
          >
            <circle className="chapter-mobile-ring-track" cx="16" cy="16" r={MINI_RING_RADIUS} />
            <circle
              className="chapter-mobile-ring-fill"
              cx="16"
              cy="16"
              r={MINI_RING_RADIUS}
              strokeDasharray={MINI_RING_CIRCUMFERENCE}
              strokeDashoffset={ringOffset}
            />
          </svg>
          <span className="chapter-mobile-ring-icon">
            <ActiveIcon size={13} strokeWidth={2.2} />
          </span>
        </span>

        <span className="chapter-mobile-label">{activeItem.short}</span>
        <span className="chapter-mobile-count">
          {activeItem.index}/{TOTAL_COUNT}
        </span>
        <ChevronUp size={14} className="chapter-mobile-chevron" aria-hidden="true" />
      </button>

      <dialog
        ref={dialogRef}
        id="chapter-mobile-dialog"
        className="chapter-sheet-dialog"
        aria-label="Jump to section"
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            closeMobileSheet();
          }
        }}
      >
        <nav className="chapter-sheet-panel" aria-label="Chapter menu">
          <div className="chapter-sheet-handle" aria-hidden="true" />

          <div className="chapter-sheet-header">
            <div className="chapter-sheet-heading">
              <span className="chapter-sheet-eyebrow">JUMP TO SECTION</span>
              <span className="chapter-sheet-stats">
                {activeItem.index} / {TOTAL_COUNT} · {percentRead}%
              </span>
            </div>

            <button
              type="button"
              className="chapter-sheet-close"
              onClick={closeMobileSheet}
              aria-label="Close chapter menu"
              autoFocus
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>

          <div className="chapter-sheet-progress-track" aria-hidden="true">
            <div
              className="chapter-sheet-progress-fill"
              style={{ transform: `scaleX(${scrollProgress})` }}
            />
          </div>

          <ul className="chapter-sheet-grid">
            {NAV_SECTIONS.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;

              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={(event) => handleLinkClick(event, item.id, true)}
                    className={`chapter-sheet-card ${isActive ? 'target-current' : ''}`}
                    aria-current={isActive ? 'true' : undefined}
                  >
                    <div className="chapter-sheet-card-top">
                      <span className="chapter-sheet-card-icon" aria-hidden="true">
                        <Icon size={15} strokeWidth={2.1} />
                      </span>
                      <span className="chapter-sheet-card-index">{item.index}</span>
                    </div>
                    <span className="chapter-sheet-card-title">{item.label}</span>
                    <span className="chapter-sheet-card-subtitle">{item.subtitle}</span>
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
