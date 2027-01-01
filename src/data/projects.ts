export type ArchitectureIconType =
  | 'cpu'
  | 'search'
  | 'network'
  | 'database'
  | 'sparkles'
  | 'radio'
  | 'arrow-right'
  | 'bot'
  | 'layers'
  | 'shield'
  | 'lock'
  | 'file-text'
  | 'refresh-cw'
  | 'server';

export type ArchitectureTone = 'default' | 'teal' | 'orange';

export interface ArchitectureNode {
  label: string;
  highlight?: boolean;
  icon?: ArchitectureIconType;
  iconColor?: string;
}

export interface ArchitectureLayer {
  step: string;
  name: string;
  badge: string;
  tone?: ArchitectureTone;
  nodes: ArchitectureNode[];
}

export interface ArchitectureTelemetry {
  stateLabel: string;
  metricsLabel: string;
}

export interface ArchitectureBlueprint {
  title: string;
  badge: string;
  headerTone?: ArchitectureTone;
  icon?: ArchitectureIconType;
  layers: ArchitectureLayer[];
  telemetry: ArchitectureTelemetry;
}

export interface Project {
  slug: string;
  name: string;
  period?: string;
  status: 'live' | 'completed' | 'in-development';
  badgeText?: string;
  liveActionLabel?: string;
  devNote?: string;
  stack: string[];
  bullets: string[];
  visualTreatment: string;
  url?: string;
  githubUrl?: string;
  architecture?: ArchitectureBlueprint;
}

