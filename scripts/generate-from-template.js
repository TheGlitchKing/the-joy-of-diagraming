#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

const TEMPLATE_DIR = path.join(__dirname, '..', 'templates');

const DEFAULT_VIEWBOX = {
  'architecture':     [960, 600],
  'data-flow':        [960, 600],
  'flowchart':        [960, 640],
  'sequence':         [960, 700],
  'comparison':       [960, 620],
  'timeline':         [960, 520],
  'mind-map':         [960, 620],
  'agent':            [960, 700],
  'memory':           [960, 720],
  'use-case':         [960, 600],
  'class':            [960, 700],
  'state-machine':    [960, 620],
  'er-diagram':       [960, 680],
  'network-topology': [960, 620],
};

const FLOW_ALIASES = {
  main: 'control', api: 'control', control: 'control',
  write: 'write', read: 'read', data: 'data',
  async: 'async', feedback: 'feedback', neutral: 'neutral',
};

const MARKER_IDS = {
  control: 'arrowA', write: 'arrowB', read: 'arrowC',
  data: 'arrowE', async: 'arrowF', feedback: 'arrowG', neutral: 'arrowH',
};

const STYLE_PROFILES = {
  1: {
    name: 'Flat Icon',
    font_family: "'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    background: '#ffffff', shadow: true, title_align: 'center',
    title_fill: '#111827', title_size: 30, subtitle_fill: '#6b7280', subtitle_size: 14,
    node_fill: '#ffffff', node_stroke: '#d1d5db', node_radius: 10,
    node_shadow: 'url(#shadowSoft)', section_fill: 'none', section_stroke: '#dbe5f1',
    section_dash: '6 5', section_label_fill: '#2563eb', section_sub_fill: '#94a3b8',
    title_divider: false, section_upper: true, arrow_width: 2.4,
    arrow_colors: { control: '#7c3aed', write: '#10b981', read: '#2563eb', data: '#f97316', async: '#7c3aed', feedback: '#ef4444', neutral: '#6b7280' },
    arrow_label_bg: '#ffffff', arrow_label_opacity: 0.94, arrow_label_fill: '#6b7280',
    type_label_fill: '#9ca3af', type_label_size: 12,
    text_primary: '#111827', text_secondary: '#6b7280', text_muted: '#94a3b8', legend_fill: '#6b7280',
  },
  2: {
    name: 'Dark Terminal',
    font_family: "'SF Mono', 'Fira Code', Menlo, monospace",
    background: '#0f172a', shadow: false, title_align: 'center',
    title_fill: '#e2e8f0', title_size: 30, subtitle_fill: '#94a3b8', subtitle_size: 14,
    node_fill: '#111827', node_stroke: '#334155', node_radius: 10,
    node_shadow: '', section_fill: 'rgba(15,23,42,0.28)', section_stroke: '#334155',
    section_dash: '7 6', section_label_fill: '#38bdf8', section_sub_fill: '#64748b',
    title_divider: false, section_upper: true, arrow_width: 2.3,
    arrow_colors: { control: '#a855f7', write: '#22c55e', read: '#38bdf8', data: '#fb7185', async: '#f59e0b', feedback: '#f97316', neutral: '#94a3b8' },
    arrow_label_bg: '#0f172a', arrow_label_opacity: 0.92, arrow_label_fill: '#cbd5e1',
    type_label_fill: '#64748b', type_label_size: 12,
    text_primary: '#e2e8f0', text_secondary: '#94a3b8', text_muted: '#64748b', legend_fill: '#94a3b8',
  },
  3: {
    name: 'Blueprint',
    font_family: "'SF Mono', 'Fira Code', Menlo, monospace",
    background: '#082f49', shadow: false, title_align: 'center',
    title_fill: '#e0f2fe', title_size: 30, subtitle_fill: '#7dd3fc', subtitle_size: 14,
    node_fill: '#0b3b5e', node_stroke: '#67e8f9', node_radius: 8,
    node_shadow: '', section_fill: 'none', section_stroke: '#0ea5e9',
    section_dash: '6 4', section_label_fill: '#67e8f9', section_sub_fill: '#7dd3fc',
    title_divider: false, section_upper: true, arrow_width: 2.1,
    arrow_colors: { control: '#67e8f9', write: '#22d3ee', read: '#38bdf8', data: '#fde047', async: '#c084fc', feedback: '#fb7185', neutral: '#bae6fd' },
    arrow_label_bg: '#082f49', arrow_label_opacity: 0.9, arrow_label_fill: '#e0f2fe',
    type_label_fill: '#7dd3fc', type_label_size: 11,
    text_primary: '#e0f2fe', text_secondary: '#bae6fd', text_muted: '#7dd3fc', legend_fill: '#bae6fd',
  },
  4: {
    name: 'Notion Clean',
    font_family: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
    background: '#ffffff', shadow: false, title_align: 'left',
    title_fill: '#111827', title_size: 18, subtitle_fill: '#9ca3af', subtitle_size: 13,
    node_fill: '#f9fafb', node_stroke: '#e5e7eb', node_radius: 4,
    node_shadow: '', section_fill: 'none', section_stroke: '#e5e7eb',
    section_dash: '', section_label_fill: '#9ca3af', section_sub_fill: '#d1d5db',
    title_divider: true, section_upper: true, arrow_width: 1.8,
    arrow_colors: { control: '#3b82f6', write: '#3b82f6', read: '#3b82f6', data: '#3b82f6', async: '#9ca3af', feedback: '#9ca3af', neutral: '#d1d5db' },
    arrow_label_bg: '#ffffff', arrow_label_opacity: 0.96, arrow_label_fill: '#6b7280',
    type_label_fill: '#9ca3af', type_label_size: 11,
    text_primary: '#111827', text_secondary: '#374151', text_muted: '#9ca3af', legend_fill: '#6b7280',
  },
  5: {
    name: 'Glassmorphism',
    font_family: "'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    background: '#0f172a', shadow: true, title_align: 'center',
    title_fill: '#f8fafc', title_size: 30, subtitle_fill: '#cbd5e1', subtitle_size: 14,
    node_fill: 'rgba(255,255,255,0.12)', node_stroke: 'rgba(255,255,255,0.28)', node_radius: 18,
    node_shadow: 'url(#shadowGlass)', section_fill: 'rgba(255,255,255,0.05)', section_stroke: 'rgba(255,255,255,0.18)',
    section_dash: '7 6', section_label_fill: '#e2e8f0', section_sub_fill: '#94a3b8',
    title_divider: false, section_upper: true, arrow_width: 2.2,
    arrow_colors: { control: '#c084fc', write: '#34d399', read: '#60a5fa', data: '#fb923c', async: '#f472b6', feedback: '#f59e0b', neutral: '#cbd5e1' },
    arrow_label_bg: 'rgba(15,23,42,0.7)', arrow_label_opacity: 1, arrow_label_fill: '#e2e8f0',
    type_label_fill: '#cbd5e1', type_label_size: 12,
    text_primary: '#f8fafc', text_secondary: '#cbd5e1', text_muted: '#94a3b8', legend_fill: '#cbd5e1',
  },
  6: {
    name: 'Claude Official',
    font_family: "'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    background: '#f8f6f3', shadow: false, title_align: 'left',
    title_fill: '#141413', title_size: 24, subtitle_fill: '#8f8a80', subtitle_size: 13,
    node_fill: '#fffcf7', node_stroke: '#d9d0c3', node_radius: 10,
    node_shadow: '', section_fill: 'none', section_stroke: '#ded8cf',
    section_dash: '5 4', section_label_fill: '#8b7355', section_sub_fill: '#b4aba0',
    title_divider: true, section_upper: true, arrow_width: 2.0,
    arrow_colors: { control: '#d97757', write: '#7b8b5c', read: '#8c6f5a', data: '#b45309', async: '#9a6fb0', feedback: '#d97757', neutral: '#8f8a80' },
    arrow_label_bg: '#f8f6f3', arrow_label_opacity: 0.96, arrow_label_fill: '#6b6257',
    type_label_fill: '#a29a8f', type_label_size: 11,
    text_primary: '#141413', text_secondary: '#6b6257', text_muted: '#a29a8f', legend_fill: '#6b6257',
  },
  7: {
    name: 'OpenAI',
    font_family: "'Helvetica Neue', Helvetica, Arial, 'PingFang SC', 'Microsoft YaHei', sans-serif",
    background: '#ffffff', shadow: false, title_align: 'left',
    title_fill: '#0f172a', title_size: 24, subtitle_fill: '#64748b', subtitle_size: 13,
    node_fill: '#ffffff', node_stroke: '#dce5e3', node_radius: 14,
    node_shadow: '', section_fill: 'none', section_stroke: '#e2e8f0',
    section_dash: '5 4', section_label_fill: '#10a37f', section_sub_fill: '#94a3b8',
    title_divider: true, section_upper: true, arrow_width: 2.0,
    arrow_colors: { control: '#10a37f', write: '#0f766e', read: '#0891b2', data: '#f59e0b', async: '#64748b', feedback: '#10a37f', neutral: '#94a3b8' },
    arrow_label_bg: '#ffffff', arrow_label_opacity: 0.96, arrow_label_fill: '#475569',
    type_label_fill: '#94a3b8', type_label_size: 11,
    text_primary: '#0f172a', text_secondary: '#475569', text_muted: '#94a3b8', legend_fill: '#475569',
  },
};

