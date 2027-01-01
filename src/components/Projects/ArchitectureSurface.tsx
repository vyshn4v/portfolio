import React from 'react';
import {
  ArrowRight,
  Bot,
  Cpu,
  Database,
  FileText,
  Layers,
  Lock,
  Network,
  Radio,
  RefreshCw,
  Search,
  Server,
  Shield,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import type { ArchitectureBlueprint, ArchitectureIconType, ArchitectureNode } from '../../data/projects';

interface ArchitectureSurfaceProps {
  data?: ArchitectureBlueprint;
}

const ICON_COMPONENTS: Record<ArchitectureIconType, LucideIcon> = {
  cpu: Cpu,
  search: Search,
  network: Network,
  database: Database,
  sparkles: Sparkles,
  radio: Radio,
  'arrow-right': ArrowRight,
  bot: Bot,
  layers: Layers,
  shield: Shield,
  lock: Lock,
  'file-text': FileText,
  'refresh-cw': RefreshCw,
  server: Server,
};

/**
 * Renders a decorative Lucide icon for an architecture node or header.
 * Returns null if no matching icon is configured.
 */
function renderArchitectureIcon(
  iconType: ArchitectureIconType | undefined,
  size: number,
  iconColor?: string
): React.ReactNode {
  if (!iconType) return null;
  const IconComponent = ICON_COMPONENTS[iconType];
  if (!IconComponent) return null;

  return (
    <span
      className="arch-node-icon"
      style={iconColor ? ({ '--arch-icon-color': iconColor } as React.CSSProperties) : undefined}
      aria-hidden="true"
    >
      <IconComponent size={size} />
    </span>
  );
}

/**
 * Renders a single chip inside an architecture layer.
 */
const ArchitectureNodeChip: React.FC<{ node: ArchitectureNode; tone?: string }> = ({ node, tone }) => (
  <span
    className={`arch-node-chip ${node.highlight ? 'node-chip-highlight' : ''}`}
    data-tone={node.highlight && tone ? tone : undefined}
  >
    {renderArchitectureIcon(node.icon, node.icon === 'arrow-right' ? 10 : 11, node.iconColor)}
    <span>{node.label}</span>
  </span>
);

/**
 * Reusable technical blueprint diagram shared across AI and full-stack architecture projects.
 */
export const ArchitectureSurface: React.FC<ArchitectureSurfaceProps> = ({ data }) => {
  if (!data || !Array.isArray(data.layers) || data.layers.length === 0) {
    return (
      <div className="arch-diagram arch-diagram-empty" role="status">
        <p className="arch-diagram-fallback">Architecture blueprint details are currently unavailable.</p>
      </div>
    );
  }

  const headerIconColor = data.headerTone === 'teal' ? 'var(--color-teal-light)' : undefined;

  return (
    <figure className="arch-diagram">
      <div className="arch-blueprint-grid" aria-hidden="true" />

      <figcaption className="arch-diagram-header">
        <div className="arch-diagram-title">
          {renderArchitectureIcon(data.icon || 'cpu', 15, headerIconColor)}
          <span>{data.title}</span>
        </div>
        <span className="layer-badge arch-diagram-badge" data-tone={data.headerTone || 'default'}>
          {data.badge}
        </span>
      </figcaption>

      <div className="arch-layers">
        {data.layers.map((layer) => {
          const safeNodes = Array.isArray(layer.nodes) ? layer.nodes : [];
          return (
            <div key={layer.step} className="arch-layer-card" data-tone={layer.tone || 'default'}>
              <div className="arch-layer-header">
                <span className="layer-name">{layer.name}</span>
                <span className="layer-badge">{layer.badge}</span>
              </div>
              <div className="layer-nodes-grid">
                {safeNodes.map((node, index) => (
                  <ArchitectureNodeChip key={`${layer.step}-${index}`} node={node} tone={layer.tone} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {data.telemetry && (
        <div className="arch-diagram-footer">
          <span>{data.telemetry.stateLabel}</span>
          <span>{data.telemetry.metricsLabel}</span>
        </div>
      )}
    </figure>
  );
};
