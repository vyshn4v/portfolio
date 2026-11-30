import React from 'react';
import { motion } from 'framer-motion';
import { projects, type Project } from '../../data/projects';
import { ArchitectureSurface } from './ArchitectureSurface';
import { DomainScannerSurface } from './DomainScannerSurface';
import { ProjectShowcaseRow } from './ProjectShowcaseRow';
import './Projects.css';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

/**
 * Selects the visual surface component for a given portfolio project.
 */
function renderProjectSurface(project: Project): React.ReactNode {
  if (project.slug === 'domain-scanner') {
    return <DomainScannerSurface />;
  }

  return <ArchitectureSurface data={project.architecture} />;
}

export const Projects: React.FC = () => {
  const projectList = Array.isArray(projects) ? projects : [];

  return (
    <section className="projects-section" id="projects" aria-label="Selected Engineering Work">
      <div className="container">
        <div className="projects-header-block">
          <div className="eyebrow">FEATURED PRODUCTION &amp; ARCHITECTURE SYSTEMS</div>
          <div className="projects-heading-wrap">
            <motion.h2
              className="projects-section-heading"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.7, ease: EASE_OUT }}
            >
              SELECTED WORK.
            </motion.h2>
          </div>
        </div>

        {projectList.length > 0 ? (
          <div className="projects-list">
            {projectList.map((project, index) => (
              <ProjectShowcaseRow
                key={project.slug}
                project={project}
                reversed={index % 2 === 1}
                surface={renderProjectSurface(project)}
              />
            ))}
          </div>
        ) : (
          <p className="projects-empty-state" role="status">
            Featured engineering projects are currently unavailable.
          </p>
        )}
      </div>
    </section>
  );
};