export const projects: Project[] = [
  {
    slug: 'yoho-ai-agent',
    name: 'Yoho AI-Agent',
    period: 'Mar 2026 – Present',
    status: 'live',
    badgeText: 'MULTI-AGENT RAG & CONSULTATION PIPELINE',
    liveActionLabel: 'VISIT LIVE DEMO',
    stack: [
      'TypeScript',
      'LangGraph.js',
      'OpenRouter',
      'Pinecone',
      'BullMQ',
      'Redis',
      'Server-Sent Events',
    ],
    bullets: [
      'Architected a multi-agent backend using TypeScript, LangGraph.js, and Pinecone, designing a 3-agent state-machine workflow for intent classification, semantic vector search, and relevance validation to deliver accurate, context-aware RAG responses.',
      'Engineered an asynchronous consultation booking pipeline using BullMQ and Redis, decoupling OTP email dispatch through background queues while supporting real-time LLM response streaming via Server-Sent Events (SSE).',
    ],
    visualTreatment:
      'Interactive multi-agent state-machine pipeline: Intent Classifier, Vector Search, Relevance Validation, and BullMQ booking queue telemetry.',
    url: 'https://portfolio.vyshnavpc.com',
    githubUrl: 'https://github.com/vyshn4v/YohoAiAgent',
    architecture: {
      title: 'YOHO // MULTI-AGENT STATE MACHINE & RAG PIPELINE',
      badge: 'LANGGRAPH.JS + SSE',
      headerTone: 'teal',
      icon: 'bot',
      layers: [
        {
          step: '01',
          name: '01. INTENT CLASSIFICATION AGENT',
          badge: 'SUPERVISOR ROUTER',
          nodes: [
            { label: 'OpenRouter API', icon: 'cpu', iconColor: 'var(--color-orange-warm)' },
            { label: 'Intent Classification Prompt' },
            { label: 'Consultation vs Q&A Branch' },
            { label: 'Conditional Edge', icon: 'arrow-right', iconColor: 'var(--color-teal-light)' },
          ],
        },
        {
          step: '02',
          name: '02. SEMANTIC VECTOR RETRIEVAL AGENT',
          badge: 'PINECONE VECTOR STORE',
          tone: 'teal',
          nodes: [
            { label: '1536-dim Embeddings', highlight: true, icon: 'search' },
            { label: 'Cosine Similarity Top-K', highlight: true, icon: 'network' },
            { label: 'Profile & Project Knowledge Base', highlight: true, icon: 'database' },
          ],
        },
        {
          step: '03',
          name: '03. RELEVANCE VALIDATION & SYNTHESIS',
          badge: 'STATE MACHINE GUARD',
          tone: 'orange',
          nodes: [
            { label: 'Context Precision Gate', highlight: true, icon: 'sparkles' },
            { label: 'SSE Real-Time Token Streaming', highlight: true, icon: 'radio' },
            { label: 'Hallucination Defense', highlight: true },
          ],
        },
        {
          step: '04',
          name: '04. ASYNC BOOKING PIPELINE (BULLMQ + REDIS)',
          badge: 'DECOUPLED QUEUE',
          nodes: [
            { label: 'BullMQ Background Job' },
            { label: 'OTP Email Dispatch via Redis' },
            { label: 'Non-Blocking State Handshake' },
          ],
        },
      ],
      telemetry: {
        stateLabel: 'STATE MACHINE: 3 AGENTS CONNECTED',
        metricsLabel: 'STREAMING: SSE · LATENCY < 280ms',
      },
    },
  },
  {
    slug: 'domain-scanner',
    name: 'Domain Scanner',
    status: 'live',
    badgeText: 'LIVE PRODUCTION SAAS',
    liveActionLabel: 'VISIT LIVE SAAS',
    stack: [
      'Node.js',
      'Express.js',
      'React',
      'TypeScript',
      'PostgreSQL',
      'Redis',
      'RabbitMQ',
      'Docker',
      'Razorpay',
      'Oracle Cloud',
    ],
    bullets: [
      'Ownership: Independently built and deployed a SaaS platform for domain security assessment, covering SSO, RBAC, subscription plans, usage quotas, and Razorpay billing.',
      'Scalability: Built non-blocking security scan pipelines using RabbitMQ, Redis, and PostgreSQL, with retry handling and production deployment using Docker, GitHub Actions, PM2, and Nginx.',
    ],
    visualTreatment:
      'Mini product surface: risk score, scan status, domain input, checks and infra badges.',
    url: 'https://domainscanner.vyshnavpc.com',
    githubUrl: 'https://github.com/vyshn4v/domainScannerModule',
  },
  /*
  // Temporarily commented out for now
  {
    slug: 'pageturner',
    name: 'PageTurner',
    status: 'completed',
    badgeText: 'PRIVATE DOCUMENT ASSISTANT (RAG) // NX MONOREPO',
    stack: [
      'NestJS',
      'React',
      'TypeScript',
      'Nx',
      'Supabase',
      'pgvector',
      'Redis',
      'BullMQ',
      'Google Gemini',
      'Terraform',
    ],
    bullets: [
      'Architected a full-stack Nx monorepo using NestJS, React, and Supabase, enforcing strict tenant isolation via user-scoped SQL RPCs (match_document_chunks) and HNSW cosine similarity indexing on 768-dim pgvector embeddings.',
      'Offloaded PDF, DOCX, and TXT ingestion to a serverless Deno Supabase Edge Function using 60s presigned direct-upload URLs (<5 MB), single-process user concurrency locks, unpdf/mammoth extraction, and batched Gemini embeddings.',
      'Engineered a self-corrective Evaluator-Optimizer RAG loop (up to 3 iterations) that retrieves context, streams grounded answers over Server-Sent Events (SSE), scores accuracy (1–5), and refines queries automatically when groundedness falls below 4.',
      'Implemented Google OAuth 2.0 and JWT authentication, Redis 5-minute OTP verification, BullMQ async email queues, Redis rate limiting, sanitized Markdown rendering (DOMPurify), and Terraform IaC for private Storage buckets.',
    ],
    visualTreatment:
      'System architecture diagram: Nx client/API gate, serverless Deno ingestion, Evaluator-Optimizer RAG loop, and tenant-isolated pgvector persistence.',
    githubUrl: 'https://github.com/vyshn4v/PageTurner',
    architecture: {
      title: 'PAGETURNER // PRIVATE DOCUMENT ASSISTANT (RAG)',
      badge: 'NX + PGVECTOR + SSE',
      headerTone: 'teal',
      icon: 'layers',
      layers: [
        {
          step: '01',
          name: '01. CLIENT SPA & SECURITY GATE',
          badge: 'NX REACT + NESTJS',
          nodes: [
            { label: 'Google OAuth 2.0 + JWT', icon: 'shield', iconColor: 'var(--color-orange-warm)' },
            { label: 'Redis 5m OTP & Rate Limit', icon: 'lock', iconColor: 'var(--color-teal-light)' },
            { label: 'BullMQ Email Queue' },
            { label: 'DOMPurify Markdown Chat' },
          ],
        },
        {
          step: '02',
          name: '02. PRESIGNED UPLOAD & EDGE INGESTION',
          badge: 'SUPABASE DENO FUNCTION',
          tone: 'teal',
          nodes: [
            { label: '60s Signed Storage URL (<5MB)', highlight: true, icon: 'file-text' },
            { label: '1-Doc User Concurrency Lock', highlight: true },
            { label: 'unpdf / mammoth Chunking', highlight: true },
            { label: '768-dim Gemini Embeddings', highlight: true, icon: 'sparkles' },
          ],
        },
        {
          step: '03',
          name: '03. EVALUATOR-OPTIMIZER RAG LOOP',
          badge: 'MAX 3 ITERATIONS',
          tone: 'orange',
          nodes: [
            { label: 'pgvector HNSW Top-K RPC', highlight: true, icon: 'database' },
            { label: 'SSE Token & Step Stream', highlight: true, icon: 'radio' },
            { label: 'Critic Fact-Check (1–5)', highlight: true, icon: 'sparkles' },
            { label: 'Auto Query Refiner (<4)', highlight: true, icon: 'refresh-cw' },
          ],
        },
        {
          step: '04',
          name: '04. DATA FABRIC & INFRASTRUCTURE',
          badge: 'TENANT ISOLATED',
          nodes: [
            { label: 'PostgreSQL + pgvector (user_id)', icon: 'database', iconColor: 'var(--color-green)' },
            { label: 'Terraform Storage IaC', icon: 'server', iconColor: 'var(--color-teal-light)' },
            { label: 'Docker Compose (Redis 7)' },
          ],
        },
      ],
      telemetry: {
        stateLabel: 'TENANT ISOLATION: ENFORCED (user_id)',
        metricsLabel: 'VECTOR: 768-DIM HNSW · LOOP: <= 3 STEPS',
      },
    },
  },
  */
];
