'use client';
import { useEffect, useRef, useState } from 'react';

// ── Palette: Apple light × Palantir monochromatic ──────────────────────────
const C = {
  bg:        '#FFFFFF',
  bg2:       '#F5F5F7',
  bg3:       '#E8E8ED',
  line:      'rgba(0,0,0,0.07)',
  lineStrg:  'rgba(0,0,0,0.14)',
  text:      '#1D1D1F',
  text2:     '#3A3A3C',
  text3:     '#6E6E73',
  text4:     '#AEAEB2',
  navy:      '#0A2540',
  navySoft:  'rgba(10,37,64,0.06)',
  navyMid:   'rgba(10,37,64,0.12)',
  blue:      '#0071E3',
};

// ── Model accent colors ─────────────────────────────────────────────────────
const M = {
  g35f:  { id: 'g35f',  name: 'Gemini 3.5 Flash', short: 'G3.5F', color: '#1A73E8', soft: 'rgba(26,115,232,0.09)',  border: 'rgba(26,115,232,0.25)'  },
  g3f:   { id: 'g3f',   name: 'Gemini 3 Flash',   short: 'G3F',   color: '#80868B', soft: 'rgba(128,134,139,0.09)', border: 'rgba(128,134,139,0.22)' },
  g31p:  { id: 'g31p',  name: 'Gemini 3.1 Pro',   short: 'G3.1P', color: '#7C3AED', soft: 'rgba(124,58,237,0.09)', border: 'rgba(124,58,237,0.22)'  },
  cs46:  { id: 'cs46',  name: 'Claude Sonnet 4.6', short: 'CS4.6', color: '#D97706', soft: 'rgba(217,119,6,0.09)',  border: 'rgba(217,119,6,0.22)'   },
  co47:  { id: 'co47',  name: 'Claude Opus 4.7',   short: 'CO4.7', color: '#B45309', soft: 'rgba(180,83,9,0.09)',   border: 'rgba(180,83,9,0.22)'    },
  gpt55: { id: 'gpt55', name: 'GPT-5.5',           short: 'GPT-5', color: '#10A37F', soft: 'rgba(16,163,127,0.09)', border: 'rgba(16,163,127,0.22)'  },
};

const MODELS = [M.g35f, M.g3f, M.g31p, M.cs46, M.co47, M.gpt55] as const;