// ─── Helpers ────────────────────────────────────────────────────────────────

function escapeXml(str) {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toFloat(value, def = 0.0) {
  const n = parseFloat(value);
  return isNaN(n) ? def : n;
}

function r2(n) { return Math.round(n * 100) / 100; }

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

function parseStyle(raw) {
  let index;
  if (raw == null) {
    index = 1;
  } else if (typeof raw === 'number' && Number.isInteger(raw)) {
    index = raw;
  } else {
    const text = String(raw).trim().toLowerCase();
    if (/^\d+$/.test(text)) {
      index = parseInt(text, 10);
    } else {
      const names = Object.fromEntries(
        Object.entries(STYLE_PROFILES).map(([k, v]) => [v.name.toLowerCase(), Number(k)])
      );
      index = names[text] || 1;
    }
  }
  if (!STYLE_PROFILES[index]) throw new Error(`Unsupported style: ${raw}`);
  return [index, deepClone(STYLE_PROFILES[index])];
}

function parseTemplateViewbox(templateType) {
  const tpl = path.join(TEMPLATE_DIR, `${templateType}.svg`);
  if (fs.existsSync(tpl)) {
    const content = fs.readFileSync(tpl, 'utf8');
    const m = content.match(/viewBox="0 0 ([0-9.]+) ([0-9.]+)"/);
    if (m) return [parseFloat(m[1]), parseFloat(m[2])];
  }
  return DEFAULT_VIEWBOX[templateType] || [960, 600];
}

// ─── Defs / Canvas ──────────────────────────────────────────────────────────

function renderDefs(styleIndex, style) {
  const mw = styleIndex === 4 ? '8' : '10';
  const mh = styleIndex === 4 ? '6' : '7';
  const rx = styleIndex === 4 ? '7' : '9';
  const ry = styleIndex === 4 ? '3' : '3.5';
  const pts = styleIndex === 4 ? '0 0, 8 3, 0 6' : '0 0, 10 3.5, 0 7';

  const markers = Object.entries(style.arrow_colors).map(([key, color]) => {
    const id = MARKER_IDS[key] || 'arrowA';
    return [
      `    <marker id="${id}" markerWidth="${mw}" markerHeight="${mh}" refX="${rx}" refY="${ry}" orient="auto">`,
      `      <polygon points="${pts}" fill="${color}"/>`,
      `    </marker>`,
    ].join('\n');
  });

  const filters = [];
  if (style.shadow) {
    filters.push(
      '    <filter id="shadowSoft" x="-20%" y="-20%" width="140%" height="160%">',
      '      <feDropShadow dx="0" dy="3" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.12"/>',
      '    </filter>',
      '    <filter id="shadowGlass" x="-20%" y="-20%" width="140%" height="160%">',
      '      <feDropShadow dx="0" dy="10" stdDeviation="16" flood-color="#020617" flood-opacity="0.28"/>',
      '    </filter>',
    );
  }
  if (styleIndex === 3) {
    filters.push(
      '    <pattern id="blueprintGrid" width="32" height="32" patternUnits="userSpaceOnUse">',
      '      <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#0ea5e9" stroke-opacity="0.12" stroke-width="1"/>',
      '    </pattern>',
    );
  }
  if (styleIndex === 2) {
    filters.push(
      '    <linearGradient id="terminalGradient" x1="0%" y1="0%" x2="100%" y2="100%">',
      '      <stop offset="0%" stop-color="#0f0f1a"/>',
      '      <stop offset="100%" stop-color="#1a1a2e"/>',
      '    </linearGradient>',
      '    <filter id="glowBlue" x="-30%" y="-30%" width="160%" height="160%">',
      '      <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#3b82f6" flood-opacity="0.65"/>',
      '    </filter>',
      '    <filter id="glowPurple" x="-30%" y="-30%" width="160%" height="160%">',
      '      <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#a855f7" flood-opacity="0.72"/>',
      '    </filter>',
      '    <filter id="glowGreen" x="-30%" y="-30%" width="160%" height="160%">',
      '      <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#22c55e" flood-opacity="0.62"/>',
      '    </filter>',
      '    <filter id="glowOrange" x="-30%" y="-30%" width="160%" height="160%">',
      '      <feDropShadow dx="0" dy="0" stdDeviation="5" flood-color="#f97316" flood-opacity="0.62"/>',
      '    </filter>',
    );
  }

  const css = [
    `    text { font-family: ${style.font_family}; }`,
    `    .title { font-size: ${style.title_size}px; font-weight: 700; fill: ${style.title_fill}; }`,
    `    .subtitle { font-size: ${style.subtitle_size}px; font-weight: 500; fill: ${style.subtitle_fill}; }`,
    `    .section { font-size: 13px; font-weight: 700; fill: ${style.section_label_fill}; letter-spacing: 1.4px; }`,
    `    .section-sub { font-size: 12px; font-weight: 500; fill: ${style.section_sub_fill}; }`,
    `    .node-title { font-size: 18px; font-weight: 700; fill: ${style.text_primary}; }`,
    `    .node-sub { font-size: 12px; font-weight: 500; fill: ${style.text_secondary}; }`,
    `    .node-type { font-size: ${style.type_label_size}px; font-weight: 700; fill: ${style.type_label_fill}; letter-spacing: 0.08em; }`,
    `    .arrow-label { font-size: 12px; font-weight: 600; fill: ${style.arrow_label_fill}; }`,
    `    .legend { font-size: 12px; font-weight: 500; fill: ${style.legend_fill}; }`,
    `    .footnote { font-size: 12px; font-weight: 500; fill: ${style.text_muted}; }`,
  ];

  return [
    '  <defs>',
    ...markers,
    ...filters,
    '    <style>',
    ...css,
    '    </style>',
    '  </defs>',
  ].join('\n');
}

function renderCanvas(styleIndex, style, w, h) {
  if (styleIndex === 2) return `  <rect width="${w}" height="${h}" fill="url(#terminalGradient)"/>`;
  return `  <rect width="${w}" height="${h}" fill="${style.background}"/>`;
}

// ─── Title block ─────────────────────────────────────────────────────────────

function titlePosition(style, width) {
  if (style.title_align === 'left') return [48, 'start'];
  return [width / 2, 'middle'];
}

function renderTitleBlock(style, data, width) {
  const title = escapeXml(data.title || 'Diagram');
  const subtitle = escapeXml(data.subtitle || '');
  const [x, anchor] = titlePosition(style, width);

  if (anchor === 'middle') {
    const lines = [`  <text x="${x}" y="56" text-anchor="${anchor}" class="title">${title}</text>`];
    let cursorY = 82;
    if (subtitle) {
      lines.push(`  <text x="${x}" y="${cursorY}" text-anchor="${anchor}" class="subtitle">${subtitle}</text>`);
      cursorY += 24;
    }
    return [lines.join('\n'), cursorY + 10];
  }

  const lines = [`  <text x="${x}" y="48" text-anchor="${anchor}" class="title">${title}</text>`];
  let cursorY = 72;
  if (subtitle) {
    lines.push(`  <text x="${x}" y="${cursorY}" text-anchor="${anchor}" class="subtitle">${subtitle}</text>`);
    cursorY += 18;
  }
  if (style.title_divider) {
    lines.push(`  <line x1="48" y1="${cursorY + 10}" x2="${width - 48}" y2="${cursorY + 10}" stroke="${style.section_stroke}" stroke-width="1"/>`);
    cursorY += 26;
  }
  return [lines.join('\n'), cursorY + 8];
}

function renderWindowControls(data, styleIndex) {
  if (!data.window_controls || styleIndex !== 2) return '';
  const colors = data.window_controls === true
    ? ['#ef4444', '#f59e0b', '#10b981']
    : data.window_controls;
  return colors.map((c, i) => `  <circle cx="${20 + i * 18}" cy="20" r="5.5" fill="${c}"/>`).join('\n');
}

function renderHeaderMeta(data, style, width) {
  const left = escapeXml(data.meta_left || '');
  const center = escapeXml(data.meta_center || '');
  const right = escapeXml(data.meta_right || '');
  if (!left && !center && !right) return '';
  const fill = data.meta_fill || style.text_muted;
  const size = toFloat(data.meta_size, 11);
  const lines = [];
  if (left)   lines.push(`  <text x="28" y="24" font-size="${size}" font-weight="600" fill="${fill}">${left}</text>`);
  if (center) lines.push(`  <text x="${width / 2}" y="24" text-anchor="middle" font-size="${size}" font-weight="600" fill="${fill}">${center}</text>`);
  if (right)  lines.push(`  <text x="${width - 28}" y="24" text-anchor="end" font-size="${size}" font-weight="600" fill="${fill}">${right}</text>`);
  return lines.join('\n');
}

function renderBlueprintTitleBlock(data, style, styleIndex, width, height) {
  if (styleIndex !== 3 || !data.blueprint_title_block) return ['', null];
  const b = data.blueprint_title_block;
  const bw = toFloat(b.width, 256);
  const bh = toFloat(b.height, 92);
  const x = toFloat(b.x, width - bw - 28);
  const y = toFloat(b.y, height - bh - 18);
  const titleText  = escapeXml(b.title || data.title || '');
  const sub        = escapeXml(b.subtitle || 'SYSTEM ARCHITECTURE');
  const lCap       = escapeXml(b.left_caption || 'REV: 1.0');
  const mCap       = escapeXml(b.center_caption || 'AUTO-GENERATED');
  const rCap       = escapeXml(b.right_caption || 'DWG: ARCH-001');
  const stroke     = b.stroke || style.section_stroke;
  const fill       = b.fill || '#0b3552';
  const tFill      = b.title_fill || style.text_primary;
  const sFill      = b.subtitle_fill || style.section_label_fill;
  const mFill      = b.muted_fill || style.text_muted;
  const svg = [
    `  <rect x="${x}" y="${y}" width="${bw}" height="${bh}" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`,
    `  <line x1="${x}" y1="${y + 18}" x2="${x + bw}" y2="${y + 18}" stroke="${stroke}" stroke-width="1"/>`,
    `  <line x1="${x}" y1="${y + 54}" x2="${x + bw}" y2="${y + 54}" stroke="${stroke}" stroke-width="1"/>`,
    `  <text x="${x + bw / 2}" y="${y + 13}" text-anchor="middle" font-size="10" font-weight="600" fill="${mFill}">${sub}</text>`,
    `  <text x="${x + bw / 2}" y="${y + 42}" text-anchor="middle" font-size="18" font-weight="700" fill="${tFill}">${titleText}</text>`,
    `  <text x="${x + 12}" y="${y + 75}" font-size="9.5" font-weight="600" fill="${mFill}">${lCap}</text>`,
    `  <text x="${x + bw / 2}" y="${y + 75}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${sFill}">${mCap}</text>`,
    `  <text x="${x + bw - 12}" y="${y + 75}" text-anchor="end" font-size="9.5" font-weight="600" fill="${mFill}">${rCap}</text>`,
  ].join('\n');
  return [svg, [x - 6, y - 6, x + bw + 6, y + bh + 6]];
}

// ─── Nodes ───────────────────────────────────────────────────────────────────

function inferShape(kind) {
  const map = { rect: 'rect', double_rect: 'rect', cylinder: 'cylinder', document: 'rect', folder: 'rect', terminal: 'rect', hexagon: 'rect', circle_cluster: 'cluster', user_avatar: 'rect', bot: 'rect', speech: 'rect', icon_box: 'rect' };
  return map[kind] || 'rect';
}

function nodeBounds(data) {
  const kind = String(data.kind || data.shape || 'rect');
  const x = toFloat(data.x);
  const y = toFloat(data.y);
  if (kind === 'circle') {
    const r = toFloat(data.r, 50);
    return [x - r, y - r, x + r, y + r];
  }
  const w = toFloat(data.width, 180);
  const h = toFloat(data.height, 76);
  return [x, y, x + w, y + h];
}

function normalizeNode(nodeData, fallbackId) {
  const kind = String(nodeData.kind || nodeData.shape || 'rect');
  const bounds = nodeBounds(nodeData);
  const [l, t, ri, b] = bounds;
  return { nodeId: String(nodeData.id || fallbackId), kind, shape: inferShape(kind), data: nodeData, bounds, cx: (l + ri) / 2, cy: (t + b) / 2 };
}

function anchorOnSide(node, side) {
  const [l, t, r, b] = node.bounds;
  const { cx, cy } = node;
  switch (side.toLowerCase()) {
    case 'left':         return [l, cy];
    case 'right':        return [r, cy];
    case 'top':          return [cx, t];
    case 'bottom':       return [cx, b];
    case 'top-left':     return [l, t];
    case 'top-right':    return [r, t];
    case 'bottom-left':  return [l, b];
    case 'bottom-right': return [r, b];
    default:             return [cx, cy];
  }
}

function anchorPoint(node, toward, port) {
  if (port) return anchorOnSide(node, port);
  const [l, t, r, b] = node.bounds;
  const dx = toward[0] - node.cx;
  const dy = toward[1] - node.cy;
  const w = r - l, h = b - t;
  if (Math.abs(dx) * h >= Math.abs(dy) * w) return dx >= 0 ? [r, node.cy] : [l, node.cy];
  return dy >= 0 ? [node.cx, b] : [node.cx, t];
}

function renderTags(node, x, y, style) {
  const tags = node.tags || [];
  if (!tags.length) return [];
  let cx = x;
  const lines = [];
  for (const tag of tags) {
    const label = escapeXml(tag.label || '');
    const tw = Math.max(62, String(tag.label || '').length * 8 + 18);
    const fill = tag.fill || '#eff6ff';
    const stroke = tag.stroke || '#bfdbfe';
    const textFill = tag.text_fill || style.arrow_colors.read;
    lines.push(`  <rect x="${cx}" y="${y}" width="${tw}" height="16" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`);
    lines.push(`  <text x="${cx + tw / 2}" y="${y + 11.5}" text-anchor="middle" font-size="11" font-weight="500" fill="${textFill}">${label}</text>`);
    cx += tw + 8;
  }
  return lines;
}

function renderRectNode(node, style, kind) {
  const x = toFloat(node.x), y = toFloat(node.y);
  const w = toFloat(node.width, 180), h = toFloat(node.height, 76);
  const rx = toFloat(node.rx, style.node_radius);
  const fill   = node.fill   || style.node_fill;
  const stroke = node.stroke || style.node_stroke;
  const sw = toFloat(node.stroke_width, kind !== 'rect' ? 2.0 : 1.8);
  const glowMap = { blue: 'glowBlue', purple: 'glowPurple', green: 'glowGreen', orange: 'glowOrange' };
  let filterAttr = '';
  if (node.filter) filterAttr = ` filter="url(#${node.filter})"`;
  else if (node.glow && glowMap[node.glow]) filterAttr = ` filter="url(#${glowMap[node.glow]})"`;
  else if (style.node_shadow && !node.flat) filterAttr = ` filter="${style.node_shadow}"`;

  const title     = escapeXml(node.label || '');
  const subtitle  = escapeXml(node.sublabel || '');
  const typeLabel = escapeXml(node.type_label || '');
  const lines = [];

  if (kind === 'double_rect') {
    lines.push(`  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
    lines.push(`  <rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="${Math.max(rx - 3, 4)}" fill="none" stroke="${stroke}" stroke-width="1.2" opacity="0.65"/>`);
  } else if (kind === 'terminal') {
    lines.push(`  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
    lines.push(`  <rect x="${x}" y="${y}" width="${w}" height="18" rx="${rx}" fill="${node.header_fill || '#1f2937'}" opacity="0.95"/>`);
    const dots = node.header_dots || ['#ef4444', '#f59e0b', '#10b981'];
    dots.forEach((c, i) => lines.push(`  <circle cx="${x + 16 + i * 14}" cy="${y + 9}" r="4" fill="${c}"/>`));
    lines.push(`  <text x="${x + 18}" y="${y + 44}" font-size="28" font-weight="700" fill="${node.prompt_fill || '#10b981'}">$</text>`);
    lines.push(`  <text x="${x + 38}" y="${y + 44}" font-size="22" font-weight="500" fill="${style.text_secondary}">_</text>`);
  } else if (kind === 'document') {
    const fold = Math.min(18, w * 0.18, h * 0.22);
    const d = `M ${x} ${y} L ${x + w - fold} ${y} L ${x + w} ${y + fold} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
    lines.push(`  <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
    lines.push(`  <path d="M ${x + w - fold} ${y} L ${x + w - fold} ${y + fold} L ${x + w} ${y + fold}" fill="none" stroke="${stroke}" stroke-width="${sw}"/>`);
    for (let i = 0; i < 4; i++) {
      const ly = y + 26 + i * 14;
      lines.push(`  <line x1="${x + 18}" y1="${ly}" x2="${x + w - 28}" y2="${ly}" stroke="${node.line_stroke || '#c4b5fd'}" stroke-width="1.2"/>`);
    }
  } else if (kind === 'folder') {
    const tabW = Math.min(54, w * 0.34), tabH = 18;
    const d = `M ${x} ${y + tabH} L ${x + tabW * 0.4} ${y + tabH} L ${x + tabW * 0.58} ${y} L ${x + tabW} ${y} L ${x + w} ${y} L ${x + w} ${y + h} L ${x} ${y + h} Z`;
    lines.push(`  <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
    for (let i = 0; i < 3; i++) {
      const ly = y + 42 + i * 14;
      lines.push(`  <line x1="${x + 22}" y1="${ly}" x2="${x + w - 22}" y2="${ly}" stroke="${node.line_stroke || stroke}" stroke-opacity="0.35" stroke-width="1.2"/>`);
    }
  } else if (kind === 'hexagon') {
    const inset = 22;
    const d = `M ${x + inset} ${y} L ${x + w - inset} ${y} L ${x + w} ${y + h / 2} L ${x + w - inset} ${y + h} L ${x + inset} ${y + h} L ${x} ${y + h / 2} Z`;
    lines.push(`  <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
  } else if (kind === 'speech') {
    const tail = 18;
    const d = `M ${x + rx} ${y} L ${x + w - rx} ${y} Q ${x + w} ${y} ${x + w} ${y + rx} L ${x + w} ${y + h - rx} Q ${x + w} ${y + h} ${x + w - rx} ${y + h} L ${x + 26} ${y + h} L ${x + 12} ${y + h + tail} L ${x + 16} ${y + h} L ${x + rx} ${y + h} Q ${x} ${y + h} ${x} ${y + h - rx} L ${x} ${y + rx} Q ${x} ${y} ${x + rx} ${y} Z`;
    lines.push(`  <path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
  } else {
    lines.push(`  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${filterAttr}/>`);
  }

  if (node.accent_fill && kind === 'icon_box') {
    lines.push(`  <rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" rx="${Math.max(rx - 4, 4)}" fill="${node.accent_fill}" opacity="0.9"/>`);
  }

  if (kind === 'user_avatar') {
    const icFill   = node.icon_fill || '#dbeafe';
    const icStroke = node.icon_stroke || stroke;
    const acx = x + 26, acy = y + h / 2;
    lines.push(`  <circle cx="${acx}" cy="${acy}" r="18" fill="${icFill}" stroke="${icStroke}" stroke-width="1.6"/>`);
    lines.push(`  <circle cx="${acx}" cy="${acy - 6}" r="5" fill="${icStroke}"/>`);
    lines.push(`  <path d="M ${acx - 10} ${acy + 11} Q ${acx} ${acy + 2} ${acx + 10} ${acy + 11}" fill="none" stroke="${icStroke}" stroke-width="2"/>`);
  }

  if (kind === 'bot') {
    const bcx = x + w / 2, bcy = y + h / 2 + 2;
    const bodyFill = node.body_fill || '#1e293b';
    const accent   = node.accent_fill || '#34d399';
    lines.push(`  <rect x="${bcx - 42}" y="${bcy - 32}" width="84" height="84" rx="18" fill="${bodyFill}" stroke="#334155" stroke-width="1.8"${filterAttr}/>`);
    lines.push(`  <rect x="${bcx - 26}" y="${bcy - 16}" width="52" height="22" rx="6" fill="#0f172a" stroke="#475569" stroke-width="1.2"/>`);
    lines.push(`  <circle cx="${bcx - 12}" cy="${bcy - 5}" r="5" fill="${accent}"/>`);
    lines.push(`  <circle cx="${bcx + 12}" cy="${bcy - 5}" r="5" fill="${accent}"/>`);
    lines.push(`  <rect x="${bcx - 14}" y="${bcy + 14}" width="28" height="6" rx="3" fill="#334155"/>`);
    lines.push(`  <line x1="${bcx}" y1="${bcy - 36}" x2="${bcx}" y2="${bcy - 50}" stroke="${accent}" stroke-width="3"/>`);
    lines.push(`  <circle cx="${bcx}" cy="${bcy - 54}" r="5" fill="${accent}"/>`);
  }

  if (kind === 'circle_cluster') {
    const cr = Math.min(w, h) / 4;
    [[x + w * 0.36, y + h * 0.56], [x + w * 0.58, y + h * 0.45], [x + w * 0.74, y + h * 0.58]]
      .forEach(([ccx, ccy]) => lines.push(`  <circle cx="${ccx}" cy="${ccy}" r="${cr}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`));
  }

  let titleY = y + h / 2 - (typeLabel && !['terminal', 'bot'].includes(kind) ? 4 : 0);
  if (['document', 'folder'].includes(kind)) titleY = y + h + 26;
  else if (kind === 'circle_cluster') titleY = y + h / 2 + 8;
  else if (kind === 'bot') titleY = y + h + 22;
  else if (kind === 'user_avatar') titleY = y + h / 2 + 6;

  if (typeLabel) {
    const tx = x + (kind === 'user_avatar' ? 54 : w / 2);
    lines.push(`  <text x="${tx}" y="${y + 18}" text-anchor="middle" class="node-type">${typeLabel}</text>`);
    if (!['document', 'folder', 'circle_cluster', 'bot'].includes(kind)) titleY += 10;
  }

  let titleX = x + w / 2, textAnchor = 'middle';
  if (kind === 'user_avatar') { titleX = x + 64; textAnchor = 'start'; }
  if (kind === 'terminal') titleY = y + h - 14;
  lines.push(`  <text x="${titleX}" y="${titleY}" text-anchor="${textAnchor}" class="node-title">${title}</text>`);

  if (subtitle) {
    let subY = titleY + 22;
    if (kind === 'document')       { subY = y + h + 44; titleY = y + h + 24; }
    if (kind === 'folder')           subY = y + h + 44;
    if (kind === 'circle_cluster')   subY = y + h / 2 + 28;
    if (kind === 'bot')              subY = y + h + 42;
    if (kind === 'terminal')         subY = y + h + 20;
    if (kind === 'user_avatar')      subY = titleY + 22;
    lines.push(`  <text x="${titleX}" y="${subY}" text-anchor="${textAnchor}" class="node-sub">${subtitle}</text>`);
  }

  lines.push(...renderTags(node, x + 18, y + h - 20, style));
  return lines.join('\n');
}

function renderNode(node, style) {
  const kind = String(node.kind || node.shape || 'rect');
  if (kind === 'cylinder') {
    const x = toFloat(node.x), y = toFloat(node.y);
    const w = toFloat(node.width, 160), h = toFloat(node.height, 120);
    const ry = Math.min(18, h / 8);
    const fill   = node.fill   || '#ecfdf5';
    const stroke = node.stroke || '#10b981';
    const sw = toFloat(node.stroke_width, 2.2);
    const label    = escapeXml(node.label || '');
    const subtitle = escapeXml(node.sublabel || '');
    const lines = [
      `  <ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      `  <rect x="${x}" y="${y + ry}" width="${w}" height="${h - 2 * ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      `  <ellipse cx="${x + w / 2}" cy="${y + h - ry}" rx="${w / 2}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
      `  <ellipse cx="${x + w / 2}" cy="${y + h * 0.38}" rx="${w / 2}" ry="${ry}" fill="none" stroke="${stroke}" stroke-opacity="0.45" stroke-width="1.2"/>`,
      `  <ellipse cx="${x + w / 2}" cy="${y + h * 0.6}" rx="${w / 2}" ry="${ry}" fill="none" stroke="${stroke}" stroke-opacity="0.25" stroke-width="1.2"/>`,
      `  <text x="${x + w / 2}" y="${y + h / 2 - 6}" text-anchor="middle" class="node-title">${label}</text>`,
    ];
    if (subtitle) lines.push(`  <text x="${x + w / 2}" y="${y + h / 2 + 18}" text-anchor="middle" class="node-sub">${subtitle}</text>`);
    return lines.join('\n');
  }
  return renderRectNode(node, style, kind);
}

// ─── Sections ────────────────────────────────────────────────────────────────

function sectionHeaderText(container, style) {
  let text = container.header_text
    ? String(container.header_text)
    : (() => {
        const label  = String(container.label || '');
        const prefix = String(container.header_prefix || '').trim();
        const sep    = String(container.header_separator !== undefined ? container.header_separator : (prefix ? ' // ' : ''));
        return prefix ? `${prefix}${sep}${label}` : label;
      })();
  if (style.section_upper && !container.preserve_case) text = text.toUpperCase();
  return text;
}

function renderSection(container, style) {
  const x = toFloat(container.x), y = toFloat(container.y);
  const w = toFloat(container.width), h = toFloat(container.height);
  const rx   = toFloat(container.rx, style.name !== 'Notion Clean' ? 16 : 4);
  const fill   = container.fill   || style.section_fill;
  const stroke = container.stroke || style.section_stroke;
  const dash   = container.stroke_dasharray !== undefined ? container.stroke_dasharray : style.section_dash;
  const label  = escapeXml(sectionHeaderText(container, style));
  const sub    = escapeXml(container.subtitle || '');
  const sideLabel = String(container.side_label || '').trim();

  let rect = `  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.4"`;
  if (dash) rect += ` stroke-dasharray="${dash}"`;
  rect += '/>';

  const lines = [rect];
  if (label) lines.push(`  <text x="${x + 18}" y="${y + 24}" class="section">${label}</text>`);
  if (sub)   lines.push(`  <text x="${x + 18}" y="${y + 44}" class="section-sub">${sub}</text>`);
  if (sideLabel) {
    const sx     = toFloat(container.side_label_x, Math.max(28, x - 18));
    const sy     = toFloat(container.side_label_y, y + h / 2);
    const anchor = container.side_label_anchor || 'end';
    const size   = toFloat(container.side_label_size, 14);
    const weight = container.side_label_weight || '600';
    const sFill  = container.side_label_fill || style.text_secondary;
    lines.push(`  <text x="${sx}" y="${sy}" text-anchor="${anchor}" dominant-baseline="middle" font-size="${size}" font-weight="${weight}" fill="${sFill}">${escapeXml(sideLabel)}</text>`);
  }
  return lines.join('\n');
}

function containerHeaderBounds(container) {
  const label = String(container.header_text || container.label || '').trim();
  const sub   = String(container.subtitle || '').trim();
  if (!label && !sub) return null;
  const x = toFloat(container.x), y = toFloat(container.y);
  const w = toFloat(container.width);
  const headerH = toFloat(container.header_height, sub ? 54 : 30);
  return [x + 6, y + 6, x + 6 + w - 12, y + 6 + headerH];
}

// ─── Routing ─────────────────────────────────────────────────────────────────

function expandBounds([l, t, r, b], pad) { return [l - pad, t - pad, r + pad, b + pad]; }

function segmentHitsBounds([x1, y1], [x2, y2], [left, top, right, bottom]) {
  const eps = 1e-6;
  if (Math.abs(y1 - y2) < eps) {
    const y = y1;
    if (!(top + eps < y && y < bottom - eps)) return false;
    const sl = Math.min(x1, x2), sr = Math.max(x1, x2);
    const ol = Math.max(sl, left), or_ = Math.min(sr, right);
    if (or_ - ol <= eps) return false;
    if (Math.abs(ol - x1) < eps && Math.abs(or_ - x1) < eps) return false;
    if (Math.abs(ol - x2) < eps && Math.abs(or_ - x2) < eps) return false;
    return true;
  }
  if (Math.abs(x1 - x2) < eps) {
    const x = x1;
    if (!(left + eps < x && x < right - eps)) return false;
    const st = Math.min(y1, y2), sb = Math.max(y1, y2);
    const ot = Math.max(st, top), ob = Math.min(sb, bottom);
    if (ob - ot <= eps) return false;
    if (Math.abs(ot - y1) < eps && Math.abs(ob - y1) < eps) return false;
    if (Math.abs(ot - y2) < eps && Math.abs(ob - y2) < eps) return false;
    return true;
  }
  return false;
}

function segmentAxis([x1, y1], [x2, y2]) {
  if (Math.abs(y1 - y2) < 1e-6) return 'horizontal';
  if (Math.abs(x1 - x2) < 1e-6) return 'vertical';
  return 'other';
}

function portAxis(port) {
  if (!port) return null;
  if (['left', 'right'].includes(port.toLowerCase())) return 'horizontal';
  if (['top', 'bottom'].includes(port.toLowerCase())) return 'vertical';
  return null;
}

function offsetPoint([x, y], port, distance) {
  if (!port) return [x, y];
  switch (port.toLowerCase()) {
    case 'left':   return [x - distance, y];
    case 'right':  return [x + distance, y];
    case 'top':    return [x, y - distance];
    case 'bottom': return [x, y + distance];
    default:       return [x, y];
  }
}

function routeLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++)
    total += Math.abs(points[i][0] - points[i-1][0]) + Math.abs(points[i][1] - points[i-1][1]);
  return total;
}

function routeUsesLane(points, value, axis, tol = 1.0) {
  return axis === 'x'
    ? points.some(([x]) => Math.abs(x - value) <= tol)
    : points.some(([, y]) => Math.abs(y - value) <= tol);
}

function routeScore(points, hintX, hintY, srcPort, tgtPort) {
  let score = routeLength(points) + Math.max(0, points.length - 2) * 22;
  if (points.length >= 2 && srcPort && segmentAxis(points[0], points[1]) !== portAxis(srcPort)) score += 180;
  if (points.length >= 2 && tgtPort && segmentAxis(points[points.length - 2], points[points.length - 1]) !== portAxis(tgtPort)) score += 180;
  for (const lane of hintX) if (routeUsesLane(points, lane, 'x')) score -= 28;
  for (const lane of hintY) if (routeUsesLane(points, lane, 'y')) score -= 28;
  return score;
}

function simplifyPoints(points) {
  const deduped = [];
  for (const [x, y] of points) {
    const pt = [r2(x), r2(y)];
    if (!deduped.length || pt[0] !== deduped[deduped.length - 1][0] || pt[1] !== deduped[deduped.length - 1][1])
      deduped.push(pt);
  }
  const collapsed = [];
  for (const pt of deduped) {
    if (collapsed.length < 2) { collapsed.push(pt); continue; }
    const [x0, y0] = collapsed[collapsed.length - 2];
    const [x1, y1] = collapsed[collapsed.length - 1];
    const [x2, y2] = pt;
    if ((x0 === x1 && x1 === x2) || (y0 === y1 && y1 === y2)) collapsed[collapsed.length - 1] = pt;
    else collapsed.push(pt);
  }
  return collapsed;
}

function routeCollides(points, obstacles) {
  for (let i = 1; i < points.length; i++)
    for (const obs of obstacles)
      if (segmentHitsBounds(points[i-1], points[i], obs)) return true;
  return false;
}

function buildOrthogonalRoute(start, end, obstacles, arrowData) {
  if (arrowData.route_points) {
    const raw = arrowData.route_points.map(p => [parseFloat(p[0]), parseFloat(p[1])]);
    return simplifyPoints([start, ...raw, end]);
  }
  const pad = toFloat(arrowData.routing_padding, 24);
  const clearance = toFloat(arrowData.port_clearance, Math.max(18, pad * 0.85));
  const srcPort = (String(arrowData.source_port || '')).trim().toLowerCase() || null;
  const tgtPort = (String(arrowData.target_port || '')).trim().toLowerCase() || null;
  const iStart = offsetPoint(start, srcPort, clearance);
  const iEnd   = offsetPoint(end,   tgtPort, clearance);
  const [ssx, ssy] = iStart, [eex, eey] = iEnd;
  const expanded = obstacles.map(b => expandBounds(b, pad));
  const hintX = (arrowData.corridor_x || []).map(Number);
  const hintY = (arrowData.corridor_y || []).map(Number);

  const laneXSet = new Set([ssx, eex, r2((ssx + eex) / 2), ...hintX, ...expanded.map(b => b[0]), ...expanded.map(b => b[2])]);
  const laneYSet = new Set([ssy, eey, r2((ssy + eey) / 2), ...hintY, ...expanded.map(b => b[1]), ...expanded.map(b => b[3])]);
  const laneX = [...laneXSet].sort((a, b) => a - b);
  const laneY = [...laneYSet].sort((a, b) => a - b);

  let leftRail, rightRail, topRail, botRail;
  if (expanded.length) {
    leftRail  = Math.min(...expanded.map(b => b[0])) - 24;
    rightRail = Math.max(...expanded.map(b => b[2])) + 24;
    topRail   = Math.min(...expanded.map(b => b[1])) - 24;
    botRail   = Math.max(...expanded.map(b => b[3])) + 24;
  } else {
    leftRail  = Math.min(ssx, eex) - 48;
    rightRail = Math.max(ssx, eex) + 48;
    topRail   = Math.min(ssy, eey) - 48;
    botRail   = Math.max(ssy, eey) + 48;
  }

  const candidates = [
    [start, iStart, iEnd, end],
    [start, iStart, [eex, ssy], iEnd, end],
    [start, iStart, [ssx, eey], iEnd, end],
    [start, iStart, [(ssx + eex) / 2, ssy], [(ssx + eex) / 2, eey], iEnd, end],
    [start, iStart, [ssx, (ssy + eey) / 2], [eex, (ssy + eey) / 2], iEnd, end],
    [start, iStart, [leftRail,  ssy], [leftRail,  eey], iEnd, end],
    [start, iStart, [rightRail, ssy], [rightRail, eey], iEnd, end],
    [start, iStart, [ssx, topRail], [eex, topRail], iEnd, end],
    [start, iStart, [ssx, botRail], [eex, botRail], iEnd, end],
    ...laneX.map(x => [start, iStart, [x, ssy], [x, eey], iEnd, end]),
    ...laneY.map(y => [start, iStart, [ssx, y], [eex, y], iEnd, end]),
    ...hintX.flatMap(x => hintY.map(y => [start, iStart, [x, ssy], [x, y], [eex, y], iEnd, end])),
  ];

  let best = null, bestScore = Infinity;
  for (const cand of candidates) {
    const pts = simplifyPoints(cand);
    if (routeCollides(pts, expanded)) continue;
    const s = routeScore(pts, hintX, hintY, srcPort, tgtPort);
    if (s < bestScore) { bestScore = s; best = pts; }
  }
  return best || simplifyPoints([start, iStart, [eex, ssy], iEnd, end]);
}

// ─── Labels ──────────────────────────────────────────────────────────────────

function estimateLabelBounds(x, y, text) {
  const w = Math.max(36, text.length * 7 + 14);
  return [x - w / 2, y - 10, x - w / 2 + w, y - 10 + 20];
}

function boundsIntersect([ax1, ay1, ax2, ay2], [bx1, by1, bx2, by2], pad = 0) {
  return !(ax2 + pad <= bx1 || bx2 + pad <= ax1 || ay2 + pad <= by1 || by2 + pad <= ay1);
}

function labelPositionCandidates(points) {
  const segs = points.slice(1).map((p, i) => [points[i], p]);
  if (!segs.length) return [points[0]];
  const ranked = [...segs].sort((a, b) =>
    (Math.abs(b[0][0] - b[1][0]) + Math.abs(b[0][1] - b[1][1])) -
    (Math.abs(a[0][0] - a[1][0]) + Math.abs(a[0][1] - a[1][1]))
  );
  const candidates = [];
  for (const [[x1, y1], [x2, y2]] of ranked) {
    const len = Math.abs(x1 - x2) + Math.abs(y1 - y2);
    if (len < 34) continue;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    if (Math.abs(y1 - y2) < 1e-6)      candidates.push([mx, my - 16], [mx, my + 16], [mx, my - 28], [mx, my + 28], [mx, my]);
    else if (Math.abs(x1 - x2) < 1e-6) candidates.push([mx - 18, my], [mx + 18, my], [mx - 30, my], [mx + 30, my], [mx, my]);
    else                                candidates.push([mx, my - 16], [mx, my + 16], [mx, my]);
  }
  if (!candidates.length) {
    const best = ranked[0];
    candidates.push([(best[0][0] + best[1][0]) / 2, (best[0][1] + best[1][1]) / 2]);
  }
  return candidates;
}

function chooseLabelPositionAvoiding(points, text, occupied) {
  for (const cand of labelPositionCandidates(points)) {
    const box = estimateLabelBounds(cand[0], cand[1], text);
    if (!occupied.some(o => boundsIntersect(box, o, 4))) return cand;
  }
  const segs = points.slice(1).map((p, i) => [points[i], p]);
  const best = segs.reduce((a, b) =>
    (Math.abs(b[0][0] - b[1][0]) + Math.abs(b[0][1] - b[1][1])) >
    (Math.abs(a[0][0] - a[1][0]) + Math.abs(a[0][1] - a[1][1])) ? b : a
  );
  return [(best[0][0] + best[1][0]) / 2, (best[0][1] + best[1][1]) / 2];
}

function renderLabelBadge(x, y, text, style) {
  const w = Math.max(36, text.length * 7 + 14);
  return [
    `  <rect x="${r2(x - w / 2)}" y="${r2(y - 10)}" width="${w}" height="20" rx="6" fill="${style.arrow_label_bg}" opacity="${style.arrow_label_opacity}"/>`,
    `  <text x="${r2(x)}" y="${r2(y + 4)}" text-anchor="middle" class="arrow-label">${escapeXml(text)}</text>`,
  ].join('\n');
}

// ─── Arrows ──────────────────────────────────────────────────────────────────

function colorForFlow(style, arrowData) {
  if (arrowData.color) return String(arrowData.color);
  const flow = FLOW_ALIASES[String(arrowData.flow || 'control').toLowerCase()] || 'control';
  return style.arrow_colors[flow];
}

function markerForColor(style, color, arrowData) {
  if (arrowData.marker) return `url(#${arrowData.marker})`;
  for (const [name, token] of Object.entries(style.arrow_colors))
    if (token === color) return `url(#${MARKER_IDS[name] || 'arrowA'})`;
  return 'url(#arrowA)';
}

function renderArrow(arrow, style, nodeMap, routeObstacles, labelObstacles) {
  const startHint = [toFloat(arrow.x1), toFloat(arrow.y1)];
  const endHint   = [toFloat(arrow.x2), toFloat(arrow.y2)];
  const srcNode = arrow.source ? nodeMap[String(arrow.source)] : null;
  const tgtNode = arrow.target ? nodeMap[String(arrow.target)] : null;
  const srcPort = arrow.source_port ? String(arrow.source_port) : null;
  const tgtPort = arrow.target_port ? String(arrow.target_port) : null;

  const start = srcNode
    ? anchorPoint(srcNode, tgtNode ? [tgtNode.cx, tgtNode.cy] : endHint, srcPort)
    : startHint;
  const end = tgtNode
    ? anchorPoint(tgtNode, srcNode ? [srcNode.cx, srcNode.cy] : startHint, tgtPort)
    : endHint;

  const obstacles = routeObstacles.filter(b =>
    !(srcNode && b === srcNode.bounds) && !(tgtNode && b === tgtNode.bounds)
  );

  const route = buildOrthogonalRoute(start, end, obstacles, arrow);
  const pathD = 'M ' + route.map(([x, y]) => `${r2(x)},${r2(y)}`).join(' L ');
  const color  = colorForFlow(style, arrow);
  const sw     = toFloat(arrow.stroke_width, style.arrow_width);
  const dash   = arrow.stroke_dasharray || (arrow.dashed ? '6,4' : null);
  const marker = markerForColor(style, color, arrow);

  let pathSvg = `  <path d="${pathD}" fill="none" stroke="${color}" stroke-width="${sw}" marker-end="${marker}"`;
  if (dash) pathSvg += ` stroke-dasharray="${dash}"`;
  if (arrow.opacity != null) pathSvg += ` opacity="${arrow.opacity}"`;
  pathSvg += '/>';

  let labelSvg = '', labelBounds = null;
  const labelText = String(arrow.label || '').trim();
  if (labelText) {
    let [lx, ly] = chooseLabelPositionAvoiding(route, labelText, labelObstacles);
    lx += toFloat(arrow.label_dx, 0);
    ly += toFloat(arrow.label_dy, -4);
    labelSvg = renderLabelBadge(lx, ly, labelText, style);
    labelBounds = estimateLabelBounds(lx, ly, labelText);
  }
  return [pathSvg, labelSvg, labelBounds];
}

// ─── Legend / Footer ─────────────────────────────────────────────────────────

function legendLayout(data, legend, width, height) {
  if (!legend || !legend.length) return null;
  const maxLabel = Math.max(...legend.map(i => String(i.label || '').length), 12);
  const bw = 40 + maxLabel * 7 + 12;
  const bh = legend.length * 22 + 6;
  const pos = String(data.legend_position || 'bottom-left');
  let x = toFloat(data.legend_x, pos.includes('right') ? width - bw - 42 : 42);
  let y = toFloat(data.legend_y, pos.includes('top') ? 96 : height - (legend.length * 22 + 34));
  return [x, y, [x - 4, y - 10, x - 4 + bw + 8, y - 10 + bh + 12]];
}

function footerLayout(data, width, height) {
  const text = String(data.footer || '').trim();
  if (!text) return null;
  const fw = Math.max(140, text.length * 7);
  const pos = String(data.footer_position || 'bottom-left');
  const x = toFloat(data.footer_x, pos === 'bottom-right' ? width - fw - 42 : 42);
  const y = toFloat(data.footer_y, height - 16);
  return [x, y, [x, y - 12, x + fw, y - 12 + 16]];
}

function renderLegend(legend, style, width, height, data) {
  const layout = legendLayout(data, legend, width, height);
  if (!layout) return '';
  const [lx, ly] = layout;
  const lines = [];
  if (data.legend_box) {
    const maxLabel = Math.max(...legend.map(i => String(i.label || '').length), 12);
    const bw = 40 + maxLabel * 7 + 12, bh = legend.length * 22 + 6;
    const bg = data.legend_box_fill || style.arrow_label_bg;
    const op = data.legend_box_opacity !== undefined ? data.legend_box_opacity : 0.88;
    lines.push(`  <rect x="${lx - 10}" y="${ly - 14}" width="${bw + 20}" height="${bh + 18}" rx="10" fill="${bg}" opacity="${op}"/>`);
  }
  for (let i = 0; i < legend.length; i++) {
    const item = legend[i];
    const y = ly + i * 22;
    const color  = item.color || style.arrow_colors[FLOW_ALIASES[String(item.flow || 'control').toLowerCase()] || 'control'];
    const marker = markerForColor(style, String(color), { flow: item.flow || 'control' });
    lines.push(`  <line x1="${lx}" y1="${y}" x2="${lx + 30}" y2="${y}" stroke="${color}" stroke-width="${style.arrow_width}" marker-end="${marker}"/>`);
    lines.push(`  <text x="${lx + 40}" y="${y + 4}" class="legend">${escapeXml(item.label || '')}</text>`);
  }
  return lines.join('\n');
}

function renderFooter(data, style, width, height) {
  const layout = footerLayout(data, width, height);
  if (!layout) return '';
  const [x, y] = layout;
  return `  <text x="${x}" y="${y}" class="footnote">${escapeXml(String(data.footer || '').trim())}</text>`;
}

// ─── Main build ──────────────────────────────────────────────────────────────

function buildSvg(templateType, data) {
  const [styleIndex, style] = parseStyle(data.style);
  if (data.style_overrides) Object.assign(style, data.style_overrides);

  let [width, height] = parseTemplateViewbox(templateType);
  width  = toFloat(data.width,  width);
  height = toFloat(data.height, height);
  if (data.viewBox) {
    const m = String(data.viewBox).match(/^0 0 ([0-9.]+) ([0-9.]+)/);
    if (m) { width = parseFloat(m[1]); height = parseFloat(m[2]); }
  }

  const containers  = data.containers  || [];
  const nodesData   = data.nodes       || [];
  const arrowsData  = data.arrows      || [];
  const legend      = data.legend      || [];

  const normalizedNodes = nodesData.map((n, i) => normalizeNode(n, `node-${i}`));
  const nodeMap = Object.fromEntries(normalizedNodes.map(n => [n.nodeId, n]));

  const defs           = renderDefs(styleIndex, style);
  const canvas         = renderCanvas(styleIndex, style, width, height);
  const [titleBlock, contentStartY] = renderTitleBlock(style, data, width);
  const windowControls = renderWindowControls(data, styleIndex);
  const headerMeta     = renderHeaderMeta(data, style, width);

  const lines = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(width)} ${Math.round(height)}" width="${Math.round(width)}" height="${Math.round(height)}">`,
    defs,
    canvas,
    windowControls,
    headerMeta,
    titleBlock,
    ...containers.map(c => renderSection(c, style)),
  ].filter(Boolean);

  const sectionObstacles = containers.map(containerHeaderBounds).filter(Boolean);
  const legendReserved   = legendLayout(data, legend, width, height);
  const footerReserved   = footerLayout(data, width, height);
  const [bpSvg, bpBounds] = renderBlueprintTitleBlock(data, style, styleIndex, width, height);

  const reservedBounds = [
    ...sectionObstacles,
    ...(legendReserved ? [legendReserved[2]] : []),
    ...(footerReserved ? [footerReserved[2]] : []),
    ...(bpBounds ? [bpBounds] : []),
  ];

  const nodeObstacles  = normalizedNodes.map(n => n.bounds);
  const routeObstacles = [...nodeObstacles, ...reservedBounds];
  const labelObstacles = [...nodeObstacles, ...reservedBounds];

  const arrowPaths = [], arrowLabels = [];
  for (const arrow of arrowsData) {
    const [pathSvg, labelSvg, labelBounds] = renderArrow(arrow, style, nodeMap, routeObstacles, labelObstacles);
    if (pathSvg) arrowPaths.push(pathSvg);
    if (labelSvg) arrowLabels.push(labelSvg);
    if (labelBounds) labelObstacles.push(labelBounds);
  }
  lines.push(...arrowPaths);

  for (const nd of nodesData) {
    if (!('y' in nd) && nd.auto_place)
      nd.y = contentStartY + toFloat(nd.offset_y, 0);
    lines.push(renderNode(nd, style));
  }
  lines.push(...arrowLabels);

  const legendSvg = renderLegend(legend, style, width, height, data);
  if (legendSvg) lines.push(legendSvg);
  if (bpSvg) lines.push(bpSvg);
  const footerSvg = renderFooter(data, style, width, height);
  if (footerSvg) lines.push(footerSvg);

  lines.push('</svg>');
  return lines.filter(Boolean).join('\n');
}

// ─── CLI entry ───────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error('Usage: node generate-from-template.js <template-type> <output-path> [data-json]');
    process.exit(1);
  }
  const [templateType, outputPath, jsonArg] = args;
  try {
    const data = jsonArg
      ? JSON.parse(jsonArg)
      : JSON.parse(fs.readFileSync('/dev/stdin', 'utf8'));
    const svg = buildSvg(templateType, data);
    fs.writeFileSync(outputPath, svg, 'utf8');
    console.log(`✓ SVG generated: ${outputPath}`);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) main();

module.exports = { buildSvg };
