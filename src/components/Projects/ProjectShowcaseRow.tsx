import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, Clock } from 'lucide-react';
import type { Project } from '../../data/projects';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const STATUS_BADGE_MAP: Record<Project['status'], { className: string; fallbackLabel: string }> = {
  live: { className: 'live', fallbackLabel: 'LIVE PRODUCTION SYSTEM' },
  completed: { className: 'completed', fallbackLabel: 'COMPLETED ARCHITECTURE' },
  'in-development': { className: 'in-dev', fallbackLabel: 'IN-DEVELOPMENT // SYSTEM ARCHITECTURE' },
};

const GithubIcon: React.FC = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

export interface ProjectShowcaseRowProps {
  project: Project;
  reversed?: boolean;
  surface: React.ReactNode;
}

/**
 * Editorial showcase row presenting project details alongside an interactive product or architecture surface.
 */
export const ProjectShowcaseRow: React.FC<ProjectShowcaseRowProps> = ({
  project,
  reversed = false,
  surface,
}) => {
  const statusConfig = STATUS_BADGE_MAP[project.status] || STATUS_BADGE_MAP.completed;
  const stackItems = Array.isArray(project.stack) ? project.stack : [];
  const bulletItems = Array.isArray(project.bullets) ? project.bullets : [];

  const narrativeColumn = (
    <div className="project-info-col">
      <div className={`project-status-badge ${statusConfig.className}`}>
        <span className={`status-beacon ${project.status === 'live' || project.status === 'in-development' ? 'pulse' : ''}`} aria-hidden="true" />
        <span>{project.badgeText || statusConfig.fallbackLabel}</span>
      </div>

      <div className="project-title-row">
        <h3 className="project-title">{project.name}</h3>
        {project.period && <span className="project-period-badge">{project.period}</span>}
      </div>

      {stackItems.length > 0 && (
        <div className="project-stack-pills">
          {stackItems.map((tech) => (
            <span key={tech} className="project-stack-tag">
              {tech}
            </span>
          ))}
        </div>
      )}

      {bulletItems.length > 0 && (
        <ul className="project-bullets-list">
          {bulletItems.map((bullet, idx) => (
            <li key={`${project.slug}-bullet-${idx}`} className="project-bullet-item">
              <span
                className={`project-bullet-dot ${project.status === 'completed' ? 'dot-teal' : ''}`}
                aria-hidden="true"
              />
              <span>{bullet}</span>
            </li>
          ))}
        </ul>
      )}

      {(project.url || project.githubUrl) && (
        <div className="project-actions-group">
          {project.url && (
            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="project-live-btn"
            >
              <span>{project.liveActionLabel || 'VISIT LIVE DEMO'}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          )}

          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="project-github-btn"
            >
              <GithubIcon />
              <span>VIEW GITHUB</span>
            </a>
          )}
        </div>
      )}

      {project.devNote && (
        <div className="project-dev-note">
          <Clock size={14} color="var(--color-orange)" aria-hidden="true" />
          <span>{project.devNote}</span>
        </div>
      )}
    </div>
  );

  const surfaceColumn = (
    <motion.div
      className="project-surface-wrap"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, delay: 0.1, ease: EASE_OUT }}
    >
      {surface}
    </motion.div>
  );

  return (
    <motion.article
      className={`project-showcase-row ${reversed ? 'reversed' : ''}`}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
    >
      {reversed ? (
        <>
          {surfaceColumn}
          {narrativeColumn}
        </>
      ) : (
        <>
          {narrativeColumn}
          {surfaceColumn}
        </>
      )}
    </motion.article>
  );
};