// ── Benchmark data ──────────────────────────────────────────────────────────
const CATEGORIES = [
  {
    id: 'coding', label: 'Coding', benchmarks: [
      { id: 'tb21',  name: 'Terminal-bench 2.1',    sub: 'Agentic terminal coding',          note: 'Terminus-2 harness', unit: '%',
        scores: { g35f: 76.2, g3f: 58.0, g31p: 70.3, cs46: null, co47: 66.1, gpt55: 78.2 } },
      { id: 'swe',   name: 'SWE-Bench Pro (Public)', sub: 'Diverse agentic coding tasks',    note: 'Single attempt',     unit: '%',
        scores: { g35f: 53.9, g3f: 48.4, g31p: 54.2, cs46: 53.0, co47: 64.3, gpt55: 58.6 } },
    ],
  },
  {
    id: 'agentic', label: 'Agentic', benchmarks: [
      { id: 'mcp',   name: 'MCP Atlas',              sub: 'Multi-step workflows using MCP',  note: '',                   unit: '%',
        scores: { g35f: 83.6, g3f: 62.0, g31p: 78.2, cs46: 69.5, co47: 79.1, gpt55: 75.3 } },
      { id: 'tool',  name: 'Toolathlon',              sub: 'Real-world general tool use',    note: '',                   unit: '%',
        scores: { g35f: 56.5, g3f: 49.4, g31p: null, cs46: null,  co47: null,  gpt55: 55.6 } },
    ],
  },
  {
    id: 'ui', label: 'UI Control', benchmarks: [
      { id: 'osw',   name: 'OSWorld-Verified',        sub: 'Agentic computer use',           note: '',                   unit: '%',
        scores: { g35f: 78.4, g3f: 65.1, g31p: 76.2, cs46: 72.5, co47: 78.0, gpt55: 78.7 } },
    ],
  },
  {
    id: 'expert', label: 'Expert Tasks', benchmarks: [
      { id: 'fin',   name: 'Finance Agent v2',        sub: 'Financial analysis & decisions', note: '',                   unit: '%',
        scores: { g35f: 57.9, g3f: 42.6, g31p: 43.0, cs46: 51.0, co47: 51.5, gpt55: 51.8 } },
      { id: 'gdp',   name: 'GDPval-AA',               sub: 'Economically valuable knowledge', note: 'Elo score',         unit: 'elo',
        scores: { g35f: 1656, g3f: 1204, g31p: 1314, cs46: 1674, co47: 1753, gpt55: 1773 } },
    ],
  },
  {
    id: 'mm', label: 'Multimodal', benchmarks: [
      { id: 'charx', name: 'CharXiv Reasoning',       sub: 'Information synthesis from charts', note: 'No tools',        unit: '%',
        scores: { g35f: 84.2, g3f: 80.3, g31p: 83.3, cs46: 70.5, co47: 82.1, gpt55: 84.1 } },
      { id: 'mmmu',  name: 'MMMU-Pro',                sub: 'Multimodal understanding',       note: 'No tools',           unit: '%',
        scores: { g35f: 83.6, g3f: 81.2, g31p: 80.5, cs46: 74.5, co47: 75.2, gpt55: 81.2 } },
      { id: 'bp2',   name: 'Blueprint-Bench 2',       sub: 'Agentic spatial reasoning',      note: 'Normalized score',   unit: '%',
        scores: { g35f: 33.6, g3f:  0.0, g31p: 26.5, cs46:  6.7, co47: 24.5, gpt55: 36.2 } },
    ],
  },
  {
    id: 'long', label: 'Long Context', benchmarks: [
      { id: 'mrcr128', name: 'MRCR v2 (128k avg)',    sub: 'Long context performance',       note: '8-needle',           unit: '%',
        scores: { g35f: 77.3, g3f: 67.2, g31p: 84.9, cs46: 84.9, co47: 59.3, gpt55: 94.8 } },
      { id: 'mrcr1m',  name: 'MRCR v2 (1M)',          sub: 'Long context performance',       note: 'Pointwise',          unit: '%',
        scores: { g35f: 26.6, g3f: 22.1, g31p: 26.3, cs46: null,  co47: null,  gpt55: null } },
    ],
  },
  {
    id: 'reason', label: 'Reasoning', benchmarks: [
      { id: 'hle',   name: "Humanity's Last Exam",    sub: 'Academic reasoning (text + MM)', note: 'Full set',           unit: '%',
        scores: { g35f: 40.2, g3f: 33.7, g31p: 44.4, cs46: 33.2, co47: 46.9, gpt55: 41.4 } },
      { id: 'arc2',  name: 'ARC-AGI-2',               sub: 'Abstract reasoning puzzles',    note: '',                   unit: '%',
        scores: { g35f: 72.1, g3f: 33.6, g31p: 77.1, cs46: 58.3, co47: 75.8, gpt55: 85.0 } },
    ],
  },
];

