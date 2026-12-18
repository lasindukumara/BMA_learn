import React, { useState, useCallback, useRef, useEffect, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface MindMapNode {
  id: string;
  label: string;
  note?: string;
  children?: MindMapNode[];
  color?: string;
}

export type MindMapViewMode = "map" | "split" | "list";
export type MindMapNodeStyle = "card" | "round" | "line" | "point";
export type MindMapThemeName = "midnight" | "glass" | "paper" | "emerald";

export interface MindMapProps {
  data: MindMapNode;
  width?: number | string;
  height?: number | string;
  autoFit?: boolean;
  enableFullscreen?: boolean;
  enableEditing?: boolean;
  enableDragDrop?: boolean;
  enablePresenter?: boolean;
  showMiniMap?: boolean;
  defaultViewMode?: MindMapViewMode;
  defaultNodeStyle?: MindMapNodeStyle;
  defaultTheme?: MindMapThemeName;
  onDataChange?: (nextData: MindMapNode) => void;
}

interface ThemeConfig {
  label: string;
  canvasBg: string;
  svgBg: string;
  gridStroke: string;
  panelBg: string;
  panelBorder: string;
  controlBg: string;
  controlBorder: string;
  controlText: string;
  nodeFill: string;
  nodeText: string;
  rootText: string;
  mutedText: string;
  inputBg: string;
  accentHighlight: string;
  isLight: boolean;
}

interface Offset {
  dx: number;
  dy: number;
}

interface Camera {
  x: number;
  y: number;
  zoom: number;
}

interface LayoutNode {
  node: MindMapNode;
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  color: string;
  children: LayoutNode[];
}

interface DragState {
  nodeId: string;
  startClientX: number;
  startClientY: number;
  moved: boolean;
  deltaWorldX: number;
  deltaWorldY: number;
  dragSubtree: boolean;
  subtreeIds: Set<string>;
  dropTargetId: string | null;
}

interface HistorySnapshot {
  tree: MindMapNode;
  offsets: Record<string, Offset>;
}

interface FlatListItem {
  node: MindMapNode;
  depth: number;
  color: string;
  hasChildren: boolean;
  isRoot: boolean;
}

// ─── Themes & Constants ───────────────────────────────────────────────────────

const NODE_W = 156;
const NODE_H = 44;
const H_GAP = 84;
const V_GAP = 22;
const MIN_ZOOM = 0.25;
const MAX_ZOOM = 2.8;
const DRAG_THRESHOLD_PX = 5;

const PALETTE = [
  "#6366f1",
  "#f59e0b",
  "#10b981",
  "#ef4444",
  "#3b82f6",
  "#a855f7",
  "#ec4899",
  "#14b8a6",
];

const THEMES: Record<MindMapThemeName, ThemeConfig> = {
  midnight: {
    label: "Midnight",
    canvasBg: "#0f0f1a",
    svgBg: "#0f0f1a",
    gridStroke: "rgba(255,255,255,0.04)",
    panelBg: "rgba(15, 23, 42, 0.9)",
    panelBorder: "rgba(255,255,255,0.12)",
    controlBg: "rgba(255,255,255,0.07)",
    controlBorder: "rgba(255,255,255,0.12)",
    controlText: "#e2e8f0",
    nodeFill: "#17172b",
    nodeText: "#e2e8f0",
    rootText: "#ffffff",
    mutedText: "rgba(226,232,240,0.48)",
    inputBg: "#0f172a",
    accentHighlight: "#ffffff",
    isLight: false,
  },
  glass: {
    label: "Glass",
    canvasBg: "radial-gradient(circle at 20% 20%, #1e1b4b 0%, #0f172a 55%, #020617 100%)",
    svgBg: "#0f172a",
    gridStroke: "rgba(148,163,184,0.08)",
    panelBg: "rgba(30, 41, 59, 0.65)",
    panelBorder: "rgba(255,255,255,0.16)",
    controlBg: "rgba(255,255,255,0.09)",
    controlBorder: "rgba(255,255,255,0.18)",
    controlText: "#f1f5f9",
    nodeFill: "rgba(30, 41, 59, 0.72)",
    nodeText: "#f1f5f9",
    rootText: "#ffffff",
    mutedText: "rgba(226,232,240,0.55)",
    inputBg: "rgba(15, 23, 42, 0.85)",
    accentHighlight: "#38bdf8",
    isLight: false,
  },
  paper: {
    label: "Paper",
    canvasBg: "#f8fafc",
    svgBg: "#f8fafc",
    gridStroke: "rgba(15,23,42,0.06)",
    panelBg: "rgba(255, 255, 255, 0.94)",
    panelBorder: "rgba(15,23,42,0.12)",
    controlBg: "rgba(15,23,42,0.05)",
    controlBorder: "rgba(15,23,42,0.12)",
    controlText: "#0f172a",
    nodeFill: "#ffffff",
    nodeText: "#1e293b",
    rootText: "#ffffff",
    mutedText: "rgba(15,23,42,0.5)",
    inputBg: "#ffffff",
    accentHighlight: "#0f172a",
    isLight: true,
  },
  emerald: {
    label: "Emerald",
    canvasBg: "radial-gradient(circle at 80% 15%, #064e3b 0%, #051c17 60%, #03110e 100%)",
    svgBg: "#051c17",
    gridStroke: "rgba(52,211,153,0.06)",
    panelBg: "rgba(6, 36, 29, 0.88)",
    panelBorder: "rgba(52,211,153,0.2)",
    controlBg: "rgba(52,211,153,0.1)",
    controlBorder: "rgba(52,211,153,0.2)",
    controlText: "#ecfdf5",
    nodeFill: "#0a2a22",
    nodeText: "#d1fae5",
    rootText: "#ffffff",
    mutedText: "rgba(167,243,208,0.52)",
    inputBg: "#041b15",
    accentHighlight: "#6ee7b7",
    isLight: false,
  },
};

const NODE_STYLE_OPTIONS: { id: MindMapNodeStyle; label: string }[] = [
  { id: "card", label: "Card" },
  { id: "round", label: "Round" },
  { id: "line", label: "Only Line" },
  { id: "point", label: "Point" },
];

// ─── Tree & Outline Helpers ───────────────────────────────────────────────────

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `node-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function findNode(root: MindMapNode, id: string): MindMapNode | null {
  if (root.id === id) return root;
  for (const child of root.children ?? []) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

function findParent(root: MindMapNode, targetId: string): MindMapNode | null {
  for (const child of root.children ?? []) {
    if (child.id === targetId) return root;
    const found = findParent(child, targetId);
    if (found) return found;
  }
  return null;
}

function collectSubtreeIds(node: MindMapNode, out = new Set<string>()): Set<string> {
  out.add(node.id);
  for (const child of node.children ?? []) {
    collectSubtreeIds(child, out);
  }
  return out;
}

function isDescendant(root: MindMapNode, ancestorId: string, targetId: string): boolean {
  const ancestor = findNode(root, ancestorId);
  if (!ancestor) return false;
  return collectSubtreeIds(ancestor).has(targetId);
}

function countDescendants(node: MindMapNode): number {
  if (!node.children || node.children.length === 0) return 0;
  return node.children.reduce((sum, c) => sum + 1 + countDescendants(c), 0);
}

function buildChildCountMap(node: MindMapNode, map = new Map<string, number>()): Map<string, number> {
  map.set(node.id, countDescendants(node));
  for (const child of node.children ?? []) {
    buildChildCountMap(child, map);
  }
  return map;
}

function updateNode(
  node: MindMapNode,
  nodeId: string,
  updater: (n: MindMapNode) => MindMapNode
): MindMapNode {
  if (node.id === nodeId) return updater(node);
  if (!node.children || node.children.length === 0) return node;

  let changed = false;
  const nextChildren = node.children.map((child) => {
    const nextChild = updateNode(child, nodeId, updater);
    if (nextChild !== child) changed = true;
    return nextChild;
  });

  return changed ? { ...node, children: nextChildren } : node;
}

function addChildNode(node: MindMapNode, parentId: string, child: MindMapNode): MindMapNode {
  return updateNode(node, parentId, (target) => ({
    ...target,
    children: [...(target.children ?? []), child],
  }));
}

function removeNode(node: MindMapNode, targetId: string): MindMapNode {
  if (!node.children || node.children.length === 0) return node;
  let changed = false;
  const nextChildren: MindMapNode[] = [];

  for (const child of node.children) {
    if (child.id === targetId) {
      changed = true;
      continue;
    }
    const updated = removeNode(child, targetId);
    if (updated !== child) changed = true;
    nextChildren.push(updated);
  }

  return changed ? { ...node, children: nextChildren } : node;
}

function insertSiblingAfter(
  root: MindMapNode,
  targetId: string,
  newNode: MindMapNode
): MindMapNode {
  if (!root.children || root.children.length === 0) return root;
  const idx = root.children.findIndex((c) => c.id === targetId);
  if (idx !== -1) {
    const next = [...root.children];
    next.splice(idx + 1, 0, newNode);
    return { ...root, children: next };
  }
  let changed = false;
  const nextChildren = root.children.map((c) => {
    const updated = insertSiblingAfter(c, targetId, newNode);
    if (updated !== c) changed = true;
    return updated;
  });
  return changed ? { ...root, children: nextChildren } : root;
}

function indentNode(root: MindMapNode, targetId: string): MindMapNode {
  if (!root.children || root.children.length === 0) return root;
  const idx = root.children.findIndex((c) => c.id === targetId);
  if (idx > 0) {
    const moving = root.children[idx];
    const prevSibling = root.children[idx - 1];
    const updatedPrev: MindMapNode = {
      ...prevSibling,
      children: [...(prevSibling.children ?? []), moving],
    };
    const nextChildren = root.children
      .filter((_, i) => i !== idx)
      .map((c, i) => (i === idx - 1 ? updatedPrev : c));
    return { ...root, children: nextChildren };
  }
  if (idx === 0) return root;
  let changed = false;
  const nextChildren = root.children.map((c) => {
    const updated = indentNode(c, targetId);
    if (updated !== c) changed = true;
    return updated;
  });
  return changed ? { ...root, children: nextChildren } : root;
}

function outdentNode(root: MindMapNode, targetId: string): MindMapNode {
  const parent = findParent(root, targetId);
  if (!parent || parent.id === root.id) return root;
  const moving = findNode(root, targetId);
  if (!moving) return root;
  const withoutTarget = removeNode(root, targetId);
  return insertSiblingAfter(withoutTarget, parent.id, moving);
}

function reparentNode(
  root: MindMapNode,
  nodeId: string,
  newParentId: string
): MindMapNode {
  if (nodeId === root.id || nodeId === newParentId) return root;
  if (isDescendant(root, nodeId, newParentId)) return root;
  const movingNode = findNode(root, nodeId);
  if (!movingNode) return root;
  const currentParent = findParent(root, nodeId);
  if (currentParent?.id === newParentId) return root;
  const withoutNode = removeNode(root, nodeId);
  return addChildNode(withoutNode, newParentId, movingNode);
}

function flattenSlides(
  node: MindMapNode,
  path: MindMapNode[] = []
): { node: MindMapNode; path: MindMapNode[] }[] {
  const nextPath = [...path, node];
  return [
    { node, path: nextPath },
    ...(node.children ?? []).flatMap((child) => flattenSlides(child, nextPath)),
  ];
}

function flattenListItems(
  node: MindMapNode,
  collapsed: Set<string>,
  depth = 0,
  colorIdx = 0
): FlatListItem[] {
  const color = node.color ?? PALETTE[colorIdx % PALETTE.length];
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const current: FlatListItem = {
    node,
    depth,
    color,
    hasChildren,
    isRoot: depth === 0,
  };
  if (collapsed.has(node.id) || !hasChildren) return [current];
  return [
    current,
    ...(node.children ?? []).flatMap((child, i) =>
      flattenListItems(child, collapsed, depth + 1, depth === 0 ? i : colorIdx)
    ),
  ];
}

function treeToMarkdown(node: MindMapNode, depth = 0): string {
  const prefix = "  ".repeat(depth) + "- ";
  const line = `${prefix}${node.label}`;
  const childrenLines = (node.children ?? []).map((c) => treeToMarkdown(c, depth + 1));
  return [line, ...childrenLines].join("\n");
}

function markdownToTree(raw: string, fallbackRoot: MindMapNode): MindMapNode {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => {
      const match = /^(\s*)(?:[-*•]\s+)?(.*)$/.exec(line);
      if (!match) return null;
      const indent = match[1].replaceAll("\t", "  ").length;
      const label = match[2].trim();
      if (!label) return null;
      return { level: Math.floor(indent / 2), label };
    })
    .filter((x): x is { level: number; label: string } => x !== null);

  if (lines.length === 0) return fallbackRoot;

  const existingPool = new Map<string, MindMapNode[]>();
  const indexExisting = (n: MindMapNode) => {
    const list = existingPool.get(n.label) ?? [];
    list.push(n);
    existingPool.set(n.label, list);
    n.children?.forEach(indexExisting);
  };
  indexExisting(fallbackRoot);

  const makeNode = (label: string, isRoot = false): MindMapNode => {
    if (isRoot) {
      return {
        id: fallbackRoot.id,
        label,
        color: fallbackRoot.color,
        note: fallbackRoot.note,
        children: [],
      };
    }
    const pool = existingPool.get(label);
    const reused = pool?.shift();
    return {
      id: reused?.id ?? createId(),
      label,
      color: reused?.color,
      note: reused?.note,
      children: [],
    };
  };

  const rootNode = makeNode(lines[0].label, true);
  const stack: { level: number; node: MindMapNode }[] = [
    { level: lines[0].level, node: rootNode },
  ];

  for (let i = 1; i < lines.length; i++) {
    const item = lines[i];
    const newNode = makeNode(item.label, false);
    while (stack.length > 1 && stack[stack.length - 1].level >= item.level) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].node;
    parent.children = [...(parent.children ?? []), newNode];
    stack.push({ level: item.level, node: newNode });
  }

  return rootNode;
}

// ─── Layout & Geometry ────────────────────────────────────────────────────────

function subtreeHeight(node: MindMapNode): number {
  if (!node.children || node.children.length === 0) return NODE_H + V_GAP;
  return node.children.reduce((s, c) => s + subtreeHeight(c), 0);
}

function layoutTree(
  node: MindMapNode,
  baseX: number,
  baseY: number,
  colorIdx: number,
  depth: number,
  offsets: Record<string, Offset>,
  dragState: DragState | null
): LayoutNode {
  const color = node.color ?? PALETTE[colorIdx % PALETTE.length];
  const saved = offsets[node.id] ?? { dx: 0, dy: 0 };

  let liveDx = 0;
  let liveDy = 0;
  if (dragState?.moved) {
    if (
      dragState.nodeId === node.id ||
      (dragState.dragSubtree && dragState.subtreeIds.has(node.id))
    ) {
      liveDx = dragState.deltaWorldX;
      liveDy = dragState.deltaWorldY;
    }
  }

  const children: LayoutNode[] = [];
  if (node.children && node.children.length > 0) {
    const totalH = node.children.reduce((s, c) => s + subtreeHeight(c), 0) - V_GAP;
    let cy = baseY - totalH / 2;
    node.children.forEach((child, i) => {
      const sh = subtreeHeight(child);
      const childLayout = layoutTree(
        child,
        baseX + NODE_W + H_GAP,
        cy + sh / 2,
        depth === 0 ? i : colorIdx,
        depth + 1,
        offsets,
        dragState
      );
      children.push(childLayout);
      cy += sh;
    });
  }

  return {
    node,
    baseX,
    baseY,
    x: baseX + saved.dx + liveDx,
    y: baseY + saved.dy + liveDy,
    color,
    children,
  };
}

function collectNodes(layout: LayoutNode): LayoutNode[] {
  return [layout, ...layout.children.flatMap(collectNodes)];
}

function collectEdges(layout: LayoutNode): { from: LayoutNode; to: LayoutNode }[] {
  return layout.children.flatMap((child) => [
    { from: layout, to: child },
    ...collectEdges(child),
  ]);
}

function getBounds(nodes: LayoutNode[]) {
  if (nodes.length === 0) return { minX: 0, maxX: NODE_W, minY: 0, maxY: NODE_H };
  const xs = nodes.flatMap((n) => [n.x, n.x + NODE_W]);
  const ys = nodes.flatMap((n) => [n.y - 12, n.y + NODE_H + 8]);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

function computeFitCamera(
  bounds: { minX: number; maxX: number; minY: number; maxY: number },
  width: number,
  height: number,
  screenPad = 64
): Camera {
  const contentW = Math.max(1, bounds.maxX - bounds.minX);
  const contentH = Math.max(1, bounds.maxY - bounds.minY);
  const fitZoom = Math.min(
    (width - screenPad * 2) / contentW,
    (height - screenPad * 2) / contentH
  );
  const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, fitZoom));
  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;

  return {
    zoom,
    x: width / 2 - centerX * zoom,
    y: height / 2 - centerY * zoom,
  };
}

/** Style-aware smooth bezier connector */
function smartEdgePath(
  from: LayoutNode,
  to: LayoutNode,
  nodeStyle: MindMapNodeStyle
): string {
  // Point style: connect directly dot-to-dot
  if (nodeStyle === "point") {
    const x1 = from.x + NODE_W / 2;
    const y1 = from.y + NODE_H - 12;
    const x2 = to.x + NODE_W / 2;
    const y2 = to.y + NODE_H - 12;
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
  }

  // Only Line style: anchor right onto the bottom horizontal underline
  if (nodeStyle === "line") {
    const lineOffsetY = NODE_H - 6;
    const y1 = from.y + lineOffsetY;
    const y2 = to.y + lineOffsetY;

    if (to.x >= from.x + NODE_W - 12) {
      const x1 = from.x + NODE_W;
      const x2 = to.x;
      const cx = (x1 + x2) / 2;
      return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
    }
    if (to.x + NODE_W <= from.x + 12) {
      const x1 = from.x;
      const x2 = to.x + NODE_W;
      const cx = (x1 + x2) / 2;
      return `M ${x1} ${y1} C ${cx} ${y1} ${cx} ${y2} ${x2} ${y2}`;
    }
    const x1 = from.x + NODE_W / 2;
    const x2 = to.x + NODE_W / 2;
    const cy = (y1 + y2) / 2;
    return `M ${x1} ${y1} C ${x1} ${cy} ${x2} ${cy} ${x2} ${y2}`;
  }

  // Card & Round styles
  const fromCx = from.x + NODE_W / 2;
  const fromCy = from.y + NODE_H / 2;
  const toCx = to.x + NODE_W / 2;
  const toCy = to.y + NODE_H / 2;

  if (to.x >= from.x + NODE_W - 12) {
    const x1 = from.x + NODE_W;
    const x2 = to.x;
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${fromCy} C ${cx} ${fromCy} ${cx} ${toCy} ${x2} ${toCy}`;
  }
  if (to.x + NODE_W <= from.x + 12) {
    const x1 = from.x;
    const x2 = to.x + NODE_W;
    const cx = (x1 + x2) / 2;
    return `M ${x1} ${fromCy} C ${cx} ${fromCy} ${cx} ${toCy} ${x2} ${toCy}`;
  }
  const isBelow = toCy >= fromCy;
  const y1 = isBelow ? from.y + NODE_H : from.y;
  const y2 = isBelow ? to.y : to.y + NODE_H;
  const cy = (y1 + y2) / 2;
  return `M ${fromCx} ${y1} C ${fromCx} ${cy} ${toCx} ${cy} ${toCx} ${y2}`;
}

