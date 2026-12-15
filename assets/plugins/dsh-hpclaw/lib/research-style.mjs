// Semantic tokens provided by the DSH desktop theme (--dsw-*), with safe
// standalone fallbacks so surfaces stay legible across light/dark themes.
export const RESEARCH_STYLE_ID = 'bioeyes-research-style';

export const researchCss = `
.bioeyes-research {
  --research-text: var(--dsw-alias-label-primary, #1f2328);
  --research-muted: var(--dsw-alias-label-secondary, #57606a);
  --research-bg: var(--dsw-alias-bg-base, #ffffff);
  --research-surface: var(--dsw-alias-bg-layer-1, #f6f8fa);
  --research-surface-2: var(--dsw-alias-bg-layer-2, var(--dsw-alias-bg-layer-1, #eef1f4));
  --research-border: var(--dsw-alias-border-l1, #d0d7de);
  --research-border-strong: var(--dsw-alias-border-l2, var(--dsw-alias-border-l1, #afb8c1));
  --research-hover: var(--dsw-alias-interactive-bg-hover, rgba(127, 127, 127, 0.12));
  --research-accent: var(--dsw-alias-state-business-primary, #0969da);
  --research-accent-fg: var(--dsw-alias-label-primary-foreground, #ffffff);
  --research-ok: var(--dsw-alias-state-success-primary, #1f883d);
  --research-warn: var(--dsw-alias-state-warning-primary, #b26b00);
  --research-error: var(--dsw-alias-state-error-primary, #cf222e);
  --research-info: var(--dsw-alias-state-business-primary, #0969da);
  --research-shadow: var(--dsw-alias-shadow-l2, 0 10px 28px rgba(0, 0, 0, 0.18));
  --research-backdrop: var(--dsw-alias-bg-mask, rgba(0, 0, 0, 0.45));
  --research-mono: var(--dsw-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace);
  color: var(--research-text);
  font-family: var(--dsw-font-family, inherit);
  min-width: 0;
  box-sizing: border-box;
}
.bioeyes-research *, .bioeyes-research *::before, .bioeyes-research *::after {
  box-sizing: border-box;
}

@keyframes bioeyes-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.42; }
}
@keyframes bioeyes-spin {
  to { transform: rotate(360deg); }
}

/* DSH Right-Sidebar「开始」Guide Launcher Scroll Adaptation
   (ensures all guide entries including 科研 and the bottom 添加/更多 menu remain scrollable & clickable) */
[data-sidebar-right-guide] {
  box-sizing: border-box !important;
  align-self: stretch !important;
  flex: 1 1 0% !important;
  height: auto !important;
  max-height: 100% !important;
  min-height: 0 !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  justify-content: safe center !important;
  padding: 20px 24px 32px !important;
  scrollbar-gutter: stable;
  overscroll-behavior-y: contain;
}
[data-sidebar-right-guide] > * {
  flex-shrink: 0;
}
[data-sidebar-right-guide]::after {
  flex: 0 0 12px !important;
}

/* Main Workbench Shell (Left Main Page — 3 Dedicated Pages) */
.bioeyes-workbench {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  max-height: 100%;
  min-height: 0;
  overflow: hidden;
  background: var(--research-bg);
  font-size: 13px;
  line-height: 1.55;
}
.bioeyes-workbench-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 14px;
  min-height: 50px;
  padding: 8px 16px;
  border-bottom: 1px solid var(--research-border);
  background: var(--research-surface);
  flex: none;
}
.bioeyes-workbench-title,
.bioeyes-workbench-actions,
.bioeyes-workbench-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.bioeyes-research-icon {
  display: block;
  flex: none;
}
.bioeyes-native-icon {
  display: block;
  flex: none;
  color: currentColor;
}
.bioeyes-nav-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}
.bioeyes-workbench-title h1 {
  margin: 0;
  font-size: 14.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.bioeyes-workbench-toast-wrap {
  padding: 10px 16px 0;
  flex: none;
}
.bioeyes-workbench-body {
  min-height: 0;
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.bioeyes-workbench-page {
  min-height: 0;
  height: 100%;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}
.bioeyes-workbench-container {
  max-width: 1240px;
  width: 100%;
  margin: 0 auto;
  padding: 16px clamp(14px, 2.5vw, 24px) 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

/* Segmented 3-Page Switcher & Inline Pill Toggles */
.bioeyes-seg-nav {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border-radius: 8px;
  background: var(--research-bg);
  border: 1px solid var(--research-border);
  max-width: 100%;
  overflow-x: auto;
}
.bioeyes-seg-nav button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  min-height: 27px;
  padding: 3px 11px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  color: var(--research-muted);
  font-size: 12.5px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.14s ease, color 0.14s ease;
}
.bioeyes-seg-nav button:hover:not(:disabled) {
  color: var(--research-text);
  background: var(--research-hover);
}
.bioeyes-seg-nav button[aria-current="page"] {
  color: var(--research-accent-fg);
  background: var(--dsw-alias-button-primary-fill, var(--research-accent));
  border-color: transparent;
  font-weight: 600;
}
.bioeyes-seg-pill {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border-radius: 7px;
  background: var(--research-bg);
  border: 1px solid var(--research-border);
  flex: none;
}
.bioeyes-seg-pill button {
  min-height: 23px;
  padding: 2px 8px;
  border: 1px solid transparent;
  border-radius: 5px;
  background: transparent;
  color: var(--research-muted);
  font-size: 11.5px;
  font-weight: 500;
  white-space: nowrap;
}
.bioeyes-seg-pill button[aria-pressed="true"] {
  color: var(--research-accent-fg);
  background: var(--dsw-alias-button-primary-fill, var(--research-accent));
}

/* Quiet Top-Right Status Capsule & Popover Drawer */
.bioeyes-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  flex: none;
  display: inline-block;
  background: var(--research-muted);
}
.bioeyes-dot-ok { background: var(--research-ok); }
.bioeyes-dot-warn { background: var(--research-warn); }
.bioeyes-dot-error { background: var(--research-error); }
.bioeyes-dot-info { background: var(--research-info); }
.bioeyes-dot-pulse {
  animation: bioeyes-pulse 2.4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
.bioeyes-spinner {
  width: 13px;
  height: 13px;
  border-radius: 999px;
  border: 2px solid var(--research-border);
  border-top-color: var(--research-accent);
  animation: bioeyes-spin 0.75s linear infinite;
  display: inline-block;
  flex: none;
}
.bioeyes-status-capsule {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 28px;
  padding: 3px 11px;
  border-radius: 999px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  color: var(--research-text);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.14s ease, border-color 0.14s ease;
}
.bioeyes-status-capsule:hover:not(:disabled) {
  background: var(--research-hover);
  border-color: var(--research-border-strong);
}
.bioeyes-status-capsule-warn {
  border-color: color-mix(in srgb, var(--research-warn) 48%, var(--research-border));
}
.bioeyes-status-capsule-error {
  border-color: color-mix(in srgb, var(--research-error) 52%, var(--research-border));
  color: var(--research-error);
}
.bioeyes-status-capsule-update {
  border-color: color-mix(in srgb, var(--research-accent) 55%, var(--research-border));
  background: color-mix(in srgb, var(--research-accent) 9%, var(--research-bg));
  color: var(--research-accent);
}
.bioeyes-update-button:disabled {
  opacity: 0.68;
  cursor: default;
}
.bioeyes-update-dialog h3 {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.bioeyes-update-versions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.bioeyes-update-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}
.bioeyes-update-ready {
  border-color: color-mix(in srgb, var(--research-ok) 45%, var(--research-border));
}
.bioeyes-update-warn {
  color: var(--research-warn);
}
.bioeyes-update-error {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid color-mix(in srgb, var(--research-error) 42%, var(--research-border));
  border-radius: 8px;
  background: color-mix(in srgb, var(--research-error) 7%, var(--research-bg));
  color: var(--research-error);
  overflow-wrap: anywhere;
}
.bioeyes-update-notes {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}
.bioeyes-update-notes-title {
  font-weight: 600;
  font-size: 12.5px;
}
.bioeyes-update-notes-body {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 220px;
  overflow: auto;
  padding: 9px 11px;
  border: 1px solid var(--research-border);
  border-radius: 8px;
  background: var(--research-surface);
  color: var(--research-text);
  font-size: 12px;
  line-height: 1.55;
}
.bioeyes-update-footnote {
  font-size: 11.5px;
  line-height: 1.5;
}
.bioeyes-status-drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 840;
  background: transparent;
}
.bioeyes-status-drawer {
  position: fixed;
  top: 56px;
  right: 16px;
  width: min(370px, calc(100vw - 32px));
  max-height: calc(100vh - 76px);
  overflow-y: auto;
  z-index: 850;
  border-radius: 12px;
  border: 1px solid var(--research-border-strong);
  background: var(--research-surface);
  box-shadow: var(--research-shadow);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 11px;
  font-size: 12.5px;
}
.bioeyes-status-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--research-border);
  font-weight: 600;
}
.bioeyes-status-section {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding-top: 10px;
  border-top: 1px solid var(--research-border);
}
.bioeyes-status-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  min-width: 0;
}

/* Master-Detail 2-Col Layout (① 实验台 & ③ 科研资料库) */
.bioeyes-master-detail {
  display: grid;
  grid-template-columns: minmax(220px, 272px) minmax(0, 1fr);
  flex: 1;
  min-height: 0;
  min-width: 0;
}
.bioeyes-master-rail {
  border-right: 1px solid var(--research-border);
  background: var(--research-surface);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 9px;
  overflow-y: auto;
  min-height: 0;
  min-width: 0;
}
.bioeyes-detail-canvas {
  padding: 16px 18px 24px;
  background: var(--research-bg);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-height: 0;
  min-width: 0;
}
.bioeyes-list-item {
  width: 100%;
  text-align: left;
  padding: 9px 10px;
  border-radius: 8px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  transition: border-color 0.14s ease, background 0.14s ease;
}
.bioeyes-list-item:hover:not(:disabled) {
  background: var(--research-surface-2);
}
.bioeyes-list-item-active {
  border-color: var(--research-accent);
  background: color-mix(in srgb, var(--research-accent) 8%, var(--research-bg));
}
.bioeyes-nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  text-align: left;
  min-height: 30px;
  padding: 5px 9px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--research-muted);
  font-size: 12.5px;
  font-weight: 500;
}
.bioeyes-nav-item:hover:not(:disabled) {
  color: var(--research-text);
  background: var(--research-hover);
}
.bioeyes-nav-item-active,
.bioeyes-nav-item[aria-current="true"] {
  color: var(--research-accent-fg);
  background: var(--dsw-alias-button-primary-fill, var(--research-accent));
  border-color: transparent;
}
.bioeyes-dashed-btn {
  width: 100%;
  border-style: dashed;
  background: transparent;
  color: var(--research-muted);
}
.bioeyes-dashed-btn:hover:not(:disabled) {
  color: var(--research-text);
  background: var(--research-bg);
}
.bioeyes-workbench-page[data-workbench-page="library"] {
  height: 100%;
  overflow: hidden;
  container: bioeyes-library / inline-size;
}
.bioeyes-library-layout {
  grid-template-columns: clamp(170px, 23%, 240px) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
}
.bioeyes-library-canvas {
  padding: 14px 16px;
  overflow: hidden;
  gap: 10px;
  container: bioeyes-library-content / size;
}
.bioeyes-library-canvas > :not(.bioeyes-library-split) {
  flex: none;
}
.bioeyes-library-corpus-canvas {
  overflow-y: auto;
  overscroll-behavior-y: contain;
}
.bioeyes-library-toolbar {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  max-height: 34%;
  overflow-y: auto;
  overscroll-behavior-y: contain;
}
.bioeyes-library-search {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.bioeyes-library-search input {
  flex: 1 1 18rem;
  min-width: min(100%, 12rem);
  max-width: 100%;
}
.bioeyes-library-search button {
  flex: none;
}
.bioeyes-library-filters {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  min-width: 0;
}
.bioeyes-library-filter {
  display: inline-flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 7px;
  min-width: 0;
  color: var(--research-muted);
  font-size: 12px;
}
.bioeyes-library-filter select {
  flex: 1 1 auto;
  min-width: 10rem;
  max-width: 100%;
}
.bioeyes-library-split {
  display: grid;
  grid-template-columns: minmax(190px, 5fr) minmax(260px, 7fr);
  grid-template-rows: minmax(0, 1fr);
  gap: 12px;
  flex: 1;
  min-height: 0;
  min-width: 0;
  align-items: stretch;
  overflow: hidden;
}
.bioeyes-library-corpus-split {
  min-height: 190px;
}
.bioeyes-library-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 0;
  min-width: 0;
  height: 100%;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  padding-right: 4px;
}
.bioeyes-library-list > * {
  flex-shrink: 0;
}
.bioeyes-library-inspector {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  min-width: 0;
  height: 100%;
  overflow: hidden;
}
.bioeyes-library-inspector-head {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: none;
  min-width: 0;
  overflow-wrap: anywhere;
}
.bioeyes-library-inspector-body {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior-y: contain;
  padding-right: 4px;
  min-width: 0;
}
.bioeyes-library-inspector-body .bioeyes-markdown,
.bioeyes-library-inspector-body .bioeyes-pre {
  max-height: none;
  overflow-x: auto;
  overflow-y: visible;
}
:is(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) .bioeyes-library-inspector-body > * {
  flex-shrink: 0;
}
.bioeyes-library-result-inspector .bioeyes-library-inspector-body {
  overflow-wrap: anywhere;
}
.bioeyes-library-result-inspector .bioeyes-pre {
  margin-top: 0;
}
.bioeyes-library-skill-meta {
  overflow-wrap: anywhere;
}
.bioeyes-library-inspector-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid var(--research-border);
  flex: none;
}
.bioeyes-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.bioeyes-corpus-top {
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: none;
  max-height: 36%;
  overflow-y: auto;
  overscroll-behavior-y: contain;
}
.bioeyes-corpus-top > * {
  flex-shrink: 0;
}
.bioeyes-intro-section {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
}
.bioeyes-intro-section h4 {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--research-text);
}
.bioeyes-intro-note {
  font-size: 12px;
  color: var(--research-muted);
  padding: 7px 10px;
  border-radius: 6px;
  border: 1px dashed var(--research-border-strong);
  background: var(--research-bg);
}
.bioeyes-intro-meta-bar {
  padding-bottom: 6px;
  border-bottom: 1px solid var(--research-border);
}
.bioeyes-intro-lead {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 10px 12px;
  border-radius: 7px;
  border: 1px solid color-mix(in srgb, var(--research-accent) 26%, var(--research-border));
  border-left: 3px solid var(--research-accent);
  background: color-mix(in srgb, var(--research-accent) 5%, var(--research-bg));
}
.bioeyes-intro-lead h4,
.bioeyes-intro-block h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 600;
  color: var(--research-muted);
}
.bioeyes-intro-lead p {
  font-size: 13px;
  line-height: 1.6;
  color: var(--research-text);
}
.bioeyes-intro-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.bioeyes-intro-prompt-card {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 8px 10px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  font-size: 12.5px;
  line-height: 1.55;
}
.bioeyes-intro-caps {
  padding: 2px 0;
}
.bioeyes-intro-details {
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  min-width: 0;
}
.bioeyes-intro-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 10px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 500;
  user-select: none;
}
.bioeyes-intro-details-body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 8px 10px 10px;
  border-top: 1px solid var(--research-border);
  font-size: 12px;
}
.bioeyes-intro-outline-group {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.bioeyes-intro-footnote {
  background: transparent;
  border-style: dashed;
}
.bioeyes-related-chip {
  background: var(--research-bg);
}
.bioeyes-related-chip:hover:not(:disabled) {
  border-color: var(--research-accent);
  color: var(--research-accent);
}
.bioeyes-param-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
  gap: 7px;
  min-width: 0;
}
.bioeyes-param-card {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 7px 9px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  font-size: 12px;
  min-width: 0;
}
.bioeyes-stage-group .bioeyes-file-row {
  background: var(--research-surface);
}

/* Compact Cluster Strip + 3-Col Dual-Pane Files & Slide Preview (② 集群与文件) */
.bioeyes-cluster-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  padding: 8px 14px;
  background: var(--research-surface);
  border-bottom: 1px solid var(--research-border);
  font-size: 12px;
  flex: none;
}
.bioeyes-files-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  flex: 1;
  min-height: 0;
  overflow: hidden;
  min-width: 0;
}
.bioeyes-files-pane {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  border-right: 1px solid var(--research-border);
  background: var(--research-surface);
  min-height: 0;
  min-width: 0;
  overflow: hidden;
}
.bioeyes-files-pane:last-child {
  border-right: none;
  background: var(--research-bg);
}
.bioeyes-files-pane-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: 1;
  min-height: 160px;
  overflow-y: auto;
  min-width: 0;
}
.bioeyes-files-pane-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  padding-top: 8px;
  border-top: 1px solid var(--research-border);
  flex: none;
}
.bioeyes-path-bar {
  font-family: var(--research-mono);
  font-size: 11.5px;
  color: var(--research-muted);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}
.bioeyes-transfer-strip {
  flex: none;
  padding: 8px 14px;
  background: var(--research-surface);
  border-top: 1px solid var(--research-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
}
.bioeyes-transfer-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  min-width: 0;
}
.bioeyes-inline-drawer {
  padding: 10px 14px;
  background: var(--research-bg);
  border-bottom: 1px solid var(--research-border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: none;
}

/* Zero-Tab Right Cockpit (Right Sidebar「科研」) */
.bioeyes-cockpit,
.bioeyes-research-panel {
  display: flex;
  flex: 1;
  flex-direction: column;
  font-size: 12.5px;
  line-height: 1.5;
  min-height: 0;
  height: 100%;
  background: var(--research-surface);
  overflow-x: hidden;
  min-width: 0;
}
.bioeyes-cockpit-header,
.bioeyes-sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  padding: 9px 11px;
  border-bottom: 1px solid var(--research-border);
  background: var(--research-bg);
  flex: none;
  min-width: 0;
}
.bioeyes-sidebar-title {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
  font-weight: 600;
  font-size: 13px;
  min-width: 0;
}
.bioeyes-sidebar-actions {
  display: flex;
  align-items: center;
  gap: 5px;
  flex: none;
}
.bioeyes-cockpit-body,
.bioeyes-research-content {
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 10px 10px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}
.bioeyes-cockpit-card {
  padding: 10px 11px;
  border: 1px solid var(--research-border);
  border-radius: 10px;
  background: var(--research-bg);
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-wrap: anywhere;
  min-width: 0;
}
.bioeyes-cockpit-card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}
.bioeyes-cockpit-card-title {
  font-size: 12.5px;
  font-weight: 600;
  margin: 0;
}
.bioeyes-step-pills {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(82px, 100%), 1fr));
  gap: 5px;
  min-width: 0;
}
.bioeyes-step-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 6px;
  border-radius: 6px;
  border: 1px solid var(--research-border);
  background: var(--research-surface);
  font-size: 11.5px;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bioeyes-step-pill-ok {
  border-color: color-mix(in srgb, var(--research-ok) 36%, var(--research-border));
}
.bioeyes-step-pill-ok .bioeyes-step-glyph { color: var(--research-ok); font-weight: 700; }
.bioeyes-step-pill-info {
  border-color: color-mix(in srgb, var(--research-info) 40%, var(--research-border));
}
.bioeyes-step-pill-info .bioeyes-step-glyph { color: var(--research-info); font-weight: 700; }
.bioeyes-step-pill-warn {
  border-color: color-mix(in srgb, var(--research-warn) 42%, var(--research-border));
}
.bioeyes-step-pill-warn .bioeyes-step-glyph { color: var(--research-warn); font-weight: 700; }
.bioeyes-step-pill-error {
  border-color: color-mix(in srgb, var(--research-error) 45%, var(--research-border));
}
.bioeyes-step-pill-error .bioeyes-step-glyph { color: var(--research-error); font-weight: 700; }
.bioeyes-artifact-chip {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 9px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-surface);
  text-align: left;
  font-size: 12px;
  min-width: 0;
}
.bioeyes-artifact-chip:hover:not(:disabled) {
  background: var(--research-hover);
  border-color: var(--research-border-strong);
}
.bioeyes-artifact-chip-active {
  border-color: var(--research-accent);
  background: color-mix(in srgb, var(--research-accent) 8%, var(--research-bg));
}

/* Typography & Controls */
.bioeyes-research h2 { font-size: 14.5px; font-weight: 600; margin: 0 0 8px; }
.bioeyes-research h3 { font-size: 13px; font-weight: 600; margin: 0 0 6px; }
.bioeyes-research h4 { font-size: 12.5px; font-weight: 600; margin: 0 0 4px; }
.bioeyes-research p { margin: 4px 0; }
.bioeyes-muted { color: var(--research-muted); font-size: 12px; }
.bioeyes-mono { font-family: var(--research-mono); font-size: 12px; }
.bioeyes-truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.bioeyes-research button,
.bioeyes-research input,
.bioeyes-research textarea,
.bioeyes-research select {
  min-height: 30px;
  padding: 4px 10px;
  border: 1px solid var(--research-border);
  border-radius: 6px;
  font: inherit;
  color: inherit;
  background: var(--research-surface);
  max-width: 100%;
  min-width: 0;
}
.bioeyes-cockpit button,
.bioeyes-cockpit input,
.bioeyes-cockpit select,
.bioeyes-cockpit textarea,
.bioeyes-research-panel button,
.bioeyes-research-panel input,
.bioeyes-research-panel select,
.bioeyes-research-panel textarea {
  min-height: 27px;
  padding: 3px 8px;
  max-width: 100%;
}
.bioeyes-research button { cursor: pointer; }
.bioeyes-research button:hover:not(:disabled) { background: var(--research-hover); }
.bioeyes-research button:disabled { cursor: default; opacity: .5; }
.bioeyes-research :is(button,input,textarea,select,a):focus-visible {
  outline: 2px solid var(--research-accent);
  outline-offset: 2px;
}

.bioeyes-research .bioeyes-research-primary {
  color: var(--research-accent-fg);
  background: var(--dsw-alias-button-primary-fill, var(--research-accent));
  border-color: transparent;
  font-weight: 500;
}
.bioeyes-research .bioeyes-research-primary:hover:not(:disabled) {
  background: var(--dsw-alias-button-primary-hover, color-mix(in srgb, var(--research-accent) 85%, #000000));
}
.bioeyes-research .bioeyes-btn-danger {
  color: var(--research-error);
  border-color: color-mix(in srgb, var(--research-error) 45%, var(--research-border));
}
.bioeyes-research .bioeyes-btn-compact {
  min-height: 24px;
  padding: 2px 7px;
  font-size: 12px;
}
.bioeyes-research .bioeyes-link-btn {
  min-height: auto;
  padding: 2px 4px;
  border: none;
  border-radius: 4px;
  background: transparent;
  color: var(--research-accent);
  font-size: 12px;
  font-weight: 500;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  white-space: nowrap;
}
.bioeyes-research .bioeyes-link-btn:hover:not(:disabled) {
  background: var(--research-hover);
  text-decoration: underline;
}

/* Layout helpers */
.bioeyes-row {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
  min-width: 0;
}
.bioeyes-row-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.bioeyes-stack {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
}
.bioeyes-grid-2 {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 12px;
  min-width: 0;
}
.bioeyes-dual-pane {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(340px, 100%), 1fr));
  gap: 12px;
  align-items: start;
  min-width: 0;
}
.bioeyes-split-preview {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr));
  gap: 12px;
  align-items: start;
  min-width: 0;
}
.bioeyes-kpi-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr));
  gap: 10px;
  min-width: 0;
}
.bioeyes-form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
  gap: 8px 10px;
  min-width: 0;
}
.bioeyes-field {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}
.bioeyes-field label {
  font-size: 12px;
  color: var(--research-muted);
}
.bioeyes-grow {
  flex: 1 1 140px;
  min-width: 0;
  max-width: 100%;
}

/* Cards */
.bioeyes-card {
  padding: 12px 14px;
  border: 1px solid var(--research-border);
  border-radius: 9px;
  background: var(--research-surface);
  overflow-wrap: anywhere;
  min-width: 0;
}
.bioeyes-cockpit .bioeyes-card,
.bioeyes-research-panel .bioeyes-card {
  padding: 9px 10px;
}
.bioeyes-card-subtle {
  padding: 8px 10px;
  border: 1px solid var(--research-border);
  border-radius: 7px;
  background: var(--research-bg);
  overflow-wrap: anywhere;
  min-width: 0;
}
.bioeyes-cockpit-card .bioeyes-card-subtle {
  background: var(--research-surface);
}
.bioeyes-kpi {
  padding: 10px 12px;
  border: 1px solid var(--research-border);
  border-radius: 8px;
  background: var(--research-surface);
  min-width: 0;
}
.bioeyes-kpi-label {
  font-size: 11.5px;
  color: var(--research-muted);
}
.bioeyes-kpi-value {
  font-size: 18px;
  font-weight: 600;
  margin-top: 2px;
}

/* Onboarding Checklist & Progress */
.bioeyes-checklist {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bioeyes-check-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 8px;
  padding: 7px 9px;
  border: 1px solid var(--research-border);
  border-radius: 7px;
  background: var(--research-bg);
  min-width: 0;
}
.bioeyes-check-item-done {
  border-color: color-mix(in srgb, var(--research-ok) 35%, var(--research-border));
}
.bioeyes-progress-bar {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: var(--research-surface-2);
  overflow: hidden;
  border: 1px solid var(--research-border);
}
.bioeyes-progress-fill {
  height: 100%;
  background: var(--research-accent);
  transition: width 0.2s ease;
}
.bioeyes-progress-fill-ok { background: var(--research-ok); }
.bioeyes-progress-fill-error { background: var(--research-error); }
.bioeyes-progress-fill-warn { background: var(--research-warn); }

/* Badges & Pills */
.bioeyes-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 500;
  border: 1px solid var(--research-border);
  background: var(--research-surface-2);
  color: var(--research-text);
  white-space: nowrap;
  max-width: 100%;
}
.bioeyes-badge-ok {
  color: var(--research-ok);
  border-color: color-mix(in srgb, var(--research-ok) 40%, var(--research-border));
  background: color-mix(in srgb, var(--research-ok) 12%, transparent);
}
.bioeyes-badge-warn {
  color: var(--research-warn);
  border-color: color-mix(in srgb, var(--research-warn) 40%, var(--research-border));
  background: color-mix(in srgb, var(--research-warn) 12%, transparent);
}
.bioeyes-badge-error {
  color: var(--research-error);
  border-color: color-mix(in srgb, var(--research-error) 45%, var(--research-border));
  background: color-mix(in srgb, var(--research-error) 12%, transparent);
}
.bioeyes-badge-info {
  color: var(--research-info);
  border-color: color-mix(in srgb, var(--research-info) 40%, var(--research-border));
  background: color-mix(in srgb, var(--research-info) 12%, transparent);
}

/* DAG Visualization */
.bioeyes-dag-scroll {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--research-border);
  border-radius: 8px;
  background: var(--research-bg);
  padding: 4px;
}
.bioeyes-dag-svg {
  display: block;
}
.bioeyes-dag-node {
  cursor: pointer;
}
.bioeyes-dag-node:hover rect {
  filter: brightness(0.97);
}
.bioeyes-dag-node:focus-visible {
  outline: 2px solid var(--research-accent);
  outline-offset: 2px;
}
.bioeyes-dag-inspector {
  margin-top: 6px;
}

/* Review Findings */
.bioeyes-finding {
  padding: 8px 10px;
  border: 1px solid var(--research-border);
  border-left-width: 3px;
  border-radius: 6px;
  background: var(--research-bg);
  margin-top: 6px;
  min-width: 0;
}
.bioeyes-cockpit-card .bioeyes-finding {
  background: var(--research-surface);
}
.bioeyes-sev-critical { border-left-color: var(--research-error); }
.bioeyes-sev-high { border-left-color: color-mix(in srgb, var(--research-error) 75%, var(--research-warn)); }
.bioeyes-sev-medium { border-left-color: var(--research-warn); }
.bioeyes-sev-low { border-left-color: var(--research-info); }
.bioeyes-sev-info { border-left-color: var(--research-muted); }

/* Tables */
.bioeyes-table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--research-border);
  border-radius: 6px;
}
.bioeyes-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}
.bioeyes-table th,
.bioeyes-table td {
  padding: 6px 8px;
  border-bottom: 1px solid var(--research-border);
  text-align: left;
  vertical-align: top;
}
.bioeyes-table th {
  font-weight: 600;
  color: var(--research-muted);
  background: var(--research-bg);
  white-space: nowrap;
}
.bioeyes-table tr:last-child td { border-bottom: none; }

/* Code / Previews / Markdown / Images */
.bioeyes-pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 340px;
  overflow: auto;
  padding: 9px 10px;
  margin: 6px 0 0;
  background: var(--research-bg);
  border: 1px solid var(--research-border);
  border-radius: 6px;
  font-family: var(--research-mono);
  font-size: 12px;
}
.bioeyes-cockpit .bioeyes-pre {
  max-height: 220px;
}
.bioeyes-markdown {
  padding: 10px 12px;
  margin-top: 6px;
  background: var(--research-bg);
  border: 1px solid var(--research-border);
  border-radius: 6px;
  max-height: 400px;
  overflow: auto;
  overflow-wrap: anywhere;
}
.bioeyes-markdown h1 { font-size: 15px; margin: 10px 0 6px; }
.bioeyes-markdown h2 { font-size: 14px; margin: 10px 0 5px; }
.bioeyes-markdown h3 { font-size: 13px; margin: 8px 0 4px; }
.bioeyes-markdown h4 { font-size: 12.5px; margin: 6px 0 4px; }
.bioeyes-markdown ul, .bioeyes-markdown ol { margin: 4px 0; padding-left: 20px; }
.bioeyes-markdown li { margin: 2px 0; }
.bioeyes-markdown blockquote {
  margin: 6px 0;
  padding: 4px 10px;
  border-left: 3px solid var(--research-border-strong);
  color: var(--research-muted);
}
.bioeyes-markdown code {
  font-family: var(--research-mono);
  font-size: 11.5px;
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--research-surface-2);
}
.bioeyes-markdown hr {
  border: none;
  border-top: 1px solid var(--research-border);
  margin: 8px 0;
}
.bioeyes-preview-img {
  display: block;
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
  border-radius: 6px;
  border: 1px solid var(--research-border);
  background: var(--research-bg);
  margin-top: 6px;
}
.bioeyes-cockpit .bioeyes-preview-img {
  max-height: 220px;
}
.bioeyes-mark {
  background: color-mix(in srgb, var(--research-warn) 28%, transparent);
  color: inherit;
  border-radius: 3px;
  padding: 0 2px;
  font-weight: 600;
}

/* File rows & Panes */
.bioeyes-pane-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 360px;
  overflow-y: auto;
  min-width: 0;
}
.bioeyes-file-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 6px 10px;
  padding: 6px 9px;
  border: 1px solid var(--research-border);
  border-radius: 6px;
  background: var(--research-bg);
  min-width: 0;
}
.bioeyes-file-row > * {
  min-width: 0;
  overflow-wrap: anywhere;
}
.bioeyes-file-row-selected {
  border-color: var(--research-accent);
  background: color-mix(in srgb, var(--research-accent) 7%, var(--research-bg));
}

/* Confirmation & SSH Modal Overlay */
.bioeyes-modal-backdrop {
  position: fixed;
  inset: 0;
  background: var(--research-backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 950;
}
.bioeyes-modal {
  width: min(520px, 100%);
  max-height: 90vh;
  overflow: auto;
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--research-border-strong);
  background: var(--research-bg);
  box-shadow: var(--research-shadow);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.bioeyes-modal-lg {
  width: min(680px, 100%);
}
.bioeyes-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--research-border);
}
.bioeyes-modal-details {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 240px;
  overflow: auto;
}
.bioeyes-transfer-policy-group {
  border: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.bioeyes-transfer-policy-group legend {
  padding: 0;
  margin-bottom: 4px;
  font-weight: 600;
}
.bioeyes-transfer-policy-option {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-surface);
  cursor: pointer;
}
.bioeyes-transfer-policy-option-active {
  border-color: var(--research-accent);
  background: color-mix(in srgb, var(--research-accent) 8%, var(--research-bg));
}

/* Notices, Toasts & Alerts */
.bioeyes-research [role="alert"] {
  color: var(--research-error);
  overflow-wrap: anywhere;
}
.bioeyes-notice {
  padding: 8px 10px;
  border-radius: 7px;
  border: 1px solid var(--research-border);
  background: var(--research-surface-2);
  font-size: 12.5px;
}
.bioeyes-toast {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--research-border);
  border-left-width: 4px;
  font-size: 12.5px;
  background: var(--research-surface);
}
.bioeyes-toast-ok {
  border-color: color-mix(in srgb, var(--research-ok) 40%, var(--research-border));
  border-left-color: var(--research-ok);
  background: color-mix(in srgb, var(--research-ok) 9%, var(--research-surface));
}
.bioeyes-toast-error {
  border-color: color-mix(in srgb, var(--research-error) 45%, var(--research-border));
  border-left-color: var(--research-error);
  background: color-mix(in srgb, var(--research-error) 9%, var(--research-surface));
  color: var(--research-error);
}
.bioeyes-toast-info {
  border-color: color-mix(in srgb, var(--research-info) 40%, var(--research-border));
  border-left-color: var(--research-info);
  background: color-mix(in srgb, var(--research-info) 9%, var(--research-surface));
}
.bioeyes-research-empty {
  color: var(--research-muted);
  max-width: 56ch;
}
.bioeyes-research-empty h2 { color: var(--research-text); }

/* Responsive Narrow Layouts */
@media (max-width: 980px) {
  .bioeyes-workbench-page[data-workbench-page="files"] {
    overflow-y: auto;
  }
  .bioeyes-files-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    min-height: 360px;
    overflow: visible;
  }
  .bioeyes-files-pane:nth-child(2) {
    border-right: none;
  }
  .bioeyes-files-pane:last-child {
    grid-column: 1 / -1;
    border-top: 1px solid var(--research-border);
  }
}
@media (max-width: 820px) {
  .bioeyes-workbench-body {
    overflow-y: auto;
  }
  .bioeyes-workbench-page {
    height: auto;
    overflow: visible;
  }
  .bioeyes-master-detail:not(.bioeyes-library-layout) {
    grid-template-columns: 1fr;
  }
  .bioeyes-master-rail:not(.bioeyes-library-nav) {
    border-right: none;
    border-bottom: 1px solid var(--research-border);
    max-height: 280px;
  }
}
@container bioeyes-library (max-width: 780px) {
  .bioeyes-library-layout {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
  }
  .bioeyes-library-nav {
    flex-direction: row;
    overflow-x: auto;
    overflow-y: hidden;
    border-right: none;
    border-bottom: 1px solid var(--research-border);
    padding: 7px 10px;
  }
  .bioeyes-library-nav > div {
    display: flex;
    flex: none;
    flex-direction: row;
    align-items: center;
    border: none;
    padding: 0;
  }
  .bioeyes-library-nav > div > span {
    display: none;
  }
  .bioeyes-library-nav .bioeyes-nav-item {
    width: auto;
    white-space: nowrap;
  }
}
@container bioeyes-library-content (max-width: 500px) {
  .bioeyes-library-toolbar {
    max-height: 38%;
  }
  .bioeyes-library-search input {
    flex-basis: 12rem;
  }
  .bioeyes-library-filters {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    align-items: start;
  }
  .bioeyes-library-filter {
    align-items: flex-start;
    flex-direction: column;
  }
  .bioeyes-library-filter select {
    width: 100%;
    min-width: 0;
  }
  .bioeyes-library-split {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: minmax(0, 2fr) minmax(0, 3fr);
  }
  .bioeyes-library-skill-split {
    grid-template-rows: minmax(0, 1fr) minmax(0, 3fr);
  }
  .bioeyes-library-corpus-split {
    min-height: 250px;
    grid-template-rows: minmax(0, 1fr) minmax(0, 3fr);
  }
  .bioeyes-param-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@container bioeyes-library-content (max-width: 500px) or (max-height: 330px) {
  .bioeyes-library-inspector:not(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) {
    overflow-y: auto;
    overscroll-behavior-y: contain;
  }
  .bioeyes-library-inspector:not(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) .bioeyes-library-inspector-body {
    flex: none;
    overflow: visible;
  }
  :is(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) {
    padding: 8px;
    gap: 5px;
  }
  :is(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) .bioeyes-library-inspector-head {
    gap: 4px;
  }
  :is(.bioeyes-library-skill-inspector, .bioeyes-library-result-inspector) .bioeyes-library-inspector-footer {
    gap: 4px;
    padding-top: 4px;
  }
}
@media (max-width: 680px) {
  .bioeyes-files-grid {
    grid-template-columns: 1fr;
  }
  .bioeyes-files-pane {
    border-right: none;
    border-bottom: 1px solid var(--research-border);
  }
  .bioeyes-files-pane:last-child {
    border-bottom: none;
    border-top: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .bioeyes-dot-pulse,
  .bioeyes-spinner {
    animation: none;
  }
}
`;