const USE_CASES = [
  {
    task: 'Agentic Automation',
    sub: 'MCP workflows, multi-step tool chains',
    model: 'g35f',
    rationale: 'Leads MCP Atlas at 83.6% and Toolathlon at 56.5% — the only model consistently strong across both agentic benchmarks.',
    wins: ['MCP Atlas #1', 'Toolathlon #1'],
  },
  {
    task: 'Software Engineering',
    sub: 'Code reviews, PR generation, bug fixes',
    model: 'co47',
    rationale: 'SWE-Bench Pro leader at 64.3% — a 6-point gap over GPT-5.5. Highest academic reasoning (HLE 46.9%) also correlates with deep code understanding.',
    wins: ['SWE-Bench Pro #1', 'HLE #1'],
  },
  {
    task: 'Abstract Reasoning',
    sub: 'Puzzles, novel problem solving, AGI-class tasks',
    model: 'gpt55',
    rationale: 'ARC-AGI-2 leader at 85.0% — nearly 8 points ahead of Gemini 3.1 Pro. Consistent reasoning advantage extends across the full reasoning category.',
    wins: ['ARC-AGI-2 #1', 'Terminal-bench #1'],
  },
  {
    task: 'Multimodal Analysis',
    sub: 'Chart reading, image understanding, spatial reasoning',
    model: 'g35f',
    rationale: 'CharXiv 84.2% (#1) and MMMU-Pro 83.6% (#1). Gemini 3.5 Flash processes visual content with unmatched breadth at high efficiency.',
    wins: ['CharXiv #1', 'MMMU-Pro #1'],
  },
  {
    task: 'UI & Computer Use',
    sub: 'Browser automation, desktop agents',
    model: 'gpt55',
    rationale: 'OSWorld-Verified 78.7% edges Gemini 3.5 Flash (78.4%) and Claude Opus 4.7 (78.0%). Tight race — GPT-5.5 leads by a slim but consistent margin.',
    wins: ['OSWorld-Verified #1'],
  },
  {
    task: 'Financial Expert Tasks',
    sub: 'Financial analysis, decision-making agents',
    model: 'g35f',
    rationale: 'Finance Agent v2 at 57.9% — 6+ points ahead of all competitors. Highest economically-relevant performance at Gemini Flash cost efficiency.',
    wins: ['Finance Agent #1'],
  },
  {
    task: 'Long Context (128k)',
    sub: 'Document QA, RAG pipelines, needle-in-haystack',
    model: 'gpt55',
    rationale: 'MRCR v2 128k at 94.8% — a dominant 10-point margin over Gemini 3.1 Pro and Claude Sonnet 4.6. Best in class for long-document retrieval.',
    wins: ['MRCR 128k #1'],
  },
  {
    task: 'Long Context (1M+)',
    sub: 'Book-length documents, massive codebases',
    model: 'g35f',
    rationale: 'Only Gemini models support 1M context. Gemini 3.5 Flash leads at 26.6%. GPT-5.5, Claude Sonnet 4.6, and Claude Opus 4.7 do not support this range.',
    wins: ['MRCR 1M #1', '1M context: unique'],
  },
];

const MODEL_PROFILES = [
  {
    model: 'g35f',
    headline: 'Best overall value',
    tagline: 'Leads more benchmarks than any other model — 6 of 13 — across agentic, multimodal, finance, and 1M context.',
    strengths: ['MCP Atlas 83.6%', 'CharXiv 84.2%', 'MMMU-Pro 83.6%', 'Finance Agent 57.9%', 'Toolathlon 56.5%', '1M context (unique)'],
    when: 'Deploy first for agentic pipelines, visual document analysis, and cost-sensitive production workloads.',
  },
  {
    model: 'gpt55',
    headline: 'Best for reasoning & retrieval',
    tagline: 'Dominates ARC-AGI-2 (85%), long context 128k (94.8%), and delivers the strongest agentic coding (Terminal-bench 78.2%).',
    strengths: ['ARC-AGI-2 85.0%', 'MRCR 128k 94.8%', 'Terminal-bench 78.2%', 'OSWorld 78.7%', 'GDPval 1773 Elo'],
    when: 'Use for reasoning-heavy tasks, abstract problem solving, long document QA, and UI automation.',
  },
  {
    model: 'co47',
    headline: 'Best for software engineering',
    tagline: 'SWE-Bench Pro leader at 64.3% — a 6-point gap — and top academic reasoning (HLE 46.9%). Deep code understanding.',
    strengths: ['SWE-Bench Pro 64.3%', "HLE 46.9%", 'ARC-AGI-2 75.8%', 'GDPval 1753 Elo'],
    when: 'Choose for autonomous code agents, complex refactors, and tasks requiring expert-level nuanced reasoning.',
  },
  {
    model: 'g31p',
    headline: 'Strong balanced option',
    tagline: 'Tied with Claude Sonnet 4.6 for MRCR 128k (84.9%) and strong at ARC-AGI-2 (77.1%). Good cost-efficient mid-tier.',
    strengths: ['MRCR 128k 84.9%', 'ARC-AGI-2 77.1%', 'MCP Atlas 78.2%', '1M context support'],
    when: 'Consider as a fallback for long-context or agentic tasks where cost matters more than peak performance.',
  },
];