function escapeXml(str: string): string {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ─── Node SVG Component ───────────────────────────────────────────────────────

interface NodeRectProps {
  layout: LayoutNode;
  nodeStyle: MindMapNodeStyle;
  theme: ThemeConfig;
  isRoot: boolean;
  isCollapsed: boolean;
  hiddenDescendantCount: number;
  hasAnyChildren: boolean;
  isSelected: boolean;
  isEditing: boolean;
  isDraggingThis: boolean;
  isDropTarget: boolean;
  isSearchMatch: boolean;
  isPresenting: boolean;
  isActiveSlide: boolean;
  isInActivePath: boolean;
  enableEditing: boolean;
  enableDragDrop: boolean;
  onMouseDownNode: (e: React.MouseEvent, id: string) => void;
  onDoubleClickNode: (id: string) => void;
  onToggleCollapse: (id: string) => void;
  onAddChild: (id: string) => void;
  onLabelChange: (id: string, nextLabel: string) => void;
  onFinishEdit: () => void;
}

function NodeRect({
  layout,
  nodeStyle,
  theme,
  isRoot,
  isCollapsed,
  hiddenDescendantCount,
  hasAnyChildren,
  isSelected,
  isEditing,
  isDraggingThis,
  isDropTarget,
  isSearchMatch,
  isPresenting,
  isActiveSlide,
  isInActivePath,
  enableEditing,
  enableDragDrop,
  onMouseDownNode,
  onDoubleClickNode,
  onToggleCollapse,
  onAddChild,
  onLabelChange,
  onFinishEdit,
}: Readonly<NodeRectProps>) {
  const dimmed = isPresenting && !isInActivePath;
  const highlighted = isActiveSlide || isSelected || isSearchMatch || isDropTarget;

  const displayLabel =
    layout.node.label.length > 18
      ? layout.node.label.slice(0, 17) + "…"
      : layout.node.label;

  const rx = nodeStyle === "round" ? NODE_H / 2 : isRoot ? 22 : 12;
  const actionAnchorY =
    nodeStyle === "line"
      ? NODE_H - 6
      : nodeStyle === "point"
        ? NODE_H - 12
        : NODE_H / 2;
  const actionAnchorX = nodeStyle === "point" ? NODE_W / 2 + 18 : NODE_W + 10;

  const labelY =
    nodeStyle === "line"
      ? NODE_H - 21
      : nodeStyle === "point"
        ? NODE_H - 30
        : NODE_H / 2;

  const inputY =
    nodeStyle === "line"
      ? 4
      : nodeStyle === "point"
        ? -2
        : (NODE_H - 28) / 2;

  return (
    <g
      transform={`translate(${layout.x}, ${layout.y})`}
      onMouseDown={(e) => {
        if (!isEditing) onMouseDownNode(e, layout.node.id);
        else e.stopPropagation();
      }}
      onDoubleClick={(e) => {
        e.stopPropagation();
        if (!isPresenting && enableEditing) onDoubleClickNode(layout.node.id);
      }}
      style={{
        cursor: isPresenting
          ? "pointer"
          : isDraggingThis
            ? "grabbing"
            : enableDragDrop
              ? "grab"
              : "pointer",
        opacity: dimmed ? 0.16 : isDraggingThis ? 0.88 : 1,
        transition: isDraggingThis ? "none" : "opacity 320ms ease",
      }}
    >
      <title>
        {layout.node.label}
        {layout.node.note ? `\n${layout.node.note}` : ""}
      </title>

      {/* Transparent hit area for reliable dragging in line/point styles */}
      <rect width={NODE_W} height={NODE_H} fill="transparent" />

      {/* ── STYLE: CARD & ROUND ── */}
      {(nodeStyle === "card" || nodeStyle === "round") && (
        <>
          {/* Outer glow */}
          <rect
            x={highlighted ? -6 : -3}
            y={highlighted ? -6 : -3}
            width={NODE_W + (highlighted ? 12 : 6)}
            height={NODE_H + (highlighted ? 12 : 6)}
            rx={rx + (highlighted ? 6 : 3)}
            fill={isDropTarget ? "#22d3ee" : isSearchMatch ? "#facc15" : layout.color}
            opacity={
              isActiveSlide
                ? 0.4
                : isDropTarget
                  ? 0.36
                  : isSelected
                    ? 0.26
                    : theme.isLight
                      ? 0.08
                      : 0.14
            }
            style={{ filter: "blur(8px)", pointerEvents: "none" }}
          />

          {/* Selection / active ring */}
          {(isActiveSlide || isSelected || isSearchMatch) && !isDropTarget && (
            <rect
              x={-4}
              y={-4}
              width={NODE_W + 8}
              height={NODE_H + 8}
              rx={rx + 4}
              fill="none"
              stroke={isSearchMatch ? "#facc15" : theme.accentHighlight}
              strokeWidth={isActiveSlide ? 2.2 : 1.5}
              strokeOpacity={isActiveSlide ? 0.95 : 0.72}
              style={{ pointerEvents: "none" }}
            />
          )}

          {/* Node body */}
          <rect
            width={NODE_W}
            height={NODE_H}
            rx={rx}
            fill={
              isRoot
                ? layout.color
                : nodeStyle === "round"
                  ? `${layout.color}${theme.isLight ? "18" : "24"}`
                  : theme.nodeFill
            }
            stroke={isDropTarget ? "#22d3ee" : layout.color}
            strokeWidth={isRoot ? 0 : isActiveSlide ? 2.4 : nodeStyle === "round" ? 1.8 : 1.5}
          />
        </>
      )}

      {/* ── STYLE: ONLY LINE ── */}
      {nodeStyle === "line" && (
        <>
          {/* Soft glow behind underline when active/selected */}
          {highlighted && (
            <line
              x1={0}
              y1={NODE_H - 6}
              x2={NODE_W}
              y2={NODE_H - 6}
              stroke={isDropTarget ? "#22d3ee" : isSearchMatch ? "#facc15" : layout.color}
              strokeWidth={10}
              strokeLinecap="round"
              opacity={0.35}
              style={{ filter: "blur(5px)", pointerEvents: "none" }}
            />
          )}

          {/* Subtle translucent highlight pill when selected */}
          {(isSelected || isActiveSlide || isSearchMatch) && !isDropTarget && (
            <rect
              x={4}
              y={2}
              width={NODE_W - 8}
              height={NODE_H - 12}
              rx={8}
              fill={isSearchMatch ? "rgba(250,204,21,0.16)" : `${layout.color}20`}
              style={{ pointerEvents: "none" }}
            />
          )}

          {/* Primary underline */}
          <line
            x1={0}
            y1={NODE_H - 6}
            x2={NODE_W}
            y2={NODE_H - 6}
            stroke={isDropTarget ? "#22d3ee" : layout.color}
            strokeWidth={isRoot ? 3.5 : isActiveSlide || isSelected ? 3 : 2.2}
            strokeLinecap="round"
          />

          {/* Tiny start dot on root/active */}
          <circle
            cx={0}
            cy={NODE_H - 6}
            r={isRoot ? 4 : 2.6}
            fill={isDropTarget ? "#22d3ee" : layout.color}
          />
        </>
      )}

      {/* ── STYLE: POINT ── */}
      {nodeStyle === "point" && (
        <>
          {/* Outer pulse/glow halo */}
          <circle
            cx={NODE_W / 2}
            cy={NODE_H - 12}
            r={isRoot ? 15 : highlighted ? 13 : 10}
            fill={isDropTarget ? "#22d3ee" : isSearchMatch ? "#facc15" : layout.color}
            opacity={highlighted ? 0.36 : 0.18}
            style={{ filter: "blur(4px)", pointerEvents: "none" }}
          />

          {/* Selection ring around point */}
          {(isSelected || isActiveSlide || isSearchMatch) && !isDropTarget && (
            <circle
              cx={NODE_W / 2}
              cy={NODE_H - 12}
              r={isRoot ? 12 : 10}
              fill="none"
              stroke={isSearchMatch ? "#facc15" : theme.accentHighlight}
              strokeWidth={1.8}
              strokeOpacity={0.9}
              style={{ pointerEvents: "none" }}
            />
          )}

          {/* Main point circle */}
          <circle
            cx={NODE_W / 2}
            cy={NODE_H - 12}
            r={isRoot ? 8.5 : 6.2}
            fill={isDropTarget ? "#22d3ee" : layout.color}
            stroke={theme.svgBg}
            strokeWidth={2}
          />

          {/* Subtle text backdrop pill so labels stay crisp */}
          <rect
            x={10}
            y={2}
            width={NODE_W - 20}
            height={22}
            rx={11}
            fill={theme.isLight ? "rgba(248,250,252,0.88)" : "rgba(15,23,42,0.72)"}
            stroke={isSelected || isActiveSlide ? layout.color : "transparent"}
            strokeWidth={1}
            style={{ pointerEvents: "none" }}
          />
        </>
      )}

      {/* Drop target dashed ring (works for all styles) */}
      {isDropTarget && (
        <rect
          x={-6}
          y={-6}
          width={NODE_W + 12}
          height={NODE_H + 12}
          rx={rx + 6}
          fill="none"
          stroke="#22d3ee"
          strokeWidth={2}
          strokeDasharray="6 4"
          style={{ pointerEvents: "none" }}
        />
      )}

      {/* Note indicator dot */}
      {layout.node.note && !isEditing && (
        <circle
          cx={nodeStyle === "point" ? NODE_W - 16 : 12}
          cy={nodeStyle === "point" ? 13 : 12}
          r={3}
          fill={isRoot && (nodeStyle === "card" || nodeStyle === "round") ? "#ffffff" : layout.color}
          opacity={0.9}
          style={{ pointerEvents: "none" }}
        />
      )}

      {/* Label or Inline Input */}
      {isEditing ? (
        <foreignObject
          x={8}
          y={inputY}
          width={NODE_W - 16}
          height={28}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <input
            autoFocus
            value={layout.node.label}
            onChange={(e) => onLabelChange(layout.node.id, e.target.value)}
            onBlur={onFinishEdit}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === "Enter" || e.key === "Escape") {
                (e.target as HTMLInputElement).blur();
              }
            }}
            style={{
              width: "100%",
              height: "100%",
              border: `1px solid ${layout.color}`,
              borderRadius: nodeStyle === "round" ? 14 : 8,
              outline: "none",
              background:
                isRoot && (nodeStyle === "card" || nodeStyle === "round")
                  ? "rgba(0,0,0,0.28)"
                  : theme.inputBg,
              color:
                isRoot && (nodeStyle === "card" || nodeStyle === "round")
                  ? "#ffffff"
                  : theme.nodeText,
              fontSize: 12,
              fontWeight: 600,
              textAlign: "center",
              fontFamily: "'DM Sans', sans-serif",
              padding: "0 8px",
              boxSizing: "border-box",
            }}
          />
        </foreignObject>
      ) : (
        <text
          x={NODE_W / 2}
          y={labelY}
          textAnchor="middle"
          dominantBaseline="central"
          fill={
            isRoot && (nodeStyle === "card" || nodeStyle === "round")
              ? theme.rootText
              : theme.nodeText
          }
          fontSize={isRoot ? 13.5 : 12}
          fontWeight={isRoot || isActiveSlide ? 700 : 500}
          fontFamily="'DM Sans', sans-serif"
          style={{ userSelect: "none", pointerEvents: "none" }}
        >
          {displayLabel}
        </text>
      )}

      {/* Drop-to-reparent badge */}
      {isDropTarget && (
        <g transform={`translate(${NODE_W / 2}, -18)`} style={{ pointerEvents: "none" }}>
          <rect x={-48} y={-10} width={96} height={18} rx={9} fill="#0891b2" />
          <text
            x={0}
            y={-1}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            fontSize={9}
            fontWeight={700}
            fontFamily="'DM Sans', sans-serif"
          >
            Drop to reparent
          </text>
        </g>
      )}

      {/* Collapse / Expand Pill */}
      {!isPresenting && hasAnyChildren && !isRoot && (
        <g
          transform={`translate(${actionAnchorX}, ${actionAnchorY})`}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onToggleCollapse(layout.node.id);
          }}
          style={{ cursor: "pointer" }}
        >
          <rect
            x={isCollapsed ? -12 : -8}
            y={-8}
            width={isCollapsed ? 24 : 16}
            height={16}
            rx={8}
            fill={layout.color}
            opacity={0.95}
          >
            <title>{isCollapsed ? `Expand (${hiddenDescendantCount})` : "Collapse"}</title>
          </rect>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fill="#ffffff"
            fontSize={isCollapsed ? 9 : 11}
            fontWeight={700}
            style={{ userSelect: "none", pointerEvents: "none" }}
          >
            {isCollapsed ? `+${hiddenDescendantCount}` : "−"}
          </text>
        </g>
      )}

      {/* Quick Add Child button */}
      {!isPresenting && enableEditing && (isSelected || isRoot) && (
        <g
          transform={`translate(${
            actionAnchorX + (hasAnyChildren && !isRoot ? (isCollapsed ? 24 : 20) : 2)
          }, ${actionAnchorY})`}
          onMouseDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.stopPropagation();
            onAddChild(layout.node.id);
          }}
          style={{ cursor: "pointer" }}
        >
          <circle r={8} fill={theme.nodeFill} stroke={layout.color} strokeWidth={1.6}>
            <title>Add child (Tab)</title>
          </circle>
          <text
            x={0}
            y={0}
            textAnchor="middle"
            dominantBaseline="central"
            fill={theme.nodeText}
            fontSize={11}
            fontWeight={700}
            style={{ userSelect: "none", pointerEvents: "none" }}
          >
            +
          </text>
        </g>
      )}
    </g>
  );
}