const FLOW = [
  { q: 'Is your task primarily agentic or multimodal?',   yes: 'Gemini 3.5 Flash', yesId: 'g35f',  no: 'Continue →' },
  { q: 'Do you need abstract reasoning or >100k context?', yes: 'GPT-5.5',           yesId: 'gpt55', no: 'Continue →' },
  { q: 'Is it a deep software engineering task?',          yes: 'Claude Opus 4.7',   yesId: 'co47',  no: 'Continue →' },
  { q: 'Need 1M+ context on a budget?',                   yes: 'Gemini 3.1 Pro',    yesId: 'g31p',  no: 'Gemini 3.5 Flash (default)' },
];

// ── Hero canvas — traveling sparks over neural graph ────────────────────────
function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);

    type Node = { x: number; y: number; vx: number; vy: number };
    type Spark = { edge: [number, number]; t: number; speed: number; trail: { x: number; y: number }[] };

    const NODE_COUNT = 52;
    const SPARK_COUNT = 28;
    let nodes: Node[] = [];
    let sparks: Spark[] = [];

    const init = () => {
      const W = canvas.width, H = canvas.height;
      nodes = Array.from({ length: NODE_COUNT }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.18, vy: (Math.random() - 0.5) * 0.18,
      }));
      sparks = Array.from({ length: SPARK_COUNT }, () => {
        const a = Math.floor(Math.random() * NODE_COUNT);
        let b = Math.floor(Math.random() * NODE_COUNT);
        while (b === a) b = Math.floor(Math.random() * NODE_COUNT);
        return { edge: [a, b] as [number, number], t: Math.random(), speed: 0.0018 + Math.random() * 0.0022, trail: [] };
      });
    };
    init();

    const EDGE_DIST = 160;
    const draw = () => {
      const W = canvas.width, H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#060D1A';
      ctx.fillRect(0, 0, W, H);

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < EDGE_DIST) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(100,160,255,${(1 - d / EDGE_DIST) * 0.18})`;
            ctx.lineWidth = 0.7;
            ctx.moveTo(nodes[i].x, nodes[i].y);
            ctx.lineTo(nodes[j].x, nodes[j].y);
            ctx.stroke();
          }
        }
      }

      nodes.forEach(n => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(120,170,255,0.45)';
        ctx.fill();
      });

      sparks.forEach(sp => {
        const na = nodes[sp.edge[0]], nb = nodes[sp.edge[1]];
        const sx = na.x + (nb.x - na.x) * sp.t;
        const sy = na.y + (nb.y - na.y) * sp.t;
        sp.trail.unshift({ x: sx, y: sy });
        if (sp.trail.length > 14) sp.trail.length = 14;
        sp.trail.forEach((pt, i) => {
          const a = ((14 - i) / 14) * 0.7;
          const r = (14 - i) / 14 * 2.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(100,200,255,${a})`;
          ctx.fill();
        });
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 3.5);
        g.addColorStop(0, 'rgba(140,225,255,0.95)');
        g.addColorStop(1, 'rgba(60,140,255,0)');
        ctx.beginPath(); ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();

        sp.t += sp.speed;
        if (sp.t >= 1) {
          sp.t = 0; sp.trail = [];
          const a = Math.floor(Math.random() * NODE_COUNT);
          let b = Math.floor(Math.random() * NODE_COUNT);
          while (b === a) b = Math.floor(Math.random() * NODE_COUNT);
          sp.edge = [a, b];
        }
      });

      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
}

// ── Shared primitives ───────────────────────────────────────────────────────
function useFadeIn(delay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    el.style.opacity = '0'; el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.7s ${delay}s ease, transform 0.7s ${delay}s ease`;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.style.opacity = '1'; el.style.transform = 'translateY(0)'; obs.disconnect(); }
    }, { threshold: 0.06 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return ref;
}

function Eyebrow({ children, color, style }: { children: React.ReactNode; color?: string; style?: React.CSSProperties }) {
  return <div style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10.5, fontWeight: 500, letterSpacing: '0.12em', textTransform: 'uppercase', color: color ?? C.text4, ...style }}>{children}</div>;
}

function Rule({ style }: { style?: React.CSSProperties }) {
  return <div style={{ height: 1, background: C.line, ...style }} />;
}

function SectionHead({ num, title, sub }: { num: string; title: React.ReactNode; sub?: string }) {
  const ref = useFadeIn(0);
  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 56 }}>
      <Eyebrow color={C.text4}>{num}</Eyebrow>
      <h2 style={{ margin: 0, fontFamily: 'var(--font-newsreader)', fontWeight: 300, fontSize: 'clamp(32px,4.5vw,48px)', letterSpacing: '-0.025em', color: C.text, lineHeight: 1.1 }}>{title}</h2>
      {sub && <p style={{ margin: 0, fontSize: 15.5, color: C.text3, lineHeight: 1.65, maxWidth: 540 }}>{sub}</p>}
    </div>
  );
}

// ── Benchmark table ─────────────────────────────────────────────────────────
function getWinner(scores: Record<string, number | null>): string {
  let best = -Infinity, winner = '';
  for (const [k, v] of Object.entries(scores)) if (v !== null && v > best) { best = v; winner = k; }
  return winner;
}

function ScoreCell({ value, isWinner, unit, color }: { value: number | null; isWinner: boolean; unit: string; color: string }) {
  if (value === null) return <td style={{ padding: '12px 14px', fontFamily: 'var(--font-jetbrains-mono)', fontSize: 11, color: C.text4, textAlign: 'right' }}>—</td>;
  const display = unit === 'elo' ? value.toLocaleString() : `${value}%`;
  return (
    <td style={{ padding: '12px 14px', textAlign: 'right' }}>
      <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 12, fontWeight: isWinner ? 600 : 400, color: isWinner ? color : C.text3, background: isWinner ? `${color}14` : 'transparent', border: isWinner ? `1px solid ${color}40` : '1px solid transparent', borderRadius: 4, padding: '2px 7px', display: 'inline-block' }}>{display}</span>
    </td>
  );
}

function BenchmarkTable() {
  const ref = useFadeIn(0.05);
  return (
    <div ref={ref} style={{ overflowX: 'auto', borderRadius: 14, border: `1px solid ${C.line}`, background: C.bg }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 780 }}>
        <thead>
          <tr style={{ background: C.bg2 }}>
            <th style={{ padding: '13px 16px', fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.text4, textAlign: 'left', fontWeight: 500, borderBottom: `1px solid ${C.line}`, whiteSpace: 'nowrap' }}>Category</th>
            <th style={{ padding: '13px 16px', fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.text4, textAlign: 'left', fontWeight: 500, borderBottom: `1px solid ${C.line}` }}>Benchmark</th>
            {MODELS.map(m => (
              <th key={m.id} style={{ padding: '13px 14px', fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, letterSpacing: '0.06em', color: m.color, textAlign: 'right', fontWeight: 500, borderBottom: `1px solid ${C.line}`, whiteSpace: 'nowrap' }}>{m.short}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((cat, ci) => cat.benchmarks.map((b, bi) => {
            const winner = getWinner(b.scores);
            return (
              <tr key={b.id} style={{ borderTop: bi === 0 && ci > 0 ? `2px solid ${C.line}` : `1px solid ${C.line}` }}>
                <td style={{ padding: '12px 16px', verticalAlign: 'top' }}>
                  {bi === 0 && <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, fontWeight: 500, letterSpacing: '0.1em', textTransform: 'uppercase', color: C.navy, background: C.navySoft, border: `1px solid ${C.navyMid}`, borderRadius: 4, padding: '3px 8px', whiteSpace: 'nowrap' }}>{cat.label}</span>}
                </td>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ fontSize: 13.5, fontWeight: 500, color: C.text, lineHeight: 1.2 }}>{b.name}</div>
                  <div style={{ fontSize: 11.5, color: C.text4, marginTop: 3 }}>{b.sub}</div>
                  {b.note && <div style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, color: C.text4, marginTop: 2 }}>{b.note}</div>}
                </td>
                {MODELS.map(m => <ScoreCell key={m.id} value={b.scores[m.id as keyof typeof b.scores]} isWinner={winner === m.id} unit={b.unit} color={m.color} />)}
              </tr>
            );
          }))}
        </tbody>
      </table>
    </div>
  );
}

// ── Strategy card ───────────────────────────────────────────────────────────
function StrategyCard({ uc, delay }: { uc: typeof USE_CASES[number]; delay: number }) {
  const ref = useFadeIn(delay);
  const model = M[uc.model as keyof typeof M];
  return (
    <div ref={ref}
      style={{ padding: '28px', borderRadius: 14, background: C.bg, border: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 18, transition: 'box-shadow 0.18s, transform 0.18s' }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-3px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(0,0,0,0.08)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = ''; }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <Eyebrow color={C.text4}>Use case</Eyebrow>
        <div style={{ fontSize: 17, fontWeight: 500, color: C.text, fontFamily: 'var(--font-inter-tight)', marginTop: 4 }}>{uc.task}</div>
        <div style={{ fontSize: 12.5, color: C.text4 }}>{uc.sub}</div>
      </div>
      <Rule />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Eyebrow color={C.text4}>Recommended</Eyebrow>
          <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, fontWeight: 600, color: model.color, background: model.soft, border: `1px solid ${model.border}`, borderRadius: 5, padding: '3px 9px', letterSpacing: '0.04em' }}>{model.name}</span>
        </div>
        <p style={{ margin: 0, fontSize: 13.5, color: C.text3, lineHeight: 1.65 }}>{uc.rationale}</p>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {uc.wins.map(w => <span key={w} style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, color: model.color, background: model.soft, border: `1px solid ${model.border}`, borderRadius: 4, padding: '3px 8px' }}>{w}</span>)}
      </div>
    </div>
  );
}

// ── Model profile card ──────────────────────────────────────────────────────
function ModelCard({ profile, delay }: { profile: typeof MODEL_PROFILES[number]; delay: number }) {
  const ref = useFadeIn(delay);
  const model = M[profile.model as keyof typeof M];
  return (
    <div ref={ref} style={{ padding: '32px', borderRadius: 14, background: C.bg, border: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, fontWeight: 600, color: model.color, background: model.soft, border: `1px solid ${model.border}`, borderRadius: 5, padding: '4px 10px', alignSelf: 'flex-start', letterSpacing: '0.04em' }}>{model.name}</span>
        <div style={{ fontFamily: 'var(--font-newsreader)', fontWeight: 300, fontSize: 22, color: C.text, lineHeight: 1.2, letterSpacing: '-0.02em', fontStyle: 'italic' }}>{profile.headline}</div>
        <div style={{ fontSize: 13.5, color: C.text3, lineHeight: 1.6 }}>{profile.tagline}</div>
      </div>
      <Rule />
      <div>
        <Eyebrow color={C.text4} style={{ marginBottom: 8 }}>Key benchmarks</Eyebrow>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
          {profile.strengths.map(s => <span key={s} style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, color: model.color, background: model.soft, border: `1px solid ${model.border}`, borderRadius: 4, padding: '3px 9px' }}>{s}</span>)}
        </div>
      </div>
      <div style={{ background: C.bg2, borderRadius: 10, padding: '14px 16px', fontSize: 13, color: C.text3, lineHeight: 1.6, fontStyle: 'italic', borderLeft: `3px solid ${model.color}` }}>
        {profile.when}
      </div>
    </div>
  );
}

// ── Stat chip ───────────────────────────────────────────────────────────────
function StatChip({ value, label, color, delay }: { value: string; label: string; color: string; delay: number }) {
  const ref = useFadeIn(delay);
  return (
    <div ref={ref} style={{ padding: '28px 24px', borderRadius: 14, background: C.bg, border: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 6 }}>
      <div style={{ fontFamily: 'var(--font-newsreader)', fontWeight: 300, fontSize: 'clamp(30px,3.5vw,42px)', letterSpacing: '-0.03em', color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 13, color: C.text3, lineHeight: 1.5 }}>{label}</div>
    </div>
  );
}

// ── Decision flow step ──────────────────────────────────────────────────────
function FlowStep({ step, i, delay }: { step: typeof FLOW[number]; i: number; delay: number }) {
  const ref = useFadeIn(delay);
  const model = M[step.yesId as keyof typeof M];
  return (
    <div ref={ref} style={{ display: 'grid', gridTemplateColumns: '28px 1fr', gap: 18, alignItems: 'start' }}>
      <div style={{ width: 28, height: 28, borderRadius: '50%', background: C.navy, color: '#fff', fontFamily: 'var(--font-jetbrains-mono)', fontSize: 11, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>{i + 1}</div>
      <div style={{ padding: '16px 20px', borderRadius: 12, background: C.bg, border: `1px solid ${C.line}`, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <div style={{ fontSize: 15, fontWeight: 500, color: C.text, fontFamily: 'var(--font-inter-tight)' }}>{step.q}</div>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, letterSpacing: '0.08em', color: '#16A34A', textTransform: 'uppercase' }}>Yes →</span>
            <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, fontWeight: 600, color: model.color, background: model.soft, border: `1px solid ${model.border}`, borderRadius: 5, padding: '3px 9px' }}>{step.yes}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, letterSpacing: '0.08em', color: C.text4, textTransform: 'uppercase' }}>No →</span>
            <span style={{ fontSize: 13, color: C.text3 }}>{step.no}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────────────
export default function Page() {
  const [filter, setFilter] = useState<string | null>(null);
  const filtered = filter ? USE_CASES.filter(u => u.model === filter) : USE_CASES;
  const filterModels = Object.values(M).filter(m => USE_CASES.some(u => u.model === m.id));

  return (
    <div style={{ background: C.bg, minHeight: '100vh' }}>

      {/* ── Hero ── */}
      <section style={{ position: 'relative', height: 'clamp(480px,55vh,620px)', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <HeroCanvas />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 160, background: 'linear-gradient(to bottom, transparent, #060D1A 90%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -1, left: 0, right: 0, height: 50, background: C.bg, transform: 'skewY(-1.4deg)', transformOrigin: 'bottom left' }} />
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', padding: '0 24px', maxWidth: 800 }}>
          <div style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10.5, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(100,200,255,0.7)', marginBottom: 20 }}>May 2026 · 6 models · 13 benchmarks</div>
          <h1 style={{ margin: '0 0 20px', fontFamily: 'var(--font-newsreader)', fontWeight: 300, fontStyle: 'italic', fontSize: 'clamp(44px,7vw,82px)', letterSpacing: '-0.03em', color: '#F0F6FF', lineHeight: 1.04 }}>AI Model Strategy</h1>
          <p style={{ fontSize: 'clamp(15px,2vw,18px)', color: 'rgba(170,205,255,0.7)', lineHeight: 1.65, maxWidth: 560, margin: '0 auto' }}>
            Benchmark-driven selection framework across coding, agentic, multimodal, long context, and reasoning tasks
          </p>
        </div>
      </section>

      <div style={{ maxWidth: 1160, margin: '0 auto', padding: '0 clamp(20px,5vw,64px)' }}>

        {/* ── 01 Summary ── */}
        <section style={{ padding: '72px 0 80px' }}>
          <SectionHead num="01 — Summary" title={<>Six models.<br/>Thirteen benchmarks.<br/>One framework.</>}
            sub="A benchmark-grounded strategy for selecting the right model for each production AI use case — from agentic automation to long-context document processing." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(185px,1fr))', gap: 14 }}>
            <StatChip value="6" label="benchmark categories analyzed" color={C.navy} delay={0} />
            <StatChip value="83.6%" label="Gemini 3.5 Flash on MCP Atlas — agentic leader" color={M.g35f.color} delay={0.06} />
            <StatChip value="94.8%" label="GPT-5.5 on MRCR 128k — long context leader" color={M.gpt55.color} delay={0.12} />
            <StatChip value="85.0%" label="GPT-5.5 on ARC-AGI-2 — reasoning leader" color={M.gpt55.color} delay={0.18} />
            <StatChip value="64.3%" label="Claude Opus 4.7 on SWE-Bench Pro — coding leader" color={M.co47.color} delay={0.24} />
            <StatChip value="1M+" label="tokens — only Gemini models support 1M context" color={M.g35f.color} delay={0.3} />
          </div>
        </section>

        <Rule style={{ marginBottom: 80 }} />

        {/* ── 02 Benchmarks ── */}
        <section style={{ paddingBottom: 80 }}>
          <SectionHead num="02 — Benchmarks" title="Full performance data"
            sub="All 13 benchmarks across 6 frontier models. Highlighted cells indicate the benchmark leader per row." />
          <BenchmarkTable />
          <div style={{ marginTop: 18, display: 'flex', gap: 20, flexWrap: 'wrap' }}>
            {MODELS.map(m => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: m.color }} />
                <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, color: C.text3 }}>{m.name}</span>
              </div>
            ))}
          </div>
        </section>

        <Rule style={{ marginBottom: 80 }} />

        {/* ── 03 Strategy ── */}
        <section style={{ paddingBottom: 80 }}>
          <SectionHead num="03 — Selection Strategy" title="Match task to model"
            sub="Derived directly from benchmark leadership. Each use-case maps to the model with statistically meaningful advantage for that class of work." />
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 32 }}>
            <button onClick={() => setFilter(null)} style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, letterSpacing: '0.06em', padding: '6px 14px', borderRadius: 20, border: `1px solid ${filter === null ? C.navy : C.lineStrg}`, background: filter === null ? C.navy : C.bg, color: filter === null ? '#fff' : C.text3, transition: 'all 0.12s' }}>All</button>
            {filterModels.map(m => (
              <button key={m.id} onClick={() => setFilter(filter === m.id ? null : m.id)}
                style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 10, letterSpacing: '0.06em', padding: '6px 14px', borderRadius: 20, border: `1px solid ${filter === m.id ? m.color : C.lineStrg}`, background: filter === m.id ? m.soft : C.bg, color: filter === m.id ? m.color : C.text3, transition: 'all 0.12s' }}>
                {m.short}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
            {filtered.map((uc, i) => <StrategyCard key={uc.task} uc={uc} delay={i * 0.04} />)}
          </div>
        </section>

        <Rule style={{ marginBottom: 80 }} />

        {/* ── 04 Model Profiles ── */}
        <section style={{ paddingBottom: 80 }}>
          <SectionHead num="04 — Model Profiles" title="Leading model deep-dives"
            sub="Profile of the four models with distinct benchmark leadership areas. Gemini 3 Flash is omitted — it leads no benchmark category." />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(300px,1fr))', gap: 14 }}>
            {MODEL_PROFILES.map((p, i) => <ModelCard key={p.model} profile={p} delay={i * 0.06} />)}
          </div>
        </section>

        <Rule style={{ marginBottom: 80 }} />

        {/* ── 05 Decision Framework ── */}
        <section style={{ paddingBottom: 100 }}>
          <SectionHead num="05 — Decision Framework" title="Four-question selection guide"
            sub="A sequential decision tree for real-world model selection. Answer each question in order — stop at the first Yes." />
          <div style={{ maxWidth: 700, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {FLOW.map((step, i) => <FlowStep key={i} step={step} i={i} delay={i * 0.08} />)}
          </div>
          <div style={{ marginTop: 52, padding: '24px 28px', borderRadius: 12, background: C.bg2, border: `1px solid ${C.line}`, maxWidth: 700 }}>
            <Eyebrow color={C.text4} style={{ marginBottom: 10 }}>Strategic caveat</Eyebrow>
            <p style={{ margin: 0, fontSize: 14, color: C.text3, lineHeight: 1.7 }}>
              Benchmark performance is a necessary but not sufficient condition for model selection. Cost per token, latency, rate limits, context window pricing, safety constraints, and vendor reliability must all be weighed in production deployments. Run your own eval suite against representative production inputs before committing to a model for a given use case.
            </p>
          </div>
        </section>

      </div>

      {/* Footer */}
      <div style={{ borderTop: `1px solid ${C.line}`, padding: '28px clamp(20px,5vw,64px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ fontFamily: 'var(--font-newsreader)', fontWeight: 300, fontSize: 15, color: C.text }}>AI Model Strategy</span>
          <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, color: C.text4, letterSpacing: '0.08em' }}>May 2026 · Gemini 3.5 Flash · GPT-5.5 · Claude Sonnet 4.6 · Claude Opus 4.7</span>
        </div>
        <span style={{ fontFamily: 'var(--font-jetbrains-mono)', fontSize: 9.5, color: C.text4, letterSpacing: '0.08em' }}>JOHN3913</span>
      </div>
    </div>
  );
}