// ─── Document List Editor Sub-Component ───────────────────────────────────────

interface ListEditorProps {
  treeData: MindMapNode;
  collapsed: Set<string>;
  selectedId: string | null;
  theme: ThemeConfig;
  enableEditing: boolean;
  fullWidth: boolean;
  onSelect: (id: string) => void;
  onToggleCollapse: (id: string) => void;
  onLabelChange: (id: string, label: string) => void;
  onNoteChange: (id: string, note: string) => void;
  onAddChild: (parentId: string, focusInList?: boolean) => string | void;
  onInsertSiblingAfter: (targetId: string) => string | void;
  onIndent: (targetId: string) => void;
  onOutdent: (targetId: string) => void;
  onDelete: (targetId: string) => void;
  onReplaceTree: (nextTree: MindMapNode) => void;
}

function DocumentListEditor({
  treeData,
  collapsed,
  selectedId,
  theme,
  enableEditing,
  fullWidth,
  onSelect,
  onToggleCollapse,
  onLabelChange,
  onNoteChange,
  onAddChild,
  onInsertSiblingAfter,
  onIndent,
  onOutdent,
  onDelete,
  onReplaceTree,
}: Readonly<ListEditorProps>) {
  const [listSubMode, setListSubMode] = useState<"outline" | "markdown">("outline");
  const [markdownDraft, setMarkdownDraft] = useState(() => treeToMarkdown(treeData));
  const [pendingFocusId, setPendingFocusId] = useState<string | null>(null);
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const items = useMemo(
    () => flattenListItems(treeData, collapsed),
    [treeData, collapsed]
  );

  // Keep markdown draft synced when entering markdown tab or when tree updates externally
  useEffect(() => {
    if (listSubMode === "outline") {
      setMarkdownDraft(treeToMarkdown(treeData));
    }
  }, [treeData, listSubMode]);

  // Focus newly added / navigated row
  useEffect(() => {
    if (!pendingFocusId) return;
    const el = inputRefs.current[pendingFocusId];
    if (el) {
      el.focus();
      const len = el.value.length;
      el.setSelectionRange(len, len);
      setPendingFocusId(null);
    }
  }, [pendingFocusId, items]);

  const handleRowKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    item: FlatListItem,
    rowIndex: number
  ) => {
    if (!enableEditing) return;

    if (e.key === "Enter") {
      e.preventDefault();
      const newId = item.isRoot
        ? onAddChild(item.node.id, true)
        : onInsertSiblingAfter(item.node.id);
      if (newId) setPendingFocusId(newId);
    } else if (e.key === "Tab") {
      e.preventDefault();
      if (item.isRoot) return;
      if (e.shiftKey) onOutdent(item.node.id);
      else onIndent(item.node.id);
      setPendingFocusId(item.node.id);
    } else if (e.key === "Backspace" && item.node.label === "" && !item.isRoot) {
      e.preventDefault();
      const prev = items[rowIndex - 1];
      onDelete(item.node.id);
      if (prev) {
        onSelect(prev.node.id);
        setPendingFocusId(prev.node.id);
      }
    } else if (e.key === "ArrowUp" && rowIndex > 0) {
      e.preventDefault();
      const prev = items[rowIndex - 1];
      onSelect(prev.node.id);
      inputRefs.current[prev.node.id]?.focus();
    } else if (e.key === "ArrowDown" && rowIndex < items.length - 1) {
      e.preventDefault();
      const next = items[rowIndex + 1];
      onSelect(next.node.id);
      inputRefs.current[next.node.id]?.focus();
    }
  };

  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        background: theme.panelBg,
        backdropFilter: "blur(14px)",
        borderRight: fullWidth ? "none" : `1px solid ${theme.panelBorder}`,
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      {/* List Header */}
      <div
        style={{
          padding: "58px 18px 12px 18px",
          borderBottom: `1px solid ${theme.panelBorder}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          flexWrap: "wrap",
        }}
      >
        <div>
          <div style={{ color: theme.controlText, fontWeight: 700, fontSize: 14 }}>
            Document Outline
          </div>
          <div style={{ color: theme.mutedText, fontSize: 11, marginTop: 2 }}>
            Enter: new line · Tab / Shift+Tab: indent · ↑↓ navigate
          </div>
        </div>

        {/* Sub-mode switcher: Interactive Outline vs Raw Markdown Text */}
        <div
          style={{
            display: "inline-flex",
            background: theme.controlBg,
            border: `1px solid ${theme.controlBorder}`,
            borderRadius: 8,
            padding: 2,
          }}
        >
          {(["outline", "markdown"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => {
                if (mode === "markdown") setMarkdownDraft(treeToMarkdown(treeData));
                setListSubMode(mode);
              }}
              style={{
                border: "none",
                borderRadius: 6,
                padding: "4px 10px",
                fontSize: 11,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif",
                background:
                  listSubMode === mode
                    ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                    : "transparent",
                color: listSubMode === mode ? "#ffffff" : theme.mutedText,
              }}
            >
              {mode === "outline" ? "Outline" : "Text / MD"}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      {listSubMode === "outline" ? (
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: fullWidth ? "20px max(24px, calc(50% - 360px))" : "14px 14px 28px 14px",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {items.map((item, idx) => {
            const isSelected = selectedId === item.node.id;
            const isCollapsed = collapsed.has(item.node.id);

            return (
              <div
                key={item.node.id}
                onClick={() => onSelect(item.node.id)}
                style={{
                  paddingLeft: item.depth * 22 + 8,
                  paddingRight: 8,
                  paddingTop: item.isRoot ? 8 : 4,
                  paddingBottom: item.isRoot ? 8 : 4,
                  borderRadius: 8,
                  background: isSelected ? `${item.color}18` : "transparent",
                  borderLeft: item.depth > 0 ? `2px solid ${item.color}35` : "none",
                  marginLeft: item.depth > 0 ? 4 : 0,
                  transition: "background 150ms ease",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {/* Collapse chevron or spacer */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (item.hasChildren && !item.isRoot) onToggleCollapse(item.node.id);
                    }}
                    style={{
                      width: 16,
                      height: 16,
                      border: "none",
                      background: "transparent",
                      color: theme.mutedText,
                      cursor: item.hasChildren && !item.isRoot ? "pointer" : "default",
                      padding: 0,
                      fontSize: 10,
                      opacity: item.hasChildren && !item.isRoot ? 1 : 0,
                      flexShrink: 0,
                    }}
                    title={isCollapsed ? "Expand" : "Collapse"}
                  >
                    {isCollapsed ? "▸" : "▾"}
                  </button>

                  {/* Colored bullet point */}
                  <span
                    style={{
                      width: item.isRoot ? 10 : 7,
                      height: item.isRoot ? 10 : 7,
                      borderRadius: "50%",
                      background: item.color,
                      boxShadow: `0 0 8px ${item.color}88`,
                      flexShrink: 0,
                    }}
                  />

                  {/* Editable document line */}
                  <input
                    ref={(el) => {
                      inputRefs.current[item.node.id] = el;
                    }}
                    readOnly={!enableEditing}
                    value={item.node.label}
                    placeholder="Untitled item..."
                    onFocus={() => onSelect(item.node.id)}
                    onChange={(e) => onLabelChange(item.node.id, e.target.value)}
                    onKeyDown={(e) => handleRowKeyDown(e, item, idx)}
                    style={{
                      flex: 1,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      color: theme.nodeText,
                      fontSize: item.isRoot ? 17 : item.depth === 1 ? 14 : 13,
                      fontWeight: item.isRoot ? 700 : item.depth === 1 ? 600 : 400,
                      fontFamily: "'DM Sans', sans-serif",
                      padding: "2px 0",
                    }}
                  />

                  {/* Row quick actions */}
                  {enableEditing && isSelected && (
                    <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const id = onAddChild(item.node.id, true);
                          if (id) setPendingFocusId(id);
                        }}
                        title="Add child"
                        style={{
                          height: 22,
                          padding: "0 6px",
                          borderRadius: 6,
                          border: `1px solid ${theme.controlBorder}`,
                          background: theme.controlBg,
                          color: theme.controlText,
                          fontSize: 11,
                          cursor: "pointer",
                        }}
                      >
                        + Sub
                      </button>
                      {!item.isRoot && (
                        <>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onOutdent(item.node.id);
                            }}
                            title="Outdent (Shift+Tab)"
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              border: `1px solid ${theme.controlBorder}`,
                              background: theme.controlBg,
                              color: theme.controlText,
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            ←
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onIndent(item.node.id);
                            }}
                            title="Indent (Tab)"
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              border: `1px solid ${theme.controlBorder}`,
                              background: theme.controlBg,
                              color: theme.controlText,
                              fontSize: 11,
                              cursor: "pointer",
                            }}
                          >
                            →
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onDelete(item.node.id);
                            }}
                            title="Delete item"
                            style={{
                              width: 22,
                              height: 22,
                              borderRadius: 6,
                              border: "1px solid rgba(239,68,68,0.35)",
                              background: "rgba(239,68,68,0.1)",
                              color: "#f87171",
                              fontSize: 12,
                              cursor: "pointer",
                            }}
                          >
                            ×
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* Inline note preview / editor for selected item */}
                {(isSelected || item.node.note) && (
                  <div style={{ paddingLeft: 32, marginTop: 2 }}>
                    <input
                      readOnly={!enableEditing}
                      value={item.node.note ?? ""}
                      placeholder="Add note..."
                      onChange={(e) => onNoteChange(item.node.id, e.target.value)}
                      style={{
                        width: "100%",
                        background: "transparent",
                        border: "none",
                        outline: "none",
                        color: theme.mutedText,
                        fontSize: 11.5,
                        fontStyle: "italic",
                        fontFamily: "'DM Sans', sans-serif",
                      }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* Raw Markdown / Indented List Editor */
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            padding: fullWidth ? "18px max(24px, calc(50% - 360px))" : 14,
            gap: 10,
          }}
        >
          <textarea
            readOnly={!enableEditing}
            value={markdownDraft}
            onChange={(e) => {
              const nextVal = e.target.value;
              setMarkdownDraft(nextVal);
              onReplaceTree(markdownToTree(nextVal, treeData));
            }}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                const el = e.currentTarget;
                const start = el.selectionStart;
                const end = el.selectionEnd;
                const nextVal =
                  markdownDraft.slice(0, start) + "  " + markdownDraft.slice(end);
                setMarkdownDraft(nextVal);
                onReplaceTree(markdownToTree(nextVal, treeData));
                requestAnimationFrame(() => {
                  el.selectionStart = el.selectionEnd = start + 2;
                });
              }
            }}
            spellCheck={false}
            style={{
              flex: 1,
              width: "100%",
              boxSizing: "border-box",
              resize: "none",
              borderRadius: 10,
              padding: 14,
              background: theme.inputBg,
              border: `1px solid ${theme.panelBorder}`,
              color: theme.nodeText,
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              fontSize: 13,
              lineHeight: 1.65,
              outline: "none",
            }}
          />
          <div style={{ fontSize: 11, color: theme.mutedText }}>
            Use 2 spaces or Tab to nest items. Changes sync to the mind map automatically.
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function MindMap({
  data,
  width = "100%",
  height,
  autoFit = true,
  enableFullscreen = true,
  enableEditing = true,
  enableDragDrop = true,
  enablePresenter = true,
  showMiniMap = true,
  defaultViewMode = "map",
  defaultNodeStyle = "card",
  defaultTheme = "midnight",
  onDataChange,
}: Readonly<MindMapProps>) {
  // Data & History
  const [treeData, setTreeData] = useState<MindMapNode>(data);
  const [nodeOffsets, setNodeOffsets] = useState<Record<string, Offset>>({});
  const [past, setPast] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);

  // Appearance & View Mode
  const [viewMode, setViewMode] = useState<MindMapViewMode>(defaultViewMode);
  const [nodeStyle, setNodeStyle] = useState<MindMapNodeStyle>(defaultNodeStyle);
  const [themeName, setThemeName] = useState<MindMapThemeName>(defaultTheme);
  const [styleMenuOpen, setStyleMenuOpen] = useState(false);

  // Interaction States
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(data.id);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [isPanning, setIsPanning] = useState(false);

  // Camera & Viewport
  const [camera, setCamera] = useState<Camera>({ x: 0, y: 0, zoom: 1 });
  const [animateCamera, setAnimateCamera] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [miniMapVisible, setMiniMapVisible] = useState(showMiniMap);
  const [viewport, setViewport] = useState({ width: 0, height: 0 });
  const [containerSize, setContainerSize] = useState({
    width: typeof width === "number" ? width : 0,
    height: typeof height === "number" ? height : 0,
  });

  // Search
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Presenter Mode
  const [isPresenting, setIsPresenting] = useState(false);
  const [presentIndex, setPresentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [presenterOverview, setPresenterOverview] = useState(false);

  // Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const lastPanPos = useRef({ x: 0, y: 0 });
  const hasMountedFit = useRef(false);
  const previousMapSize = useRef({ width: 0, height: 0 });

  const theme = THEMES[themeName];
  const totalWidth = isFullscreen ? viewport.width : containerSize.width;
  const totalHeight = isFullscreen ? viewport.height : containerSize.height;
  const effectiveViewMode: MindMapViewMode = isPresenting ? "map" : viewMode;
  const splitListWidth =
    effectiveViewMode === "split" ? Math.min(390, Math.max(280, Math.floor(totalWidth * 0.35))) : 0;
  const mapWidth = effectiveViewMode === "list" ? 0 : totalWidth - splitListWidth;
  const mapHeight = totalHeight;

  // Derived Trees & Layout
  const childCountMap = useMemo(() => buildChildCountMap(treeData), [treeData]);

  const displayedTree = useMemo(() => {
    if (isPresenting) return treeData;
    const filter = (node: MindMapNode): MindMapNode => {
      if (collapsed.has(node.id)) return { ...node, children: [] };
      return { ...node, children: node.children?.map(filter) };
    };
    return filter(treeData);
  }, [treeData, collapsed, isPresenting]);

  const layout = useMemo(
    () => layoutTree(displayedTree, 0, 0, 0, 0, nodeOffsets, dragState),
    [displayedTree, nodeOffsets, dragState]
  );

  const allNodes = useMemo(() => collectNodes(layout), [layout]);
  const allEdges = useMemo(() => collectEdges(layout), [layout]);
  const bounds = useMemo(() => getBounds(allNodes), [allNodes]);

  const layoutById = useMemo(() => {
    const map = new Map<string, LayoutNode>();
    for (const n of allNodes) map.set(n.node.id, n);
    return map;
  }, [allNodes]);

  // Presenter Slides
  const slides = useMemo(() => flattenSlides(treeData), [treeData]);
  const safePresentIndex = Math.min(presentIndex, Math.max(0, slides.length - 1));
  const activeSlide = isPresenting ? slides[safePresentIndex] : null;
  const activePathIds = useMemo(
    () => new Set(activeSlide ? activeSlide.path.map((n) => n.id) : []),
    [activeSlide]
  );

  // Search Matches
  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return new Set<string>();
    return new Set(
      allNodes
        .filter(
          (ln) =>
            ln.node.label.toLowerCase().includes(q) ||
            (ln.node.note?.toLowerCase().includes(q) ?? false)
        )
        .map((ln) => ln.node.id)
    );
  }, [allNodes, searchQuery]);

  const hasCustomLayout = Object.keys(nodeOffsets).length > 0;
  const selectedNode = selectedId ? findNode(treeData, selectedId) : null;

  // ─── History & Mutations ────────────────────────────────────────────────────

  const commitChange = useCallback(
    (nextTree: MindMapNode, nextOffsets: Record<string, Offset> = nodeOffsets) => {
      setPast((prev) => [...prev.slice(-39), { tree: treeData, offsets: nodeOffsets }]);
      setFuture([]);
      setTreeData(nextTree);
      setNodeOffsets(nextOffsets);
      if (nextTree !== treeData) onDataChange?.(nextTree);
    },
    [treeData, nodeOffsets, onDataChange]
  );

  const undo = useCallback(() => {
    setPast((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setFuture((f) => [{ tree: treeData, offsets: nodeOffsets }, ...f]);
      setTreeData(previous.tree);
      setNodeOffsets(previous.offsets);
      onDataChange?.(previous.tree);
      return prev.slice(0, -1);
    });
  }, [treeData, nodeOffsets, onDataChange]);

  const redo = useCallback(() => {
    setFuture((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setPast((p) => [...p, { tree: treeData, offsets: nodeOffsets }]);
      setTreeData(next.tree);
      setNodeOffsets(next.offsets);
      onDataChange?.(next.tree);
      return prev.slice(1);
    });
  }, [treeData, nodeOffsets, onDataChange]);

  const resetCustomLayout = useCallback(() => {
    if (!hasCustomLayout) return;
    commitChange(treeData, {});
  }, [commitChange, hasCustomLayout, treeData]);

  // ─── Camera Helpers ─────────────────────────────────────────────────────────

  const fitToScreen = useCallback(
    (animated = true) => {
      if (mapWidth <= 0) return;
      setAnimateCamera(animated);
      setCamera(computeFitCamera(bounds, mapWidth, mapHeight));
    },
    [bounds, mapHeight, mapWidth]
  );

  const focusNode = useCallback(
    (nodeId: string, targetZoom = 1.35) => {
      if (mapWidth <= 0) return;
      const target = layoutById.get(nodeId);
      if (!target) return;
      const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, targetZoom));
      setAnimateCamera(true);
      setCamera({
        zoom,
        x: mapWidth / 2 - (target.x + NODE_W / 2) * zoom,
        y: mapHeight / 2 - (target.y + NODE_H / 2) * zoom,
      });
    },
    [layoutById, mapHeight, mapWidth]
  );

  // ─── Node Actions ───────────────────────────────────────────────────────────

  const toggleCollapse = useCallback((id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleLabelChange = useCallback(
    (nodeId: string, nextLabel: string) => {
      setTreeData((prev) => {
        const nextTree = updateNode(prev, nodeId, (n) => ({ ...n, label: nextLabel }));
        if (nextTree !== prev) onDataChange?.(nextTree);
        return nextTree;
      });
    },
    [onDataChange]
  );

  const handleNoteChange = useCallback(
    (nodeId: string, nextNote: string) => {
      setTreeData((prev) => {
        const nextTree = updateNode(prev, nodeId, (n) => ({ ...n, note: nextNote }));
        if (nextTree !== prev) onDataChange?.(nextTree);
        return nextTree;
      });
    },
    [onDataChange]
  );

  const handleColorChange = useCallback(
    (nodeId: string, color?: string) => {
      commitChange(updateNode(treeData, nodeId, (n) => ({ ...n, color })));
    },
    [commitChange, treeData]
  );

  const handleAddChild = useCallback(
    (parentId: string, focusInList = false): string | void => {
      if (!enableEditing) return;
      const newId = createId();
      const newNode: MindMapNode = {
        id: newId,
        label: focusInList ? "" : "New Node",
        children: [],
      };
      setCollapsed((prev) => {
        if (!prev.has(parentId)) return prev;
        const next = new Set(prev);
        next.delete(parentId);
        return next;
      });
      commitChange(addChildNode(treeData, parentId, newNode));
      setSelectedId(newId);
      if (!focusInList) setEditingId(newId);
      return newId;
    },
    [commitChange, enableEditing, treeData]
  );

  const handleInsertSiblingAfter = useCallback(
    (targetId: string): string | void => {
      if (!enableEditing || targetId === treeData.id) return;
      const newId = createId();
      const newNode: MindMapNode = { id: newId, label: "", children: [] };
      commitChange(insertSiblingAfter(treeData, targetId, newNode));
      setSelectedId(newId);
      return newId;
    },
    [commitChange, enableEditing, treeData]
  );

  const handleIndent = useCallback(
    (targetId: string) => {
      if (!enableEditing) return;
      const next = indentNode(treeData, targetId);
      if (next !== treeData) commitChange(next);
    },
    [commitChange, enableEditing, treeData]
  );

  const handleOutdent = useCallback(
    (targetId: string) => {
      if (!enableEditing) return;
      const next = outdentNode(treeData, targetId);
      if (next !== treeData) commitChange(next);
    },
    [commitChange, enableEditing, treeData]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      if (!enableEditing || nodeId === treeData.id) return;
      const parent = findParent(treeData, nodeId);
      const nextTree = removeNode(treeData, nodeId);
      const nextOffsets = { ...nodeOffsets };
      const nodeToRemove = findNode(treeData, nodeId);
      if (nodeToRemove) {
        for (const id of collectSubtreeIds(nodeToRemove)) {
          delete nextOffsets[id];
        }
      }
      commitChange(nextTree, nextOffsets);
      setSelectedId(parent?.id ?? treeData.id);
      setEditingId(null);
    },
    [commitChange, enableEditing, nodeOffsets, treeData]
  );

  // ─── Presenter Mode Controls ────────────────────────────────────────────────

  const startPresenter = useCallback(() => {
    if (!enablePresenter) return;
    setEditingId(null);
    setDragState(null);
    setStyleMenuOpen(false);
    setIsAutoPlaying(false);
    setPresenterOverview(false);
    const startIdx = selectedId
      ? Math.max(0, slides.findIndex((s) => s.node.id === selectedId))
      : 0;
    setPresentIndex(startIdx);
    setIsPresenting(true);
  }, [enablePresenter, selectedId, slides]);

  const exitPresenter = useCallback(() => {
    setIsPresenting(false);
    setIsAutoPlaying(false);
    setPresenterOverview(false);
    setTimeout(() => fitToScreen(true), 20);
  }, [fitToScreen]);

  const nextSlide = useCallback(() => {
    setPresenterOverview(false);
    setPresentIndex((idx) => (idx + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setPresenterOverview(false);
    setPresentIndex((idx) => (idx - 1 + slides.length) % slides.length);
  }, [slides.length]);

  useEffect(() => {
    if (!isPresenting) return;
    if (presenterOverview) {
      fitToScreen(true);
      return;
    }
    const current = slides[safePresentIndex];
    if (current) {
      setSelectedId(current.node.id);
      focusNode(current.node.id, 1.38);
    }
  }, [isPresenting, presenterOverview, safePresentIndex, slides, focusNode, fitToScreen]);

  useEffect(() => {
    if (!isPresenting || !isAutoPlaying) return;
    const timer = globalThis.setInterval(() => {
      setPresenterOverview(false);
      setPresentIndex((idx) => {
        if (idx >= slides.length - 1) {
          setIsAutoPlaying(false);
          return idx;
        }
        return idx + 1;
      });
    }, 3200);
    return () => globalThis.clearInterval(timer);
  }, [isPresenting, isAutoPlaying, slides.length]);

  // ─── Drag & Drop + Panning ──────────────────────────────────────────────────

  const clientToWorld = useCallback(
    (clientX: number, clientY: number) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return { wx: 0, wy: 0 };
      const sx = clientX - rect.left;
      const sy = clientY - rect.top;
      return {
        wx: (sx - camera.x) / camera.zoom,
        wy: (sy - camera.y) / camera.zoom,
      };
    },
    [camera]
  );

  const handleNodeMouseDown = useCallback(
    (e: React.MouseEvent, nodeId: string) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      setStyleMenuOpen(false);

      if (isPresenting) {
        const idx = slides.findIndex((s) => s.node.id === nodeId);
        if (idx >= 0) {
          setPresenterOverview(false);
          setPresentIndex(idx);
        }
        return;
      }

      setSelectedId(nodeId);
      if (!enableDragDrop) return;

      const nodeObj = findNode(treeData, nodeId);
      const subtreeIds = nodeObj ? collectSubtreeIds(nodeObj) : new Set([nodeId]);

      setAnimateCamera(false);
      setDragState({
        nodeId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        moved: false,
        deltaWorldX: 0,
        deltaWorldY: 0,
        dragSubtree: e.shiftKey,
        subtreeIds,
        dropTargetId: null,
      });
    },
    [enableDragDrop, isPresenting, slides, treeData]
  );

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setEditingId(null);
    setStyleMenuOpen(false);
    setAnimateCamera(false);
    setIsPanning(true);
    lastPanPos.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleCanvasMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (dragState) {
        const dxScreen = e.clientX - dragState.startClientX;
        const dyScreen = e.clientY - dragState.startClientY;
        const moved =
          dragState.moved || Math.hypot(dxScreen, dyScreen) >= DRAG_THRESHOLD_PX;
        const deltaWorldX = dxScreen / camera.zoom;
        const deltaWorldY = dyScreen / camera.zoom;

        let dropTargetId: string | null = null;
        if (moved && enableEditing && dragState.nodeId !== treeData.id && !e.shiftKey) {
          const { wx, wy } = clientToWorld(e.clientX, e.clientY);
          for (const candidate of allNodes) {
            if (dragState.subtreeIds.has(candidate.node.id)) continue;
            if (
              wx >= candidate.x - 8 &&
              wx <= candidate.x + NODE_W + 8 &&
              wy >= candidate.y - 8 &&
              wy <= candidate.y + NODE_H + 8
            ) {
              dropTargetId = candidate.node.id;
              break;
            }
          }
        }

        setDragState((prev) =>
          prev
            ? {
                ...prev,
                moved,
                deltaWorldX,
                deltaWorldY,
                dragSubtree: e.shiftKey || prev.dragSubtree,
                dropTargetId,
              }
            : null
        );
        return;
      }

      if (isPanning) {
        const dx = e.clientX - lastPanPos.current.x;
        const dy = e.clientY - lastPanPos.current.y;
        lastPanPos.current = { x: e.clientX, y: e.clientY };
        setCamera((c) => ({ ...c, x: c.x + dx, y: c.y + dy }));
      }
    },
    [allNodes, camera.zoom, clientToWorld, dragState, enableEditing, isPanning, treeData.id]
  );

  const handleCanvasMouseUp = useCallback(() => {
    if (dragState) {
      if (dragState.moved) {
        if (dragState.dropTargetId) {
          const nextTree = reparentNode(treeData, dragState.nodeId, dragState.dropTargetId);
          const nextOffsets = { ...nodeOffsets };
          delete nextOffsets[dragState.nodeId];
          setCollapsed((prev) => {
            if (!prev.has(dragState.dropTargetId!)) return prev;
            const next = new Set(prev);
            next.delete(dragState.dropTargetId!);
            return next;
          });
          commitChange(nextTree, nextOffsets);
        } else {
          const nextOffsets = { ...nodeOffsets };
          const idsToMove = dragState.dragSubtree
            ? Array.from(dragState.subtreeIds)
            : [dragState.nodeId];
          for (const id of idsToMove) {
            const cur = nextOffsets[id] ?? { dx: 0, dy: 0 };
            nextOffsets[id] = {
              dx: cur.dx + dragState.deltaWorldX,
              dy: cur.dy + dragState.deltaWorldY,
            };
          }
          commitChange(treeData, nextOffsets);
        }
      }
      setDragState(null);
    }
    if (isPanning) setIsPanning(false);
  }, [commitChange, dragState, isPanning, nodeOffsets, treeData]);

  // ─── Cursor-Anchored Non-Passive Wheel Zoom ─────────────────────────────────

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      setAnimateCamera(false);
      setCamera((prev) => {
        const zoomFactor = Math.exp(-e.deltaY * 0.0014);
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, prev.zoom * zoomFactor));
        const ratio = nextZoom / prev.zoom;
        return {
          zoom: nextZoom,
          x: mx - (mx - prev.x) * ratio,
          y: my - (my - prev.y) * ratio,
        };
      });
    };

    svg.addEventListener("wheel", handleWheel, { passive: false });
    return () => svg.removeEventListener("wheel", handleWheel);
  }, [effectiveViewMode]);

  // ─── Export (Theme & Style Aware SVG + JSON) ────────────────────────────────

  const exportSVG = useCallback(() => {
    const pad = 48;
    const vw = Math.max(200, bounds.maxX - bounds.minX + pad * 2);
    const vh = Math.max(200, bounds.maxY - bounds.minY + pad * 2);
    const ox = bounds.minX - pad;
    const oy = bounds.minY - pad;

    const edgesMarkup = allEdges
      .map(
        ({ from, to }) =>
          `<path d="${smartEdgePath(from, to, nodeStyle)}" fill="none" stroke="${to.color}" stroke-width="1.8" stroke-opacity="0.65" />`
      )
      .join("\n");

    const nodesMarkup = allNodes
      .map((ln) => {
        const isRoot = ln.node.id === treeData.id;
        const label = escapeXml(ln.node.label);

        if (nodeStyle === "line") {
          return `
            <g transform="translate(${ln.x}, ${ln.y})">
              <line x1="0" y1="${NODE_H - 6}" x2="${NODE_W}" y2="${NODE_H - 6}" stroke="${ln.color}" stroke-width="${isRoot ? 3.5 : 2.2}" stroke-linecap="round" />
              <circle cx="0" cy="${NODE_H - 6}" r="${isRoot ? 4 : 2.5}" fill="${ln.color}" />
              <text x="${NODE_W / 2}" y="${NODE_H - 21}" text-anchor="middle" dominant-baseline="central" fill="${theme.nodeText}" font-size="${isRoot ? 13.5 : 12}" font-weight="${isRoot ? 700 : 500}" font-family="sans-serif">${label}</text>
            </g>`;
        }

        if (nodeStyle === "point") {
          return `
            <g transform="translate(${ln.x}, ${ln.y})">
              <circle cx="${NODE_W / 2}" cy="${NODE_H - 12}" r="${isRoot ? 8.5 : 6.2}" fill="${ln.color}" stroke="${theme.svgBg}" stroke-width="2" />
              <text x="${NODE_W / 2}" y="${NODE_H - 30}" text-anchor="middle" dominant-baseline="central" fill="${theme.nodeText}" font-size="${isRoot ? 13.5 : 12}" font-weight="${isRoot ? 700 : 500}" font-family="sans-serif">${label}</text>
            </g>`;
        }

        const rx = nodeStyle === "round" ? NODE_H / 2 : isRoot ? 22 : 12;
        const fill = isRoot
          ? ln.color
          : nodeStyle === "round"
            ? `${ln.color}22`
            : theme.nodeFill;

        return `
          <g transform="translate(${ln.x}, ${ln.y})">
            <rect width="${NODE_W}" height="${NODE_H}" rx="${rx}" fill="${fill}" stroke="${ln.color}" stroke-width="${isRoot ? 0 : 1.6}" />
            <text x="${NODE_W / 2}" y="${NODE_H / 2}" text-anchor="middle" dominant-baseline="central" fill="${isRoot ? theme.rootText : theme.nodeText}" font-size="${isRoot ? 13 : 12}" font-weight="${isRoot ? 700 : 500}" font-family="sans-serif">${label}</text>
          </g>`;
      })
      .join("\n");

    const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="${ox} ${oy} ${vw} ${vh}" width="${vw}" height="${vh}">
  <rect x="${ox}" y="${oy}" width="${vw}" height="${vh}" fill="${theme.svgBg}" />
  ${edgesMarkup}
  ${nodesMarkup}
</svg>`;

    const blob = new Blob([svgContent], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${treeData.label.toLowerCase().replaceAll(/\s+/g, "-") || "mindmap"}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [allEdges, allNodes, bounds, nodeStyle, theme, treeData.id, treeData.label]);

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(treeData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${treeData.label.toLowerCase().replaceAll(/\s+/g, "-") || "mindmap"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [treeData]);

  // ─── Fullscreen & Resize Sync ───────────────────────────────────────────────

  const toggleFullscreen = useCallback(async () => {
    if (!enableFullscreen || !containerRef.current || globalThis.document === undefined) return;
    try {
      if (globalThis.document.fullscreenElement === containerRef.current) {
        await globalThis.document.exitFullscreen();
      } else {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Ignore browser fullscreen errors
    }
  }, [enableFullscreen]);

  useEffect(() => {
    if (globalThis.window === undefined || globalThis.document === undefined) return;
    const onResize = () => {
      setViewport({
        width: globalThis.window.innerWidth,
        height: globalThis.window.innerHeight,
      });
    };
    const onFullscreenChange = () => {
      setIsFullscreen(globalThis.document.fullscreenElement === containerRef.current);
      onResize();
    };
    onResize();
    globalThis.document.addEventListener("fullscreenchange", onFullscreenChange);
    globalThis.window.addEventListener("resize", onResize);
    return () => {
      globalThis.document.removeEventListener("fullscreenchange", onFullscreenChange);
      globalThis.window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const nextWidth = rect.width;
      const nextHeight =
        height === undefined
          ? Math.max(0, globalThis.window.innerHeight - rect.top)
          : rect.height;
      setContainerSize((current) =>
        current.width === nextWidth && current.height === nextHeight
          ? current
          : { width: nextWidth, height: nextHeight }
      );
    };

    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateSize);
    observer?.observe(container);
    if (container.parentElement) observer?.observe(container.parentElement);
    updateSize();
    globalThis.window.addEventListener("resize", updateSize);
    return () => {
      observer?.disconnect();
      globalThis.window.removeEventListener("resize", updateSize);
    };
  }, [height]);

  useEffect(() => {
    setTreeData(data);
    setEditingId(null);
    setSelectedId(data.id);
    hasMountedFit.current = false;
  }, [data]);

  useEffect(() => {
    if (!autoFit || isPresenting || mapWidth <= 0) return;
    if (!hasMountedFit.current) {
      hasMountedFit.current = true;
      fitToScreen(false);
    }
  }, [autoFit, fitToScreen, isPresenting, mapWidth]);

  useEffect(() => {
    if (autoFit && !isPresenting && mapWidth > 0) {
      fitToScreen(true);
    }
  }, [isFullscreen, effectiveViewMode]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const previousSize = previousMapSize.current;
    const sizeChanged =
      previousSize.width !== mapWidth || previousSize.height !== mapHeight;
    previousMapSize.current = { width: mapWidth, height: mapHeight };

    if (
      sizeChanged &&
      previousSize.width > 0 &&
      previousSize.height > 0 &&
      autoFit &&
      !isPresenting
    ) {
      fitToScreen(true);
    }
  }, [autoFit, fitToScreen, isPresenting, mapHeight, mapWidth]);

  // ─── Global Keyboard Shortcuts ──────────────────────────────────────────────

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (isPresenting) {
        if (e.key === "Escape") {
          e.preventDefault();
          exitPresenter();
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "PageDown") {
          e.preventDefault();
          nextSlide();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp" || e.key === "PageUp") {
          e.preventDefault();
          prevSlide();
        } else if (e.key === " ") {
          e.preventDefault();
          setIsAutoPlaying((p) => !p);
        } else if (e.key.toLowerCase() === "o") {
          e.preventDefault();
          setPresenterOverview((o) => !o);
        }
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f" && effectiveViewMode !== "list") {
        e.preventDefault();
        setSearchOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 0);
        return;
      }

      if (isTyping) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }

      if (e.key.toLowerCase() === "p" && enablePresenter) {
        e.preventDefault();
        startPresenter();
      } else if (e.key === "0" && effectiveViewMode !== "list") {
        e.preventDefault();
        fitToScreen(true);
      } else if (e.key === "Tab" && selectedId && enableEditing && effectiveViewMode !== "list") {
        e.preventDefault();
        handleAddChild(selectedId);
      } else if (e.key === "F2" && selectedId && enableEditing && effectiveViewMode !== "list") {
        e.preventDefault();
        setEditingId(selectedId);
      } else if (
        (e.key === "Delete" || e.key === "Backspace") &&
        selectedId &&
        enableEditing &&
        effectiveViewMode !== "list"
      ) {
        e.preventDefault();
        handleDeleteNode(selectedId);
      }
    };

    globalThis.window?.addEventListener("keydown", onKeyDown);
    return () => globalThis.window?.removeEventListener("keydown", onKeyDown);
  }, [
    effectiveViewMode,
    enableEditing,
    enablePresenter,
    exitPresenter,
    fitToScreen,
    handleAddChild,
    handleDeleteNode,
    isPresenting,
    nextSlide,
    prevSlide,
    redo,
    selectedId,
    startPresenter,
    undo,
  ]);

  // ─── Mini-Map Math ──────────────────────────────────────────────────────────

  const miniW = 164;
  const miniH = 100;
  const miniPad = 14;
  const worldW = Math.max(1, bounds.maxX - bounds.minX);
  const worldH = Math.max(1, bounds.maxY - bounds.minY);
  const miniScale = Math.min((miniW - miniPad * 2) / worldW, (miniH - miniPad * 2) / worldH);

  const worldToMini = (wx: number, wy: number) => ({
    mx: miniPad + (wx - bounds.minX) * miniScale,
    my: miniPad + (wy - bounds.minY) * miniScale,
  });

  const viewTopLeft = worldToMini(-camera.x / camera.zoom, -camera.y / camera.zoom);
  const viewRectW = (mapWidth / camera.zoom) * miniScale;
  const viewRectH = (mapHeight / camera.zoom) * miniScale;

  // ─── Shared Styles ──────────────────────────────────────────────────────────

  const pillBtnStyle: React.CSSProperties = {
    height: 30,
    padding: "0 10px",
    borderRadius: 8,
    background: theme.controlBg,
    border: `1px solid ${theme.controlBorder}`,
    color: theme.controlText,
    fontSize: 12,
    fontWeight: 600,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    fontFamily: "'DM Sans', sans-serif",
  };

  return (
    <div
      ref={containerRef}
      style={{
        width: isFullscreen ? totalWidth : width,
        height: isFullscreen
          ? totalHeight
          : height ?? (containerSize.height > 0 ? containerSize.height : "100%"),
        background: theme.canvasBg,
        borderRadius: isFullscreen ? 0 : 16,
        overflow: "hidden",
        position: "relative",
        display: "flex",
        fontFamily: "'DM Sans', sans-serif",
        boxShadow: "0 25px 60px rgba(0,0,0,0.45)",
        userSelect: effectiveViewMode === "list" ? "text" : "none",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes mmPulse {
          0%, 100% { opacity: 0.65; }
          50% { opacity: 1; }
        }
      `}</style>

      {/* ── Top-Left View Mode Switcher + Search ── */}
      {!isPresenting && (
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 14,
            zIndex: 25,
            display: "flex",
            alignItems: "center",
            gap: 8,
          }}
        >
          {/* Map / Split / List segmented toggle */}
          <div
            style={{
              display: "inline-flex",
              background: theme.panelBg,
              backdropFilter: "blur(12px)",
              border: `1px solid ${theme.panelBorder}`,
              borderRadius: 10,
              padding: 3,
              gap: 2,
            }}
          >
            {(
              [
                { id: "map", label: "Map" },
                { id: "split", label: "Split" },
                { id: "list", label: "List" },
              ] as const
            ).map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setViewMode(tab.id)}
                  style={{
                    border: "none",
                    borderRadius: 7,
                    padding: "4px 10px",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                    fontFamily: "'DM Sans', sans-serif",
                    background: active
                      ? "linear-gradient(135deg, #6366f1, #8b5cf6)"
                      : "transparent",
                    color: active ? "#ffffff" : theme.mutedText,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search button/input (visible when map is shown) */}
          {effectiveViewMode !== "list" &&
            (searchOpen ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  background: theme.panelBg,
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${theme.panelBorder}`,
                  borderRadius: 10,
                  padding: "3px 8px",
                }}
              >
                <input
                  ref={searchInputRef}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      setSearchOpen(false);
                      setSearchQuery("");
                    } else if (e.key === "Enter" && searchMatches.size > 0) {
                      const first = Array.from(searchMatches)[0];
                      setSelectedId(first);
                      focusNode(first, 1.3);
                    }
                  }}
                  placeholder="Find node..."
                  style={{
                    background: "transparent",
                    border: "none",
                    outline: "none",
                    color: theme.controlText,
                    fontSize: 12,
                    width: 130,
                    fontFamily: "'DM Sans', sans-serif",
                  }}
                />
                {searchQuery && (
                  <span style={{ fontSize: 11, color: theme.mutedText }}>
                    {searchMatches.size}
                  </span>
                )}
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setSearchQuery("");
                  }}
                  style={{
                    background: "transparent",
                    border: "none",
                    color: theme.mutedText,
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  ×
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setSearchOpen(true);
                  setTimeout(() => searchInputRef.current?.focus(), 0);
                }}
                style={pillBtnStyle}
                title="Search (Ctrl+F)"
              >
                🔍
              </button>
            ))}
        </div>
      )}

      {/* ── Top-Right Toolbar (Themes, Styles, Present, Export, Zoom) ── */}
      <div
        style={{
          position: "absolute",
          top: 12,
          right: 14,
          zIndex: 25,
          display: "flex",
          gap: 6,
          alignItems: "center",
          flexWrap: "wrap",
          justifyContent: "flex-end",
        }}
      >
        {!isPresenting && (
          <>
            {/* Theme & Style Popover Trigger */}
            <div style={{ position: "relative" }}>
              <button
                onClick={() => setStyleMenuOpen((o) => !o)}
                style={{
                  ...pillBtnStyle,
                  background: styleMenuOpen ? "rgba(99,102,241,0.28)" : theme.controlBg,
                }}
                title="Customize node style & theme"
              >
                🎨 Style
              </button>

              {styleMenuOpen && (
                <div
                  onMouseDown={(e) => e.stopPropagation()}
                  style={{
                    position: "absolute",
                    top: 38,
                    right: 0,
                    width: 244,
                    background: theme.panelBg,
                    backdropFilter: "blur(16px)",
                    border: `1px solid ${theme.panelBorder}`,
                    borderRadius: 12,
                    padding: 12,
                    display: "flex",
                    flexDirection: "column",
                    gap: 12,
                    boxShadow: "0 18px 44px rgba(0,0,0,0.45)",
                    zIndex: 30,
                  }}
                >
                  {/* Node Style Picker */}
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: theme.mutedText,
                        marginBottom: 6,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                      }}
                    >
                      Node Style
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                      {NODE_STYLE_OPTIONS.map((opt) => {
                        const active = nodeStyle === opt.id;
                        return (
                          <button
                            key={opt.id}
                            onClick={() => setNodeStyle(opt.id)}
                            style={{
                              height: 30,
                              borderRadius: 8,
                              border: `1px solid ${
                                active ? "#6366f1" : theme.controlBorder
                              }`,
                              background: active
                                ? "rgba(99,102,241,0.24)"
                                : theme.controlBg,
                              color: theme.controlText,
                              fontSize: 12,
                              fontWeight: active ? 700 : 500,
                              cursor: "pointer",
                              fontFamily: "'DM Sans', sans-serif",
                            }}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Canvas Theme Picker */}
                  <div>
                    <div
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: theme.mutedText,
                        marginBottom: 6,
                        textTransform: "uppercase",
                        letterSpacing: 0.5,
                      }}
                    >
                      Canvas Theme
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                      {(Object.keys(THEMES) as MindMapThemeName[]).map((key) => {
                        const active = themeName === key;
                        return (
                          <button
                            key={key}
                            onClick={() => setThemeName(key)}
                            style={{
                              height: 30,
                              borderRadius: 8,
                              border: `1px solid ${
                                active ? "#6366f1" : theme.controlBorder
                              }`,
                              background: active
                                ? "rgba(99,102,241,0.24)"
                                : theme.controlBg,
                              color: theme.controlText,
                              fontSize: 12,
                              fontWeight: active ? 700 : 500,
                              cursor: "pointer",
                              display: "flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "0 8px",
                              fontFamily: "'DM Sans', sans-serif",
                            }}
                          >
                            <span
                              style={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                background: THEMES[key].svgBg,
                                border: "1px solid rgba(148,163,184,0.6)",
                              }}
                            />
                            {THEMES[key].label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {enablePresenter && (
              <button
                onClick={startPresenter}
                style={{
                  ...pillBtnStyle,
                  background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  border: "1px solid rgba(255,255,255,0.2)",
                  color: "#ffffff",
                }}
                title="Start Presenter Mode (P)"
              >
                ▶ Present
              </button>
            )}

            {enableEditing && (
              <>
                <button
                  onClick={() => handleAddChild(selectedId ?? treeData.id)}
                  style={pillBtnStyle}
                  title="Add child node"
                >
                  + Node
                </button>
                <button
                  onClick={undo}
                  disabled={past.length === 0}
                  style={{ ...pillBtnStyle, opacity: past.length === 0 ? 0.35 : 1 }}
                  title="Undo (Ctrl+Z)"
                >
                  ↶
                </button>
                <button
                  onClick={redo}
                  disabled={future.length === 0}
                  style={{ ...pillBtnStyle, opacity: future.length === 0 ? 0.35 : 1 }}
                  title="Redo (Ctrl+Shift+Z)"
                >
                  ↷
                </button>
              </>
            )}

            {hasCustomLayout && effectiveViewMode !== "list" && (
              <button
                onClick={resetCustomLayout}
                style={{
                  ...pillBtnStyle,
                  borderColor: "rgba(34,211,238,0.5)",
                  color: theme.isLight ? "#0e7490" : "#67e8f9",
                }}
                title="Reset dragged positions"
              >
                Reset Layout
              </button>
            )}

            <button onClick={exportSVG} style={pillBtnStyle} title="Export SVG">
              SVG
            </button>
            <button onClick={exportJSON} style={pillBtnStyle} title="Export JSON">
              JSON
            </button>

            {effectiveViewMode !== "list" && (
              <button
                onClick={() => setMiniMapVisible((v) => !v)}
                style={{
                  ...pillBtnStyle,
                  background: miniMapVisible ? "rgba(99,102,241,0.28)" : theme.controlBg,
                }}
                title="Toggle Mini-Map"
              >
                Map
              </button>
            )}
          </>
        )}

        {enableFullscreen && (
          <button onClick={toggleFullscreen} style={pillBtnStyle}>
            {isFullscreen ? "Exit Full" : "Full"}
          </button>
        )}

        {effectiveViewMode !== "list" && (
          <>
            <button
              onClick={() => {
                setAnimateCamera(true);
                setCamera((c) => ({ ...c, zoom: Math.min(MAX_ZOOM, c.zoom + 0.2) }));
              }}
              style={{ ...pillBtnStyle, width: 30, padding: 0, fontSize: 16 }}
              title="Zoom in"
            >
              +
            </button>
            <button
              onClick={() => {
                setAnimateCamera(true);
                setCamera((c) => ({ ...c, zoom: Math.max(MIN_ZOOM, c.zoom - 0.2) }));
              }}
              style={{ ...pillBtnStyle, width: 30, padding: 0, fontSize: 16 }}
              title="Zoom out"
            >
              −
            </button>
            <button
              onClick={() => fitToScreen(true)}
              style={{ ...pillBtnStyle, width: 30, padding: 0, fontSize: 15 }}
              title="Fit to screen (0)"
            >
              ⌂
            </button>
            <span style={{ color: theme.mutedText, fontSize: 12, minWidth: 36, textAlign: "right" }}>
              {Math.round(camera.zoom * 100)}%
            </span>
          </>
        )}
      </div>

      {/* ── Document List Panel (List Mode or Left Pane of Split Mode) ── */}
      {(effectiveViewMode === "list" || effectiveViewMode === "split") && (
        <div
          style={{
            width: effectiveViewMode === "list" ? "100%" : splitListWidth,
            height: "100%",
            flexShrink: 0,
            zIndex: 12,
          }}
        >
          <DocumentListEditor
            treeData={treeData}
            collapsed={collapsed}
            selectedId={selectedId}
            theme={theme}
            enableEditing={enableEditing}
            fullWidth={effectiveViewMode === "list"}
            onSelect={(id) => {
              setSelectedId(id);
              if (effectiveViewMode === "split") focusNode(id, camera.zoom);
            }}
            onToggleCollapse={toggleCollapse}
            onLabelChange={handleLabelChange}
            onNoteChange={handleNoteChange}
            onAddChild={handleAddChild}
            onInsertSiblingAfter={handleInsertSiblingAfter}
            onIndent={handleIndent}
            onOutdent={handleOutdent}
            onDelete={handleDeleteNode}
            onReplaceTree={(nextTree) => commitChange(nextTree)}
          />
        </div>
      )}

      {/* ── Interactive Mind Map Viewport ── */}
      {effectiveViewMode !== "list" && (
        <div style={{ position: "relative", flex: 1, height: "100%", overflow: "hidden" }}>
          {/* Grid Background */}
          <svg width={mapWidth} height={mapHeight} style={{ position: "absolute", inset: 0 }}>
            <defs>
              <pattern id="mm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path
                  d="M 40 0 L 0 0 0 40"
                  fill="none"
                  stroke={theme.gridStroke}
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width={mapWidth} height={mapHeight} fill="url(#mm-grid)" />
          </svg>

          {/* Selected Node Floating Inspector */}
          {!isPresenting && enableEditing && selectedNode && (
            <div
              style={{
                position: "absolute",
                bottom: 40,
                left: 14,
                zIndex: 15,
                background: theme.panelBg,
                backdropFilter: "blur(12px)",
                border: `1px solid ${theme.panelBorder}`,
                borderRadius: 12,
                padding: "10px 12px",
                display: "flex",
                flexDirection: "column",
                gap: 8,
                width: 248,
                boxShadow: "0 12px 32px rgba(0,0,0,0.3)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 6,
                }}
              >
                <span
                  style={{
                    color: theme.controlText,
                    fontSize: 12,
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {selectedNode.label || "Untitled"}
                </span>
                <div style={{ display: "flex", gap: 4 }}>
                  <button
                    onClick={() => setEditingId(selectedNode.id)}
                    style={{ ...pillBtnStyle, height: 22, padding: "0 7px", fontSize: 11 }}
                  >
                    Edit
                  </button>
                  {selectedNode.id !== treeData.id && (
                    <button
                      onClick={() => handleDeleteNode(selectedNode.id)}
                      style={{
                        ...pillBtnStyle,
                        height: 22,
                        padding: "0 7px",
                        fontSize: 11,
                        color: "#f87171",
                        borderColor: "rgba(239,68,68,0.35)",
                      }}
                    >
                      Del
                    </button>
                  )}
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                {PALETTE.map((swatch) => (
                  <button
                    key={swatch}
                    onClick={() => handleColorChange(selectedNode.id, swatch)}
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: swatch,
                      border:
                        selectedNode.color === swatch
                          ? `2px solid ${theme.accentHighlight}`
                          : "1px solid rgba(148,163,184,0.35)",
                      cursor: "pointer",
                      padding: 0,
                    }}
                  />
                ))}
                {selectedNode.color && (
                  <button
                    onClick={() => handleColorChange(selectedNode.id, undefined)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: theme.mutedText,
                      fontSize: 10,
                      cursor: "pointer",
                      marginLeft: "auto",
                    }}
                  >
                    Auto
                  </button>
                )}
              </div>

              <input
                value={selectedNode.note ?? ""}
                onChange={(e) => handleNoteChange(selectedNode.id, e.target.value)}
                placeholder="Add presenter note..."
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  background: theme.controlBg,
                  border: `1px solid ${theme.controlBorder}`,
                  borderRadius: 7,
                  padding: "5px 8px",
                  color: theme.controlText,
                  fontSize: 11,
                  outline: "none",
                  fontFamily: "'DM Sans', sans-serif",
                }}
              />
            </div>
          )}

          {/* Presenter Mode HUD */}
          {isPresenting && activeSlide && (
            <>
              <div
                style={{
                  position: "absolute",
                  top: 12,
                  left: 14,
                  zIndex: 20,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  background: theme.panelBg,
                  backdropFilter: "blur(12px)",
                  border: `1px solid ${theme.panelBorder}`,
                  borderRadius: 12,
                  padding: "8px 14px",
                  maxWidth: "60%",
                }}
              >
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: "50%",
                    background: "#ef4444",
                    animation: "mmPulse 1.6s infinite",
                    flexShrink: 0,
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    overflow: "hidden",
                    whiteSpace: "nowrap",
                    fontSize: 12,
                  }}
                >
                  {activeSlide.path.map((crumb, i) => (
                    <React.Fragment key={crumb.id}>
                      {i > 0 && <span style={{ color: theme.mutedText }}>›</span>}
                      <button
                        onClick={() => {
                          const idx = slides.findIndex((s) => s.node.id === crumb.id);
                          if (idx >= 0) {
                            setPresenterOverview(false);
                            setPresentIndex(idx);
                          }
                        }}
                        style={{
                          background: "transparent",
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          color:
                            i === activeSlide.path.length - 1
                              ? theme.controlText
                              : theme.mutedText,
                          fontWeight: i === activeSlide.path.length - 1 ? 700 : 400,
                          fontSize: 12,
                          fontFamily: "'DM Sans', sans-serif",
                        }}
                      >
                        {crumb.label}
                      </button>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              <div
                style={{
                  position: "absolute",
                  bottom: 20,
                  left: "50%",
                  transform: "translateX(-50%)",
                  zIndex: 20,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 10,
                  maxWidth: "85%",
                }}
              >
                {activeSlide.node.note && !presenterOverview && (
                  <div
                    style={{
                      background: theme.panelBg,
                      backdropFilter: "blur(14px)",
                      border: `1px solid ${theme.panelBorder}`,
                      borderRadius: 12,
                      padding: "10px 18px",
                      color: theme.controlText,
                      fontSize: 13,
                      lineHeight: 1.45,
                      textAlign: "center",
                      boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
                    }}
                  >
                    {activeSlide.node.note}
                  </div>
                )}

                <div
                  style={{
                    background: theme.panelBg,
                    backdropFilter: "blur(14px)",
                    border: `1px solid ${theme.panelBorder}`,
                    borderRadius: 14,
                    padding: "8px 12px",
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    boxShadow: "0 16px 40px rgba(0,0,0,0.4)",
                  }}
                >
                  <button onClick={prevSlide} style={pillBtnStyle}>
                    ← Prev
                  </button>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      minWidth: 92,
                      gap: 4,
                    }}
                  >
                    <span style={{ color: theme.controlText, fontSize: 12, fontWeight: 700 }}>
                      {safePresentIndex + 1} / {slides.length}
                    </span>
                    <div
                      style={{
                        width: 84,
                        height: 4,
                        borderRadius: 2,
                        background: theme.controlBorder,
                        overflow: "hidden",
                      }}
                    >
                      <div
                        style={{
                          width: `${((safePresentIndex + 1) / Math.max(1, slides.length)) * 100}%`,
                          height: "100%",
                          background: "linear-gradient(90deg, #6366f1, #22d3ee)",
                          transition: "width 280ms ease",
                        }}
                      />
                    </div>
                  </div>
                  <button onClick={nextSlide} style={pillBtnStyle}>
                    Next →
                  </button>
                  <button
                    onClick={() => setIsAutoPlaying((p) => !p)}
                    style={{
                      ...pillBtnStyle,
                      background: isAutoPlaying ? "rgba(16,185,129,0.24)" : theme.controlBg,
                    }}
                  >
                    {isAutoPlaying ? "❚❚ Pause" : "▶ Play"}
                  </button>
                  <button
                    onClick={() => setPresenterOverview((o) => !o)}
                    style={{
                      ...pillBtnStyle,
                      background: presenterOverview ? "rgba(99,102,241,0.28)" : theme.controlBg,
                    }}
                  >
                    Overview
                  </button>
                  <button
                    onClick={exitPresenter}
                    style={{
                      ...pillBtnStyle,
                      color: "#f87171",
                      borderColor: "rgba(239,68,68,0.35)",
                    }}
                  >
                    Exit
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Mini-Map */}
          {!isPresenting && miniMapVisible && (
            <div
              style={{
                position: "absolute",
                bottom: 14,
                right: 14,
                zIndex: 15,
                width: miniW,
                height: miniH,
                borderRadius: 10,
                background: theme.panelBg,
                backdropFilter: "blur(10px)",
                border: `1px solid ${theme.panelBorder}`,
                overflow: "hidden",
                boxShadow: "0 10px 28px rgba(0,0,0,0.3)",
              }}
            >
              <svg
                width={miniW}
                height={miniH}
                style={{ cursor: "pointer" }}
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const clickX = e.clientX - rect.left;
                  const clickY = e.clientY - rect.top;
                  const wx = bounds.minX + (clickX - miniPad) / miniScale;
                  const wy = bounds.minY + (clickY - miniPad) / miniScale;
                  setAnimateCamera(true);
                  setCamera((c) => ({
                    ...c,
                    x: mapWidth / 2 - wx * c.zoom,
                    y: mapHeight / 2 - wy * c.zoom,
                  }));
                }}
              >
                {allEdges.map(({ from, to }) => {
                  const p1 = worldToMini(from.x + NODE_W / 2, from.y + NODE_H / 2);
                  const p2 = worldToMini(to.x + NODE_W / 2, to.y + NODE_H / 2);
                  return (
                    <line
                      key={`m-${from.node.id}-${to.node.id}`}
                      x1={p1.mx}
                      y1={p1.my}
                      x2={p2.mx}
                      y2={p2.my}
                      stroke={to.color}
                      strokeOpacity={0.5}
                      strokeWidth={1}
                    />
                  );
                })}
                {allNodes.map((ln) => {
                  const p = worldToMini(ln.x, ln.y);
                  return (
                    <rect
                      key={`mn-${ln.node.id}`}
                      x={p.mx}
                      y={p.my}
                      width={Math.max(4, NODE_W * miniScale)}
                      height={Math.max(2.5, NODE_H * miniScale)}
                      rx={1.5}
                      fill={ln.node.id === selectedId ? theme.accentHighlight : ln.color}
                    />
                  );
                })}
                <rect
                  x={viewTopLeft.mx}
                  y={viewTopLeft.my}
                  width={Math.max(8, viewRectW)}
                  height={Math.max(8, viewRectH)}
                  fill="rgba(99,102,241,0.08)"
                  stroke={theme.accentHighlight}
                  strokeOpacity={0.6}
                  strokeWidth={1}
                />
              </svg>
            </div>
          )}

          {/* Bottom Hint */}
          {!isPresenting && (
            <div
              style={{
                position: "absolute",
                bottom: 12,
                left: 14,
                zIndex: 10,
                color: theme.mutedText,
                fontSize: 11,
                pointerEvents: "none",
              }}
            >
              {dragState?.moved
                ? dragState.dropTargetId
                  ? "Release to reparent node"
                  : "Dragging · Hold Shift to move branch · Drop on a node to reparent"
                : "Drag to arrange · Drop on node to reparent · Double-click to edit · 🎨 Style for themes"}
            </div>
          )}

          {/* Interactive SVG Canvas */}
          <svg
            ref={svgRef}
            width={mapWidth}
            height={mapHeight}
            style={{
              position: "absolute",
              inset: 0,
              cursor: isPanning || dragState?.moved ? "grabbing" : "grab",
            }}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
          >
            <g
              style={{
                transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
                transformOrigin: "0 0",
                transition: animateCamera
                  ? "transform 440ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "none",
              }}
            >
              {/* Edges */}
              {allEdges.map(({ from, to }) => {
                const onPresenterPath =
                  isPresenting &&
                  activePathIds.has(from.node.id) &&
                  activePathIds.has(to.node.id);
                const dimmed = isPresenting && !onPresenterPath;
                return (
                  <path
                    key={`${from.node.id}->${to.node.id}`}
                    d={smartEdgePath(from, to, nodeStyle)}
                    fill="none"
                    stroke={to.color}
                    strokeWidth={
                      onPresenterPath
                        ? 2.8
                        : nodeStyle === "line"
                          ? 2.2
                          : 1.7
                    }
                    strokeOpacity={
                      dimmed
                        ? 0.1
                        : onPresenterPath
                          ? 0.95
                          : nodeStyle === "line" || nodeStyle === "point"
                            ? 0.72
                            : 0.5
                    }
                    style={{
                      transition: "stroke-opacity 320ms ease, stroke-width 320ms ease",
                    }}
                  />
                );
              })}

              {/* Nodes */}
              {[...allNodes]
                .sort((a, b) => {
                  if (a.node.id === dragState?.nodeId) return 1;
                  if (b.node.id === dragState?.nodeId) return -1;
                  return 0;
                })
                .map((ln) => {
                  const hiddenCount = childCountMap.get(ln.node.id) ?? 0;
                  return (
                    <NodeRect
                      key={ln.node.id}
                      layout={ln}
                      nodeStyle={nodeStyle}
                      theme={theme}
                      isRoot={ln.node.id === treeData.id}
                      isCollapsed={collapsed.has(ln.node.id)}
                      hiddenDescendantCount={hiddenCount}
                      hasAnyChildren={hiddenCount > 0}
                      isSelected={selectedId === ln.node.id}
                      isEditing={editingId === ln.node.id}
                      isDraggingThis={Boolean(
                        dragState?.moved && dragState.nodeId === ln.node.id
                      )}
                      isDropTarget={dragState?.dropTargetId === ln.node.id}
                      isSearchMatch={searchMatches.has(ln.node.id)}
                      isPresenting={isPresenting}
                      isActiveSlide={activeSlide?.node.id === ln.node.id}
                      isInActivePath={activePathIds.has(ln.node.id)}
                      enableEditing={enableEditing}
                      enableDragDrop={enableDragDrop}
                      onMouseDownNode={handleNodeMouseDown}
                      onDoubleClickNode={(id) => setEditingId(id)}
                      onToggleCollapse={toggleCollapse}
                      onAddChild={(id) => handleAddChild(id, false)}
                      onLabelChange={handleLabelChange}
                      onFinishEdit={() => setEditingId(null)}
                    />
                  );
                })}
            </g>
          </svg>
        </div>
      )}
    </div>
  );
}