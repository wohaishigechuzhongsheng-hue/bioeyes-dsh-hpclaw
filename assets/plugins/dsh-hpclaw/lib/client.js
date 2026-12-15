window.__ModuleLoader__.load({id:"dsh-hpclaw",factory:(require)=>{var module={exports:{}};var exports=module.exports;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/client.mjs
var client_exports = {};
__export(client_exports, {
  UpdateDialog: () => UpdateDialog,
  Workbench: () => Workbench,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var import_react9 = __toESM(require("react"), 1);

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-client.mjs
var import_react = __toESM(require("react"), 1);

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-style.mjs
var RESEARCH_STYLE_ID = "bioeyes-research-style";
var researchCss = `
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

/* DSH Right-Sidebar\u300C\u5F00\u59CB\u300DGuide Launcher Scroll Adaptation
   (ensures all guide entries including \u79D1\u7814 and the bottom \u6DFB\u52A0/\u66F4\u591A menu remain scrollable & clickable) */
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

/* Main Workbench Shell (Left Main Page \u2014 3 Dedicated Pages) */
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

/* Master-Detail 2-Col Layout (\u2460 \u5B9E\u9A8C\u53F0 & \u2462 \u79D1\u7814\u8D44\u6599\u5E93) */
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

/* Compact Cluster Strip + 3-Col Dual-Pane Files & Slide Preview (\u2461 \u96C6\u7FA4\u4E0E\u6587\u4EF6) */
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

/* Zero-Tab Right Cockpit (Right Sidebar\u300C\u79D1\u7814\u300D) */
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

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-client-store.mjs
var WORKBENCH_TABS = Object.freeze([
  "experiments",
  "files",
  "library"
]);
var WORKBENCH_TAB_ALIASES = Object.freeze({
  experiments: "experiments",
  overview: "experiments",
  batches: "experiments",
  files: "files",
  cluster: "files",
  library: "library",
  resources: "library",
  api: "api",
  mcp: "api",
  webapis: "api",
  viz: "viz",
  visualization: "viz"
});
function normalizeWorkbenchTab(tab) {
  if (typeof tab !== "string") return "experiments";
  const key = tab.trim().toLowerCase();
  return WORKBENCH_TAB_ALIASES[key] || "experiments";
}
var DEFAULT_POLL_MS = 5e3;
var DEFAULT_EVENTS_URL = "api/dsh-hpclaw/research/events";
var SSE_RECONNECT_DELAYS_MS = Object.freeze([5e3, 15e3, 3e4, 6e4]);
var ACTION_TOPICS = Object.freeze({
  reconcileBatch: ["batches"],
  stageWorkflow: ["workflows", "batches"],
  adoptWorkflow: ["workflows"],
  revokeWorkflow: ["workflows"],
  stageSkill: ["resources"],
  adoptSkill: ["resources"],
  revokeSkill: ["resources"],
  pauseRetrieval: ["retrieval"],
  resumeRetrieval: ["retrieval"],
  cancelRetrieval: ["retrieval"],
  registerCorpus: ["retrieval"],
  importCorpus: ["retrieval"]
});
var WILDCARD_TOPICS = /* @__PURE__ */ new Set(["", "all", "poll", "visibility", "update", "research", "tick"]);
var INITIAL_STATE = Object.freeze({
  selectedBatchId: "",
  selectedBatchSessionId: "",
  selectedSshSessionId: "",
  activeWorkbenchTab: "experiments",
  selectedPreviewFile: null,
  filesModeRequest: null,
  statusDrawerOpen: false,
  sshModalOpen: false,
  libraryCategory: "",
  revision: 0,
  topicRevisions: Object.freeze({}),
  sseStatus: "idle",
  // 'idle' | 'connecting' | 'connected' | 'fallback'
  reconnectAttempts: 0,
  lastEvent: null
});
function isDocumentHidden() {
  return typeof globalThis.document !== "undefined" && globalThis.document !== null && globalThis.document.visibilityState === "hidden";
}
function parseEventData(raw) {
  if (raw === void 0 || raw === null || raw === "") return null;
  if (typeof raw !== "string") return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return { raw };
  }
}
function topicsForEvent(event) {
  if (!event || typeof event !== "object") return ["all"];
  const rawTopic = typeof event.topic === "string" && event.topic.trim() ? event.topic.trim().toLowerCase() : typeof event.type === "string" ? event.type.trim().toLowerCase() : "";
  if (rawTopic === "action") {
    const mapped = event.action ? ACTION_TOPICS[event.action] : null;
    return mapped ? [...mapped, "action"] : ["all"];
  }
  if (WILDCARD_TOPICS.has(rawTopic)) return ["all"];
  return [rawTopic];
}
function normalizePreviewRequest(request, seq) {
  if (!request || typeof request !== "object") return null;
  const targetPath = typeof request.path === "string" ? request.path.trim() : "";
  if (!targetPath) return null;
  const batchId = typeof request.batchId === "string" ? request.batchId.trim() : "";
  const sshSessionId = typeof request.sshSessionId === "string" ? request.sshSessionId.trim() : "";
  const rawSource = typeof request.source === "string" ? request.source.trim().toLowerCase() : "";
  const source = ["batch", "remote", "local"].includes(rawSource) ? rawSource : batchId ? "batch" : sshSessionId ? "remote" : "local";
  return Object.freeze({
    source,
    path: targetPath,
    batchId,
    sshSessionId,
    seq
  });
}
function selectTopicRevision(snapshot, topics = []) {
  const map = snapshot?.topicRevisions;
  if (!map || typeof map !== "object") return snapshot?.revision || 0;
  let total = map.all || 0;
  for (const topic of topics) {
    total += map[topic] || 0;
  }
  return total;
}
function createResearchClientStore() {
  let state = { ...INITIAL_STATE };
  const listeners = /* @__PURE__ */ new Set();
  let previewSeq = 0;
  let filesModeSeq = 0;
  let syncRefs = 0;
  let syncConfig = {
    url: DEFAULT_EVENTS_URL,
    pollMs: DEFAULT_POLL_MS,
    reconnectDelays: SSE_RECONNECT_DELAYS_MS,
    eventNames: ["research", "update", "tick"]
  };
  let eventSource = null;
  let pollTimer = null;
  let reconnectTimer = null;
  let reconnectAttempts = 0;
  let visibilityAttached = false;
  let pausedWhileHidden = false;
  function emit() {
    for (const listener of [...listeners]) {
      try {
        listener();
      } catch {
      }
    }
  }
  function update(patch) {
    let changed = false;
    const next = { ...state };
    for (const [key, value] of Object.entries(patch)) {
      if (!Object.is(next[key], value)) {
        next[key] = value;
        changed = true;
      }
    }
    if (!changed) return state;
    state = Object.freeze(next);
    emit();
    return state;
  }
  function clearPollTimer() {
    if (pollTimer !== null) {
      clearTimeout(pollTimer);
      pollTimer = null;
    }
  }
  function clearReconnectTimer() {
    if (reconnectTimer !== null) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
  }
  function closeEventSource() {
    if (eventSource) {
      try {
        eventSource.close?.();
      } catch {
      }
      eventSource = null;
    }
  }
  function detachVisibility() {
    if (visibilityAttached && typeof globalThis.document?.removeEventListener === "function") {
      globalThis.document.removeEventListener("visibilitychange", handleVisibilityChange);
    }
    visibilityAttached = false;
    pausedWhileHidden = false;
  }
  function attachVisibility() {
    if (!visibilityAttached && typeof globalThis.document?.addEventListener === "function") {
      globalThis.document.addEventListener("visibilitychange", handleVisibilityChange);
      visibilityAttached = true;
    }
  }
  function bumpRevision(event = null) {
    const nextTopics = { ...state.topicRevisions || {} };
    for (const topic of topicsForEvent(event)) {
      nextTopics[topic] = (nextTopics[topic] || 0) + 1;
    }
    return update({
      revision: state.revision + 1,
      topicRevisions: Object.freeze(nextTopics),
      ...event ? { lastEvent: Object.freeze({ ...event, at: event.at || Date.now() }) } : {}
    });
  }
  function schedulePoll() {
    clearPollTimer();
    if (syncRefs <= 0) return;
    if (eventSource && state.sseStatus === "connected") return;
    if (isDocumentHidden()) {
      pausedWhileHidden = true;
      return;
    }
    pausedWhileHidden = false;
    pollTimer = setTimeout(() => {
      pollTimer = null;
      if (syncRefs <= 0) return;
      if (isDocumentHidden()) {
        pausedWhileHidden = true;
        return;
      }
      bumpRevision({ topic: "poll" });
      schedulePoll();
    }, syncConfig.pollMs);
  }
  function scheduleReconnect() {
    clearReconnectTimer();
    if (syncRefs <= 0) return;
    if (typeof globalThis.EventSource !== "function") return;
    if (isDocumentHidden()) {
      pausedWhileHidden = true;
      return;
    }
    const delays = Array.isArray(syncConfig.reconnectDelays) && syncConfig.reconnectDelays.length ? syncConfig.reconnectDelays : SSE_RECONNECT_DELAYS_MS;
    const delayMs = delays[Math.min(reconnectAttempts, delays.length - 1)];
    reconnectAttempts += 1;
    update({ reconnectAttempts });
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      if (syncRefs <= 0 || isDocumentHidden()) return;
      startSync({ preserveBackoff: true });
    }, delayMs);
  }
  function handleVisibilityChange() {
    if (syncRefs <= 0) return;
    if (isDocumentHidden()) {
      clearPollTimer();
      clearReconnectTimer();
      pausedWhileHidden = true;
      return;
    }
    if (pausedWhileHidden) {
      pausedWhileHidden = false;
      bumpRevision({ topic: "visibility" });
      if (!eventSource || state.sseStatus !== "connected") {
        if (typeof globalThis.EventSource === "function") {
          reconnectAttempts = 0;
          update({ reconnectAttempts: 0 });
          startSync({ preserveBackoff: false });
        } else {
          schedulePoll();
        }
      }
    }
  }
  function startFallbackPolling({ allowReconnect = true } = {}) {
    closeEventSource();
    update({ sseStatus: "fallback" });
    schedulePoll();
    if (allowReconnect) {
      scheduleReconnect();
    }
  }
  function startSync({ preserveBackoff = false } = {}) {
    attachVisibility();
    clearReconnectTimer();
    if (!preserveBackoff) {
      reconnectAttempts = 0;
    }
    const EventSourceCtor = globalThis.EventSource;
    if (typeof EventSourceCtor === "function") {
      try {
        closeEventSource();
        clearPollTimer();
        update({ sseStatus: "connecting", reconnectAttempts });
        const source = new EventSourceCtor(syncConfig.url);
        eventSource = source;
        const onOpen = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          reconnectAttempts = 0;
          clearPollTimer();
          clearReconnectTimer();
          update({ sseStatus: "connected", reconnectAttempts: 0 });
        };
        const onReady = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          reconnectAttempts = 0;
          clearPollTimer();
          clearReconnectTimer();
          update({ sseStatus: "connected", reconnectAttempts: 0 });
        };
        const onEvent = (event) => {
          if (eventSource !== source || syncRefs <= 0) return;
          const payload = parseEventData(event?.data);
          bumpRevision({
            seq: payload?.seq ?? null,
            topic: payload?.topic || payload?.type || event?.type || "update",
            sessionId: payload?.sessionId || null,
            at: payload?.at || Date.now(),
            payload
          });
        };
        const onError = () => {
          if (eventSource !== source || syncRefs <= 0) return;
          startFallbackPolling({ allowReconnect: true });
        };
        if (typeof source.addEventListener === "function") {
          source.addEventListener("open", onOpen);
          source.addEventListener("ready", onReady);
          source.addEventListener("message", onEvent);
          source.addEventListener("error", onError);
          for (const eventName of syncConfig.eventNames || []) {
            source.addEventListener(eventName, onEvent);
          }
        } else {
          source.onopen = onOpen;
          source.onmessage = onEvent;
          source.onerror = onError;
        }
        return;
      } catch {
        startFallbackPolling({ allowReconnect: true });
        return;
      }
    }
    startFallbackPolling({ allowReconnect: false });
  }
  function stopSync() {
    closeEventSource();
    clearPollTimer();
    clearReconnectTimer();
    reconnectAttempts = 0;
    detachVisibility();
    update({ sseStatus: "idle", reconnectAttempts: 0 });
  }
  function retainLiveSync(options = {}) {
    const nextUrl = options.url || syncConfig.url || DEFAULT_EVENTS_URL;
    const nextPollMs = Number.isInteger(options.pollMs) && options.pollMs > 0 ? options.pollMs : syncConfig.pollMs || DEFAULT_POLL_MS;
    const nextEventNames = Array.isArray(options.eventNames) ? options.eventNames : syncConfig.eventNames;
    const nextDelays = Array.isArray(options.reconnectDelays) && options.reconnectDelays.length ? options.reconnectDelays : syncConfig.reconnectDelays;
    const urlChanged = syncRefs > 0 && nextUrl !== syncConfig.url;
    syncConfig = {
      url: nextUrl,
      pollMs: nextPollMs,
      reconnectDelays: nextDelays,
      eventNames: nextEventNames
    };
    syncRefs += 1;
    if (syncRefs === 1 || urlChanged) {
      startSync();
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      syncRefs = Math.max(0, syncRefs - 1);
      if (syncRefs === 0) {
        stopSync();
      }
    };
  }
  function setActiveWorkbenchTab(tab) {
    return update({ activeWorkbenchTab: normalizeWorkbenchTab(tab) });
  }
  function setPreviewRequest(request) {
    if (!request) {
      return update({ selectedPreviewFile: null });
    }
    const normalized = normalizePreviewRequest(request, ++previewSeq);
    if (!normalized) {
      return update({ selectedPreviewFile: null });
    }
    const patch = { selectedPreviewFile: normalized };
    if (normalized.batchId) patch.selectedBatchId = normalized.batchId;
    if (normalized.sshSessionId) patch.selectedSshSessionId = normalized.sshSessionId;
    return update(patch);
  }
  function openBatchOutputs(options = {}) {
    const batchId = typeof options?.batchId === "string" ? options.batchId.trim() : "";
    const sessionId = batchId && typeof options?.sessionId === "string" ? options.sessionId.trim() : "";
    const patch = {
      activeWorkbenchTab: "files",
      selectedPreviewFile: null,
      filesModeRequest: Object.freeze({
        mode: "batch",
        batchId,
        sessionId,
        clearPreview: true,
        seq: ++filesModeSeq
      })
    };
    if (batchId) {
      patch.selectedBatchId = batchId;
      patch.selectedBatchSessionId = sessionId;
    }
    return update(patch);
  }
  function openWorkbenchTab(tab, options = null) {
    const patch = { activeWorkbenchTab: normalizeWorkbenchTab(tab) };
    if (options && typeof options === "object") {
      if (typeof options.batchId === "string") {
        patch.selectedBatchId = options.batchId;
        if (typeof options.sessionId === "string") {
          patch.selectedBatchSessionId = options.batchId ? options.sessionId : "";
        }
      }
      if (typeof options.sshSessionId === "string") {
        patch.selectedSshSessionId = options.sshSessionId;
      }
      if ("preview" in options) {
        patch.selectedPreviewFile = options.preview ? normalizePreviewRequest(options.preview, ++previewSeq) : null;
      }
      if (options.filesMode === "batch" || options.filesMode === "remote") {
        const reqBatchId = typeof options.batchId === "string" ? options.batchId.trim() : typeof state.selectedBatchId === "string" ? state.selectedBatchId : "";
        const reqSessionId = reqBatchId && typeof options.sessionId === "string" ? options.sessionId.trim() : reqBatchId && typeof state.selectedBatchSessionId === "string" ? state.selectedBatchSessionId : "";
        patch.filesModeRequest = Object.freeze({
          mode: options.filesMode,
          batchId: reqBatchId,
          sessionId: reqSessionId,
          clearPreview: "preview" in options ? !options.preview : false,
          seq: ++filesModeSeq
        });
      }
      if (typeof options.statusDrawerOpen === "boolean") {
        patch.statusDrawerOpen = options.statusDrawerOpen;
      }
      if (typeof options.sshModalOpen === "boolean") {
        patch.sshModalOpen = options.sshModalOpen;
      }
      if (typeof options.libraryCategory === "string") {
        patch.libraryCategory = options.libraryCategory;
      }
    }
    return update(patch);
  }
  return Object.freeze({
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    getSnapshot() {
      return state;
    },
    setSelectedBatch(batchId, sessionId = "") {
      return update({
        selectedBatchId: typeof batchId === "string" ? batchId : "",
        selectedBatchSessionId: typeof batchId === "string" && batchId && typeof sessionId === "string" ? sessionId : ""
      });
    },
    setSelectedSshSession(sshSessionId) {
      return update({
        selectedSshSessionId: typeof sshSessionId === "string" ? sshSessionId : ""
      });
    },
    setActiveWorkbenchTab,
    openWorkbenchTab,
    openBatchOutputs,
    setPreviewRequest,
    clearPreviewRequest() {
      return update({ selectedPreviewFile: null });
    },
    setStatusDrawerOpen(open) {
      return update({ statusDrawerOpen: Boolean(open) });
    },
    toggleStatusDrawer() {
      return update({ statusDrawerOpen: !state.statusDrawerOpen });
    },
    setSshModalOpen(open) {
      return update({ sshModalOpen: Boolean(open) });
    },
    setLibraryCategory(category) {
      return update({ libraryCategory: typeof category === "string" ? category.trim() : "" });
    },
    bumpRevision,
    retainLiveSync,
    reset() {
      syncRefs = 0;
      previewSeq = 0;
      filesModeSeq = 0;
      stopSync();
      state = { ...INITIAL_STATE };
      emit();
    }
  });
}
var researchStore = createResearchClientStore();

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-client.mjs
var RESEARCH_TAB_ID = "bioeyes-research";
var API = "api/dsh-hpclaw/research";
var h = import_react.default.createElement;
function shallowResearchStateEqual(a, b) {
  if (Object.is(a, b)) return true;
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false;
  const aKeys = Object.keys(a);
  const bKeys = Object.keys(b);
  return aKeys.length === bKeys.length && aKeys.every((key) => Object.is(a[key], b[key]));
}
function useResearchStoreSelector(selector, equal = Object.is) {
  const selectorRef = (0, import_react.useRef)(selector);
  const equalRef = (0, import_react.useRef)(equal);
  const snapshotRef = (0, import_react.useRef)({ ready: false, value: null });
  const getSnapshotRef = (0, import_react.useRef)(null);
  selectorRef.current = selector;
  equalRef.current = equal;
  if (!getSnapshotRef.current) {
    getSnapshotRef.current = () => {
      const next = selectorRef.current(researchStore.getSnapshot());
      if (!snapshotRef.current.ready || !equalRef.current(snapshotRef.current.value, next)) {
        snapshotRef.current = { ready: true, value: next };
      }
      return snapshotRef.current.value;
    };
  }
  return (0, import_react.useSyncExternalStore)(researchStore.subscribe, getSnapshotRef.current, getSnapshotRef.current);
}
var EXECUTION_LABELS = {
  preparing: "\u51C6\u5907\u4E2D",
  completed: "\u5DF2\u5B8C\u6210",
  partial: "\u90E8\u5206\u5B8C\u6210",
  failed: "\u5931\u8D25"
};
var BATCH_LABELS = {
  ...EXECUTION_LABELS,
  prepared: "\u5DF2\u51C6\u5907",
  preallocated: "\u9884\u5206\u914D",
  queued: "\u5DF2\u6392\u961F",
  submitting: "\u63D0\u4EA4\u4E2D",
  running: "\u8FD0\u884C\u4E2D",
  paused: "\u5DF2\u6682\u505C",
  cancelled: "\u5DF2\u53D6\u6D88",
  canceled: "\u5DF2\u53D6\u6D88",
  blocked: "\u4F9D\u8D56\u672A\u901A\u8FC7",
  unknown: "\u5F85\u786E\u8BA4",
  "needs-reconcile": "\u5F85\u540C\u6B65"
};
var RESOURCE_LABELS = {
  candidate: "\u5019\u9009",
  staged: "\u5F85\u91C7\u7528\u65B9\u6848",
  active: "\u5DF2\u91C7\u7528",
  revoked: "\u5DF2\u64A4\u56DE",
  archived: "\u5DF2\u5F52\u6863",
  reference: "\u53C2\u8003\u8D44\u6599",
  excluded: "\u5DF2\u6392\u9664"
};
var WORKFLOW_LABELS = {
  candidate: "\u5F85\u91C7\u7528\u65B9\u6848",
  staged: "\u5F85\u91C7\u7528\u65B9\u6848",
  active: "\u5DF2\u91C7\u7528",
  revoked: "\u5DF2\u64A4\u56DE"
};
var SEVERITY_LABELS = {
  critical: "\u4E25\u91CD",
  high: "\u9AD8",
  medium: "\u4E2D",
  low: "\u4F4E",
  info: "\u63D0\u793A"
};
var DISPOSITION_LABELS = {
  open: "\u5F85\u89E3\u51B3",
  resolved: "\u5DF2\u89E3\u51B3",
  unverified: "\u672A\u9A8C\u8BC1",
  "accepted-risk": "\u5DF2\u63A5\u53D7\u98CE\u9669",
  "not-applicable": "\u4E0D\u9002\u7528"
};
var SSH_STATE_LABELS = {
  connected: "\u5DF2\u8FDE\u63A5",
  connecting: "\u8FDE\u63A5\u4E2D",
  disconnected: "\u5DF2\u65AD\u5F00",
  reconnecting: "\u91CD\u8FDE\u4E2D",
  error: "\u8FDE\u63A5\u5F02\u5E38"
};
var JOB_STATUS_LABELS = {
  RUN: "\u8FD0\u884C\u4E2D (RUN)",
  PEND: "\u6392\u961F\u4E2D (PEND)",
  DONE: "\u5DF2\u5B8C\u6210 (DONE)",
  EXIT: "\u5F02\u5E38\u9000\u51FA (EXIT)",
  PSUSP: "\u6302\u8D77 (PSUSP)",
  USUSP: "\u7528\u6237\u6302\u8D77 (USUSP)",
  SSUSP: "\u7CFB\u7EDF\u6302\u8D77 (SSUSP)",
  R: "\u8FD0\u884C\u4E2D (R)",
  PD: "\u6392\u961F\u4E2D (PD)",
  CD: "\u5DF2\u5B8C\u6210 (CD)",
  F: "\u5931\u8D25 (F)",
  CA: "\u5DF2\u53D6\u6D88 (CA)",
  TO: "\u8D85\u65F6 (TO)",
  Q: "\u6392\u961F\u4E2D (Q)",
  C: "\u5DF2\u5B8C\u6210 (C)",
  H: "\u6302\u8D77 (H)",
  running: "\u8FD0\u884C\u4E2D",
  queued: "\u6392\u961F\u4E2D",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88"
};
var TRANSFER_STATE_LABELS = {
  queued: "\u6392\u961F\u4E2D",
  running: "\u4F20\u8F93\u4E2D",
  paused: "\u5DF2\u6682\u505C",
  retrying: "\u91CD\u8BD5\u4E2D",
  completed: "\u5DF2\u5B8C\u6210",
  failed: "\u5931\u8D25",
  cancelled: "\u5DF2\u53D6\u6D88"
};
var CHANNEL_LABELS = {
  lexical: "\u8BCD\u6CD5",
  vector: "\u5411\u91CF",
  api: "\u516C\u5F00\u5E93",
  web: "\u7F51\u9875",
  ncbi: "NCBI",
  crossref: "Crossref",
  github: "GitHub",
  wikipedia: "Wikipedia",
  text: "\u6587\u672C",
  code: "\u4EE3\u7801",
  pdf: "PDF",
  image: "\u56FE\u50CF"
};
var UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/gi;
var SAFE_IMAGE_DATA_URL = /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i;
var MAX_TABLE_COLUMNS = 50;
var GUI_HEADERS = {
  "Content-Type": "application/json",
  "X-BioEyes-Research": "gui"
};
var mountedStyleCount = 0;
var inflightBackendStart = null;
function retainResearchStyle() {
  const doc = globalThis.document;
  if (!doc || !doc.head || typeof doc.createElement !== "function") return () => {
  };
  mountedStyleCount += 1;
  let styleEl = typeof doc.getElementById === "function" ? doc.getElementById(RESEARCH_STYLE_ID) : null;
  if (!styleEl) {
    styleEl = doc.createElement("style");
    styleEl.id = RESEARCH_STYLE_ID;
    styleEl.textContent = researchCss;
    doc.head.appendChild(styleEl);
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    mountedStyleCount = Math.max(0, mountedStyleCount - 1);
    if (mountedStyleCount === 0 && typeof doc.getElementById === "function") {
      const current = doc.getElementById(RESEARCH_STYLE_ID);
      if (current?.parentNode) current.parentNode.removeChild(current);
    }
  };
}
function useResearchStyle() {
  (0, import_react.useEffect)(() => retainResearchStyle(), []);
}
function rawText(value, fallback = "\u2014") {
  if (value === void 0 || value === null || value === "") return fallback;
  return typeof value === "string" ? value : String(value);
}
function text(value, fallback = "\u2014") {
  if (value === void 0 || value === null || value === "") return fallback;
  const result = typeof value === "string" ? value : String(value);
  return result.replace(UUID, "\u5185\u90E8\u6807\u8BC6\u5DF2\u9690\u85CF").replace(/bioeyes-(?:research|review)/gi, "\u79D1\u7814\u6A21\u5F0F");
}
function humanizeReason(reason) {
  if (!reason) return "";
  const str = String(reason).trim();
  if (!str) return "";
  const lower = str.toLowerCase();
  if (lower === "offline candidate" || lower === "model not installed" || lower.includes("embedding model is not installed")) {
    return "\u672C\u5730\u5D4C\u5165\u6A21\u578B\u672A\u5C31\u7EEA\uFF08\u8BCD\u6CD5\u68C0\u7D22\u4E0E\u516C\u5F00\u5E93\u901A\u9053\u4ECD\u53EF\u6B63\u5E38\u4F7F\u7528\uFF09";
  }
  if (lower === "vector channel unavailable") {
    return "\u672C\u5730\u5411\u91CF\u68C0\u7D22\u6682\u672A\u542F\u7528\uFF08\u5F53\u524D\u4F7F\u7528\u8BCD\u6CD5\u68C0\u7D22\u4E0E\u516C\u5F00\u6570\u636E\u5E93\u901A\u9053\uFF09";
  }
  if (lower === "public api channel unavailable") {
    return "\u516C\u5F00\u6570\u636E\u5E93\u901A\u9053\u6682\u4E0D\u53EF\u7528";
  }
  if (lower === "excluded-runtime") return "\u8FD0\u884C\u65F6\u6392\u9664\u9879\uFF08\u4E0D\u63D0\u4F9B\u6587\u672C\u9884\u89C8\uFF09";
  if (lower === "binary") return "\u4E8C\u8FDB\u5236\u6587\u4EF6\uFF08\u4E0D\u652F\u6301\u6587\u672C\u9884\u89C8\uFF09";
  if (lower === "unreadable") return "\u6587\u4EF6\u5185\u5BB9\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6";
  return str;
}
function humanizeSshState(state) {
  if (!state) return "\u5DF2\u8FDE\u63A5";
  return SSH_STATE_LABELS[state] || SSH_STATE_LABELS[String(state).toLowerCase()] || text(state);
}
function humanizeJobStatus(status) {
  if (!status) return "\u72B6\u6001\u672A\u77E5";
  return JOB_STATUS_LABELS[status] || JOB_STATUS_LABELS[String(status).toUpperCase()] || rawText(status);
}
function humanizeTransferState(state) {
  if (!state) return "\u72B6\u6001\u672A\u77E5";
  return TRANSFER_STATE_LABELS[state] || text(state);
}
function errText(error) {
  const raw = error?.message || String(error || "");
  if (!raw) return "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6";
  const lower = raw.toLowerCase();
  if (lower.includes("failed to fetch") || lower.includes("networkerror") || lower.includes("fetch failed")) {
    return "\u65E0\u6CD5\u8FDE\u63A5\u5230\u672C\u5730 DSH \u79D1\u7814\u670D\u52A1\uFF0C\u8BF7\u786E\u8BA4 DSH \u684C\u9762\u7AEF\u6B63\u5728\u8FD0\u884C\u3002";
  }
  if (lower.includes("aborted") || lower.includes("aborterror")) {
    return "\u8BF7\u6C42\u5DF2\u53D6\u6D88\u3002";
  }
  if (lower.includes("timeout") || lower.includes("timed out")) {
    return "\u8BF7\u6C42\u8D85\u65F6\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002";
  }
  return text(raw, "\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6");
}
function shortHash(value, len = 10) {
  if (typeof value !== "string" || !value) return "\u2014";
  return value.length > len ? value.slice(0, len) : value;
}
function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "\u2014";
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GiB`;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${bytes} B`;
}
function formatSpeed(bytesPerSecond) {
  if (!Number.isFinite(bytesPerSecond) || bytesPerSecond <= 0) return "";
  return `${formatBytes(bytesPerSecond)}/s`;
}
function formatDateTime(value) {
  if (!value) return "\u2014";
  try {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? rawText(value) : date.toLocaleString();
  } catch {
    return rawText(value);
  }
}
function clipUtf8(value, maxBytes = 1e4) {
  const str = typeof value === "string" ? value : String(value ?? "");
  if (!str) return "";
  let bytes = 0;
  let end = 0;
  for (let i = 0; i < str.length; ) {
    const cp = str.codePointAt(i);
    const charBytes = cp <= 127 ? 1 : cp <= 2047 ? 2 : cp <= 65535 ? 3 : 4;
    const step = cp > 65535 ? 2 : 1;
    if (bytes + charBytes > maxBytes) {
      return `${str.slice(0, end)}
\u2026\uFF08\u5DF2\u6309 16 KiB \u4E0A\u4E0B\u6587\u4E0A\u9650\u5B89\u5168\u622A\u65AD\uFF09`;
    }
    bytes += charBytes;
    i += step;
    end = i;
  }
  return str;
}
function backendStatusInfo(bridge) {
  const phase = bridge?.phase || (bridge?.ready ? "ready" : "stopped");
  if (phase === "ready" || bridge?.ready === true) return { phase: "ready", label: "\u5DF2\u5C31\u7EEA", tone: "ok" };
  if (phase === "starting") return { phase: "starting", label: "\u542F\u52A8\u4E2D", tone: "info" };
  if (phase === "failed" || bridge?.error) return { phase: "failed", label: "\u5F02\u5E38", tone: "error" };
  return { phase: "stopped", label: "\u6309\u9700\u5F85\u547D", tone: "neutral" };
}
function reviewStatus(review) {
  if (!review) return "\u5C1A\u672A\u5F00\u59CB";
  if (review.status === "running") return "\u5BA1\u67E5\u4E2D";
  if (review.status === "failed") return "\u5931\u8D25";
  if (review.status === "interrupted") return "\u5DF2\u4E2D\u65AD\uFF08\u5F85\u6062\u590D\uFF09";
  if (review.status === "cancelled" || review.status === "canceled") return "\u5DF2\u53D6\u6D88";
  if (review.status === "completed" && review.verdict === "needs_revision") return "\u5F85\u4FEE\u8BA2";
  if (review.status === "completed" && review.verdict === "ready") return "\u53EF\u4EA4\u4ED8\u5019\u9009";
  return "\u5F85\u5904\u7406";
}
function reviewVerdict(review) {
  const verdict = review?.verdict || review?.result?.verdict;
  if (verdict === "ready") return "\u53EF\u4EA4\u4ED8\u5019\u9009";
  if (verdict === "needs_revision") return "\u5EFA\u8BAE\u4FEE\u8BA2";
  return "\u5C1A\u65E0\u7ED3\u8BBA";
}
function roundLabel(review) {
  if (!review) return "\u5C1A\u65E0\u5BA1\u67E5\u8F6E\u6B21";
  const round = Number.isInteger(review.round) ? review.round : Number.isInteger(review.revisionNumber) ? review.revisionNumber : 0;
  return round === 0 ? "R0\uFF08\u521D\u5BA1\uFF09" : `R${round}\uFF08\u7B2C ${round} \u6B21\u4FEE\u8BA2\u590D\u5BA1\uFF09`;
}
function normalizedStatus(value) {
  return BATCH_LABELS[value] || TRANSFER_STATE_LABELS[value] || text(value, "\u72B6\u6001\u672A\u77E5");
}
function statusTone(value) {
  if (["completed", "active", "ready", "RUN", "R", "DONE", "CD", "C", "connected"].includes(value)) return "ok";
  if (["running", "submitting", "queued", "starting", "PEND", "PD", "Q", "staged", "candidate", "retrying", "connecting"].includes(value)) return "info";
  if (["partial", "paused", "unknown", "needs-reconcile", "needs_revision", "interrupted", "blocked", "PSUSP", "USUSP", "SSUSP", "H", "reconnecting"].includes(value)) return "warn";
  if (["failed", "EXIT", "F", "TO", "CA", "error", "revoked", "cancelled", "canceled", "disconnected"].includes(value)) return "error";
  return "neutral";
}
function modelName(model) {
  return typeof model === "string" ? model : model?.name || model?.id || "";
}
function sourceLabel(source) {
  if (!source) return "\u2014";
  if (typeof source === "string") return rawText(source);
  return rawText(source.name || source.manifest?.name || source.root || source.scope);
}
function adoptionLabel(resource) {
  return resource?.adoptionStatus || resource?.adoption?.status || (resource?.active || resource?.status === "active" || resource?.adoption?.adopted === true ? "\u5DF2\u91C7\u7528" : resource?.status === "revoked" ? "\u5DF2\u64A4\u56DE" : resource?.adoption?.adopted === false || resource?.kind === "skill" ? "\u5C1A\u672A\u91C7\u7528" : void 0);
}
function resourceTitle(item, index) {
  const assetName = item?.kind === "skill" ? item.path?.split("/").at(-2) : item?.path?.split("/").at(-1);
  return text(item?.name || item?.title || item?.label || assetName, `\u8D44\u6E90 ${index + 1}`);
}
function safeBatchLabel(batch, index) {
  const created = batch?.createdAt || batch?.updatedAt;
  const host = batch?.target?.host || batch?.target?.label;
  const prefix = `\u5B9E\u9A8C\u6279\u6B21 ${index + 1}`;
  const parts = [prefix];
  if (host) parts.push(text(host));
  if (created) parts.push(formatDateTime(created));
  return parts.join(" \xB7 ");
}
function batchRows(data) {
  return Array.isArray(data?.batches) ? data.batches : Array.isArray(data?.items) ? data.items : [];
}
function countConnectedSsh(sessions) {
  if (!Array.isArray(sessions)) return 0;
  return sessions.filter((item) => item && (!item.state || item.state === "connected")).length;
}
function retrievalDegradedReasons(data) {
  if (!Array.isArray(data?.degraded)) return [];
  const apiNotRequested = data?.channels?.api?.status === "not_requested";
  return data.degraded.filter((reason) => {
    if (!apiNotRequested) return true;
    return reason !== "public API channel not requested" && reason !== "\u672A\u542F\u7528\u516C\u5F00\u6570\u636E\u5E93\u68C0\u7D22\u901A\u9053";
  });
}
function isRetrievalDegraded(data) {
  if (Array.isArray(data?.degraded)) {
    return retrievalDegradedReasons(data).length > 0;
  }
  return Boolean(data?.degraded);
}
function channelDisplayName(key) {
  return CHANNEL_LABELS[key] || CHANNEL_LABELS[String(key || "").toLowerCase()] || rawText(key);
}
function retrievalChannelsList(data) {
  if (Array.isArray(data?.channels)) return data.channels.map((item) => channelDisplayName(item));
  if (!data?.channels || typeof data.channels !== "object") return [];
  return Object.entries(data.channels).filter(([, value]) => value && value.status !== "not_requested").map(([key, value]) => {
    const label = channelDisplayName(key);
    return value.status === "degraded" ? `${label}\uFF08\u964D\u7EA7\uFF09` : label;
  });
}
function safeJson(value) {
  try {
    const clean = (item, key = "") => {
      if (/^(?:sessionId|batchId|taskId|runId)$/i.test(key)) return void 0;
      if (typeof item === "string") return rawText(item);
      if (Array.isArray(item)) return item.map((entry) => clean(entry)).filter((entry) => entry !== void 0);
      if (item && typeof item === "object") {
        return Object.fromEntries(
          Object.entries(item).map(([name2, entry]) => [name2, clean(entry, name2)]).filter(([, entry]) => entry !== void 0)
        );
      }
      return item;
    };
    return JSON.stringify(clean(value), null, 2);
  } catch {
    return "\u5185\u5BB9\u6682\u65F6\u65E0\u6CD5\u663E\u793A";
  }
}
function buildUrl(route, params = {}) {
  const entries = Object.entries(params).filter(([, value]) => value !== void 0 && value !== null && value !== "");
  if (!entries.length) return `${API}/${route}`;
  const search = new URLSearchParams(entries.map(([key, value]) => [key, String(value)]));
  return `${API}/${route}?${search.toString()}`;
}
async function getJson(route, params = {}, signal) {
  const response = await fetch(buildUrl(route, params), { method: "GET", cache: "no-store", signal });
  let value;
  try {
    value = await response.json();
  } catch {
    throw new Error("\u79D1\u7814\u5DE5\u4F5C\u53F0\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BFB\u53D6\u7684\u6570\u636E");
  }
  if (!response.ok) throw new Error(value?.error || "\u79D1\u7814\u5DE5\u4F5C\u53F0\u6682\u4E0D\u53EF\u7528");
  return value;
}
async function postRawJson(route, body = {}, signal) {
  const response = await fetch(`${API}/${route}`, {
    method: "POST",
    cache: "no-store",
    headers: GUI_HEADERS,
    body: JSON.stringify(body),
    signal
  });
  let data;
  try {
    data = await response.json();
  } catch {
    data = { error: "\u79D1\u7814\u5DE5\u4F5C\u53F0\u8FD4\u56DE\u4E86\u65E0\u6CD5\u8BFB\u53D6\u7684\u54CD\u5E94" };
  }
  return { ok: response.ok, status: response.status, data };
}
async function postJson(route, body = {}, signal) {
  const { ok, data } = await postRawJson(route, body, signal);
  if (!ok) throw new Error(data?.error || "\u64CD\u4F5C\u6682\u65F6\u65E0\u6CD5\u5B8C\u6210");
  return data;
}
async function postLocalAction(input3, signal) {
  if (input3?.confirm !== true) throw new Error("\u6B64\u672C\u5730\u7BA1\u7406\u64CD\u4F5C\u9700\u8981\u660E\u786E\u786E\u8BA4");
  const data = await postJson("action", input3, signal);
  researchStore.bumpRevision({ topic: "action", action: input3.action, sessionId: input3.sessionId || null });
  return data;
}
async function postAgentRequest(sessionId, input3, signal) {
  if (!sessionId) throw new Error("\u8BF7\u5148\u6253\u5F00\u8981\u64CD\u4F5C\u7684\u5B98\u65B9\u4F1A\u8BDD");
  const data = await postJson("request", { sessionId, ...input3 }, signal);
  if (data?.queued !== true) throw new Error("\u8BF7\u6C42\u672A\u8FDB\u5165\u4E3B Agent \u961F\u5217");
  return data;
}
var APPROVAL_STATUS = {
  sending: "\u6B63\u5728\u53D1\u9001\u8BF7\u6C42",
  queued: "\u5DF2\u6392\u961F\uFF0C\u7B49\u5F85\u4E3B Agent \u53D1\u8D77\u5BA1\u6279",
  waiting_for_model: "\u7B49\u5F85\u4E3B Agent \u5904\u7406",
  approval_pending: "\u5F85\u6279\u51C6\uFF0C\u8BF7\u67E5\u770B DSH \u539F\u751F\u5BA1\u6279",
  approved: "\u5BA1\u6279\u5DF2\u901A\u8FC7\uFF0C\u7B49\u5F85\u6267\u884C\u7ED3\u679C",
  denied: "\u5BA1\u6279\u672A\u901A\u8FC7\uFF0C\u5DE5\u5177\u672A\u6267\u884C",
  executed: "\u5DE5\u5177\u5DF2\u6267\u884C\uFF0C\u4F5C\u4E1A\u8FDB\u5EA6\u4EE5\u8C03\u5EA6\u5668\u72B6\u6001\u4E3A\u51C6",
  failed: "\u5DE5\u5177\u672A\u80FD\u5B8C\u6210\u6B64\u8BF7\u6C42",
  not_executed: "\u4E3B Agent \u672A\u6267\u884C\u6B64\u8BF7\u6C42",
  needs_reconcile: "\u6267\u884C\u7ED3\u679C\u5F85\u786E\u8BA4\uFF0C\u8BF7\u540C\u6B65\u4F5C\u4E1A\u72B6\u6001",
  reconciled: "\u5DF2\u6838\u5BF9\uFF0C\u5DF2\u7ED3\u675F\u5F85\u5BF9\u8D26",
  error: "\u672A\u6536\u5230\u63D0\u4EA4\u56DE\u6267",
  limit: "\u8BF7\u5148\u5904\u7406\u5DF2\u63D0\u4EA4\u7684\u5BA1\u6279\u8BF7\u6C42"
};
var ACTIVE_APPROVAL_STATUS = /* @__PURE__ */ new Set(["queued", "waiting_for_model", "approval_pending", "approved"]);
var STORED_APPROVAL_STATUS = /* @__PURE__ */ new Set([...ACTIVE_APPROVAL_STATUS, "denied", "executed", "failed", "not_executed", "needs_reconcile", "reconciled"]);
var APPROVAL_LABELS = { resumeTask: "\u6062\u590D\u4EFB\u52A1", executeBatch: "\u6267\u884C\u6279\u6B21", resumeBatch: "\u7EE7\u7EED\u6279\u6B21", cancelJob: "\u53D6\u6D88\u4F5C\u4E1A", exec: "\u8FDC\u7AEF\u547D\u4EE4" };
var STORED_APPROVAL_ACTIONS = { resumeTask: "resumeTask", execute: "executeBatch", resume: "resumeBatch", cancel: "cancelJob", exec: "exec" };
var MAX_RETAINED_APPROVALS = 32;
var APPROVAL_REQUEST_TIMEOUT_MS = 1e4;
var APPROVAL_HYDRATE_RETRY_MS = Object.freeze([1e3, 3e3]);
async function getApprovalJson(route, params, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  else signal?.addEventListener?.("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(), APPROVAL_REQUEST_TIMEOUT_MS);
  try {
    return await getJson(route, params, controller.signal);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.("abort", abort);
  }
}
function useMountedRef() {
  const mountedRef = (0, import_react.useRef)(false);
  (0, import_react.useEffect)(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);
  return mountedRef;
}
function researchProjectDirectoryNotice(status) {
  switch (status?.projectDirectoryState) {
    case "unset":
      return "\u5F53\u524D\u4F1A\u8BDD\u6CA1\u6709\u9879\u76EE\u76EE\u5F55\u3002\u8BF7\u5728 DSH \u4E2D\u6253\u5F00\u9879\u76EE\u76EE\u5F55\uFF0C\u518D\u65B0\u5EFA\u79D1\u7814\u4F1A\u8BDD\u3002";
    case "missing":
      return "\u5F53\u524D\u4F1A\u8BDD\u7684\u9879\u76EE\u76EE\u5F55\u5DF2\u4E0D\u5B58\u5728\u3002\u8BF7\u6062\u590D\u539F\u76EE\u5F55\uFF0C\u6216\u6253\u5F00\u73B0\u6709\u9879\u76EE\u76EE\u5F55\u540E\u65B0\u5EFA\u4F1A\u8BDD\u3002";
    case "not-directory":
      return "\u5F53\u524D\u4F1A\u8BDD\u7684\u5DE5\u4F5C\u8DEF\u5F84\u6307\u5411\u6587\u4EF6\u3002\u8BF7\u6253\u5F00\u8BE5\u6587\u4EF6\u6240\u5728\u7684\u9879\u76EE\u76EE\u5F55\u540E\u65B0\u5EFA\u4F1A\u8BDD\u3002";
    case "protected":
      return "\u5F53\u524D\u4F1A\u8BDD\u4F4D\u4E8E\u53D7\u4FDD\u62A4\u76EE\u5F55\u3002\u8BF7\u6253\u5F00\u5B9E\u9645\u9879\u76EE\u76EE\u5F55\u540E\u65B0\u5EFA\u4F1A\u8BDD\u3002";
    case "reparse":
      return "\u5F53\u524D\u4F1A\u8BDD\u4F7F\u7528\u94FE\u63A5\u76EE\u5F55\u3002\u8BF7\u5728 DSH \u4E2D\u6253\u5F00\u5B9E\u9645\u7684\u9879\u76EE\u76EE\u5F55\u3002";
    case "inaccessible":
      return "\u5F53\u524D\u4F1A\u8BDD\u7684\u9879\u76EE\u76EE\u5F55\u65E0\u6CD5\u8BBF\u95EE\u3002\u8BF7\u68C0\u67E5\u76EE\u5F55\u6743\u9650\u6216\u8FDE\u63A5\u540E\u5237\u65B0\u3002";
    default:
      return "";
  }
}
function useResearchApprovals(sessionId, batchId, section = "") {
  const entries = (0, import_react.useRef)(/* @__PURE__ */ new Map());
  const [snapshot, setSnapshot] = (0, import_react.useState)([]);
  const [limitNotice, setLimitNotice] = (0, import_react.useState)(null);
  const mountedRef = useMountedRef();
  const scope = JSON.stringify([section, batchId || ""]);
  const active = (0, import_react.useRef)(null);
  active.current = { sessionId, scope };
  const isCurrentScope = () => active.current?.sessionId === sessionId && active.current.scope === scope;
  const publish = () => {
    if (!mountedRef.current) return;
    setSnapshot([...entries.current.values()].sort((a, b) => (a.updatedAt || "").localeCompare(b.updatedAt || "")));
  };
  const keyOf = (input3) => JSON.stringify([
    sessionId,
    input3.action || "exec",
    input3.taskId || "",
    input3.batchId || "",
    input3.jobId || "",
    input3.command || ""
  ]);
  const receiptKey = (requestId) => JSON.stringify([sessionId, requestId]);
  const inScope = (entry) => entry.sessionId === sessionId && (!entry.batchId || entry.batchId === batchId);
  const pending = (entry) => entry?.status === "sending" || Boolean(entry?.requestId && ACTIVE_APPROVAL_STATUS.has(entry.status));
  const blocksSubmission = (entry) => pending(entry) || entry?.status === "needs_reconcile";
  const canForget = (entry) => !blocksSubmission(entry) && !(entry.status === "error" && entry.retryId);
  const isPending = (input3) => blocksSubmission(entries.current.get(keyOf(input3))) || [...entries.current.values()].some((entry) => entry.hydrated && entry.sessionId === sessionId && entry.action === input3.action && blocksSubmission(entry) && (entry.action === "resumeTask" || (entry.action === "executeBatch" || entry.action === "resumeBatch") && entry.batchId && entry.batchId === input3.batchId));
  const reserve = (key) => {
    if (entries.current.has(key) || entries.current.size < MAX_RETAINED_APPROVALS) return true;
    const eviction = [...entries.current].find(([, entry]) => canForget(entry)) ?? [...entries.current].find(([, entry]) => entry.hydrated && !inScope(entry) && !entry.controller);
    return Boolean(eviction && entries.current.delete(eviction[0]));
  };
  const setLocalReceipt = (key, entry) => {
    const storedKey = receiptKey(entry.requestId);
    const stored = key !== storedKey && entries.current.get(storedKey);
    if (stored && !stored.controller) {
      entries.current.delete(storedKey);
      if (stored.updatedAt > entry.updatedAt) {
        entry = { ...entry, updatedAt: stored.updatedAt, status: stored.status, pollError: stored.pollError };
      }
    }
    entries.current.set(key, entry);
  };
  (0, import_react.useEffect)(() => () => {
    for (const entry of entries.current.values()) entry.controller?.abort();
    entries.current.clear();
  }, []);
  (0, import_react.useEffect)(() => () => {
    let interrupted = false;
    for (const [key, entry] of entries.current) {
      if (entry.sessionId !== sessionId || entry.scope !== scope || !entry.controller) continue;
      entry.controller.abort();
      const interruptedSubmit = entry.status === "sending";
      entries.current.set(key, {
        ...entry,
        controller: void 0,
        status: interruptedSubmit ? "error" : entry.status,
        recoverId: interruptedSubmit ? entry.retryId : entry.requestId
      });
      interrupted = true;
    }
    if (interrupted && mountedRef.current) publish();
  }, [sessionId, scope]);
  (0, import_react.useEffect)(() => {
    if (!sessionId) return void 0;
    const controller = new AbortController();
    const beforeRead = new Map(entries.current);
    let retryTimer;
    let attempt = 0;
    async function hydrate() {
      try {
        const data = await getApprovalJson("request", { sessionId }, controller.signal);
        if (controller.signal.aborted || !isCurrentScope() || !Array.isArray(data?.requests)) return;
        const receipts = data.requests.slice(0, MAX_RETAINED_APPROVALS).filter((item) => typeof item?.requestId === "string" && item.requestId && STORED_APPROVAL_STATUS.has(item.status) && Object.hasOwn(STORED_APPROVAL_ACTIONS, item.action) && (!item.batchId || item.batchId === batchId));
        receipts.sort((a, b) => String(a.updatedAt || "").localeCompare(String(b.updatedAt || "")));
        let changed = false;
        for (const receipt of receipts) {
          const { requestId, status } = receipt;
          const matching = (item) => item.sessionId === sessionId && (item.requestId === requestId || item.retryId === requestId);
          const existing = [...entries.current].find(([, item]) => matching(item));
          const updatedAt = typeof receipt.updatedAt === "string" ? receipt.updatedAt : "";
          if (existing) {
            const [key, entry] = existing;
            const recoveredFailedSend = !entry.requestId && entry.status === "error" && entry.retryId === requestId;
            const acknowledgedElsewhere = entry.status === "needs_reconcile" && status === "reconciled" && updatedAt >= entry.updatedAt;
            if (entry === beforeRead.get(key) && !entry.controller && !entry.recoverId && (recoveredFailedSend || acknowledgedElsewhere)) {
              entries.current.set(key, { ...entry, requestId, status, updatedAt, message: "", pollError: false });
              changed = true;
            }
          } else {
            const key = receiptKey(requestId);
            if ([...beforeRead.values()].some(matching) || !reserve(key)) continue;
            entries.current.set(key, {
              sessionId,
              scope,
              batchId: receipt.batchId || "",
              action: STORED_APPROVAL_ACTIONS[receipt.action],
              requestId,
              status,
              updatedAt,
              hydrated: true
            });
            changed = true;
          }
        }
        if (changed) publish();
      } catch {
        if (controller.signal.aborted || attempt >= APPROVAL_HYDRATE_RETRY_MS.length) return;
        const delay = APPROVAL_HYDRATE_RETRY_MS[attempt++];
        retryTimer = setTimeout(() => void hydrate(), delay);
      }
    }
    void hydrate();
    return () => {
      controller.abort();
      clearTimeout(retryTimer);
    };
  }, [sessionId, scope]);
  const visible = snapshot.filter(inScope);
  const recoveryIds = JSON.stringify([...new Set(visible.filter((entry) => entry.recoverId).map((entry) => entry.recoverId))].sort());
  (0, import_react.useEffect)(() => {
    const ids = JSON.parse(recoveryIds);
    if (!ids.length) return void 0;
    const controller = new AbortController();
    void Promise.all(ids.map(async (recoverId) => {
      let receipt;
      try {
        const data = await getApprovalJson("request", { sessionId, requestId: recoverId }, controller.signal);
        if (typeof data?.requestId === "string" && data.requestId && STORED_APPROVAL_STATUS.has(data.status)) receipt = data;
      } catch {
      }
      return [recoverId, receipt];
    })).then((results) => {
      if (controller.signal.aborted) return;
      const recovered = new Map(results);
      let changed = false;
      for (const [key, entry] of entries.current) {
        if (entry.sessionId !== sessionId || !recovered.has(entry.recoverId) || entry.controller) continue;
        const receipt = recovered.get(entry.recoverId);
        setLocalReceipt(key, { ...entry, recoverId: void 0, ...receipt ? {
          requestId: receipt.requestId,
          status: receipt.status,
          message: "",
          pollError: false,
          updatedAt: receipt.updatedAt || entry.updatedAt,
          duplicate: entry.duplicate || receipt.requestId !== entry.recoverId
        } : {} });
        changed = true;
      }
      if (changed) publish();
    });
    return () => controller.abort();
  }, [sessionId, scope, recoveryIds]);
  const pollingIds = JSON.stringify([...new Set(visible.filter((entry) => entry.requestId && !entry.recoverId && pending(entry)).map((entry) => entry.requestId))].sort());
  (0, import_react.useEffect)(() => {
    const ids = JSON.parse(pollingIds);
    if (!ids.length) return void 0;
    const controller = new AbortController();
    let nextPoll;
    async function poll() {
      await Promise.all(ids.map(async (requestId) => {
        let update;
        try {
          const data = await getApprovalJson("request", { sessionId, requestId }, controller.signal);
          if (data?.requestId !== requestId || !STORED_APPROVAL_STATUS.has(data.status)) throw new Error("Invalid approval receipt");
          update = { requestId, status: data.status, ...data.updatedAt ? { updatedAt: data.updatedAt } : {}, pollError: false };
        } catch {
          update = { requestId, pollError: true };
        }
        if (controller.signal.aborted) return;
        let changed = false;
        for (const [key, entry] of entries.current) {
          if (!inScope(entry) || entry.requestId !== requestId || entry.recoverId || !pending(entry)) continue;
          const next = { ...entry, ...update };
          if (next.status !== entry.status || next.pollError !== entry.pollError || next.updatedAt !== entry.updatedAt) {
            entries.current.set(key, next);
            changed = true;
          }
        }
        if (changed) publish();
      }));
      if (controller.signal.aborted) return;
      const stillPending = [...entries.current.values()].some((entry) => inScope(entry) && entry.requestId && !entry.recoverId && pending(entry));
      if (stillPending) nextPoll = setTimeout(() => void poll(), 2500);
    }
    void poll();
    return () => {
      controller.abort();
      clearTimeout(nextPoll);
    };
  }, [sessionId, scope, pollingIds]);
  async function submit(input3) {
    if (!isCurrentScope()) return false;
    const key = keyOf(input3);
    const prior = entries.current.get(key);
    if (isPending(input3)) return false;
    const retryId = prior?.status === "error" ? prior.retryId : void 0;
    const id = retryId || globalThis.crypto?.randomUUID?.();
    const controller = new AbortController();
    const sent = {
      sessionId,
      scope,
      batchId: input3.batchId || "",
      action: input3.action || "exec",
      status: "sending",
      retryId: id,
      controller,
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    for (const [otherKey, entry] of entries.current) {
      if (entry.sessionId === sessionId && entry.batchId === sent.batchId && canForget(entry)) entries.current.delete(otherKey);
    }
    if (!reserve(key)) {
      setLimitNotice({ sessionId, scope, batchId: sent.batchId, action: sent.action, status: "limit" });
      return false;
    }
    setLimitNotice(null);
    entries.current.set(key, sent);
    publish();
    try {
      const data = await postAgentRequest(sessionId, { ...input3, ...id ? { requestId: id } : {} }, controller.signal);
      if (controller.signal.aborted) return false;
      const requestId = typeof data.requestId === "string" && data.requestId ? data.requestId : void 0;
      const status = requestId && STORED_APPROVAL_STATUS.has(data.status) ? data.status : "queued";
      setLocalReceipt(key, {
        ...sent,
        controller: void 0,
        requestId,
        status,
        duplicate: data.duplicate === true,
        updatedAt: data.updatedAt || sent.updatedAt
      });
      publish();
      return true;
    } catch (error) {
      if (controller.signal.aborted) return false;
      entries.current.set(key, { ...sent, controller: void 0, status: "error", message: errText(error) });
      publish();
      return false;
    }
  }
  async function acknowledge(entry) {
    if (!isCurrentScope() || entry.sessionId !== sessionId || entry.batchId && entry.batchId !== batchId) return false;
    const matching = [...entries.current].filter(([, item]) => item.sessionId === sessionId && item.requestId === entry.requestId && item.status === "needs_reconcile");
    if (!matching.length || matching.some(([, item]) => item.controller)) return false;
    const controller = new AbortController();
    for (const [key, item] of matching) entries.current.set(key, { ...item, scope, controller, message: "" });
    publish();
    let result;
    try {
      const data = await postJson("request", { sessionId, requestId: entry.requestId, action: "acknowledgeRequest", confirm: true }, controller.signal);
      if (data?.requestId !== entry.requestId || data.status !== "reconciled") throw new Error("\u672A\u6536\u5230\u7ED3\u675F\u5F85\u5BF9\u8D26\u56DE\u6267");
      result = { status: data.status, updatedAt: data.updatedAt || (/* @__PURE__ */ new Date()).toISOString(), recoverId: void 0, pollError: false };
    } catch (error) {
      result = { message: errText(error) };
    }
    if (controller.signal.aborted) return false;
    for (const [key, item] of matching) {
      if (entries.current.get(key)?.controller === controller) {
        entries.current.delete(key);
        entries.current.set(key, { ...item, controller: void 0, message: "", ...result });
      }
    }
    publish();
    return result.status === "reconciled";
  }
  const notice = limitNotice?.sessionId === sessionId && limitNotice.scope === scope ? [limitNotice] : [];
  return { visible: [...visible, ...notice], submit, acknowledge, isPending };
}
function ResearchApprovalFeedback({ approvals, onOpenConversation, onAcknowledge }) {
  const [acknowledgement, setAcknowledgement] = (0, import_react.useState)(null);
  const ongoing = approvals.filter((entry) => entry.status === "sending" || entry.requestId && ACTIVE_APPROVAL_STATUS.has(entry.status));
  const mostRecent = approvals.at(-1);
  const needsReconcile = approvals.filter((entry) => entry.status === "needs_reconcile");
  const retryable = approvals.filter((entry) => entry.status === "error" && entry.retryId);
  const visible = [...new Map([...ongoing, ...needsReconcile, ...retryable, ...mostRecent ? [mostRecent] : []].map((entry) => [entry.requestId || entry, entry])).values()];
  const acknowledgedEntry = acknowledgement && needsReconcile.find((entry) => entry.requestId === acknowledgement.requestId && entry.sessionId === acknowledgement.sessionId && entry.batchId === acknowledgement.batchId);
  (0, import_react.useEffect)(() => {
    if (acknowledgement && !acknowledgedEntry) setAcknowledgement(null);
  }, [acknowledgement, Boolean(acknowledgedEntry)]);
  return h(
    import_react.default.Fragment,
    {},
    ...visible.map((entry, index) => h(
      "div",
      {
        key: entry.requestId || `${entry.action}-${index}`,
        className: "bioeyes-notice bioeyes-row-between"
      },
      h("span", { role: "status" }, `${APPROVAL_LABELS[entry.action] || "\u5BA1\u6279\u8BF7\u6C42"}\uFF1A${entry.status === "executed" && (entry.action === "resumeTask" || entry.action === "exec") ? "\u5DE5\u5177\u5DF2\u6267\u884C" : entry.status === "needs_reconcile" && entry.action === "resumeTask" ? "\u7ED3\u679C\u5F85\u786E\u8BA4\uFF0C\u8BF7\u5728\u539F\u4F1A\u8BDD\u6838\u5BF9\u4EFB\u52A1\u72B6\u6001" : entry.status === "needs_reconcile" && entry.action === "exec" ? "\u7ED3\u679C\u5F85\u786E\u8BA4\uFF0C\u8BF7\u6838\u5BF9\u7EC8\u7AEF\u8BB0\u5F55\u4E0E\u96C6\u7FA4\u5B9E\u9645\u72B6\u6001" : APPROVAL_STATUS[entry.status]}${entry.duplicate ? "\uFF08\u6CBF\u7528\u5DF2\u6709\u56DE\u6267\uFF09" : ""}${entry.recoverId ? "\u3002\u6B63\u5728\u6838\u5BF9\u539F\u8BF7\u6C42\u56DE\u6267\u3002" : ""}${entry.message ? `\u3002${text(entry.message)}` : ""}${entry.pollError ? "\u3002\u6682\u65F6\u65E0\u6CD5\u8BFB\u53D6\u6700\u65B0\u56DE\u6267\uFF0C\u6B63\u5728\u91CD\u8BD5\u3002" : ""}`),
      (entry.status === "queued" || entry.status === "approval_pending") && onOpenConversation && h("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: onOpenConversation
      }, "\u8FD4\u56DE\u4F1A\u8BDD\u67E5\u770B\u5BA1\u6279"),
      entry.status === "needs_reconcile" && entry.requestId && onAcknowledge && h("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        disabled: Boolean(entry.controller),
        onClick: () => setAcknowledgement({ sessionId: entry.sessionId, batchId: entry.batchId, requestId: entry.requestId })
      }, "\u5DF2\u6838\u5BF9\uFF0C\u7ED3\u675F\u5F85\u5BF9\u8D26")
    )),
    acknowledgedEntry && h(ConfirmModal, {
      open: true,
      title: "\u786E\u8BA4\u7ED3\u675F\u5F85\u5BF9\u8D26",
      description: "\u8BF7\u5148\u6838\u5BF9\u539F\u4F1A\u8BDD\u3001\u7EC8\u7AEF\u8BB0\u5F55\u6216\u8C03\u5EA6\u5668\u7B49\u5B9E\u9645\u8BC1\u636E\u3002\u786E\u8BA4\u53EA\u8BB0\u5F55\u6838\u5BF9\u5B8C\u6210\u3002\u4ECA\u540E\u53D1\u8D77\u65B0\u64CD\u4F5C\u4ECD\u987B\u7ECF\u8FC7 DSH \u539F\u751F\u5BA1\u6279\u3002",
      details: text(acknowledgedEntry.message, ""),
      confirmLabel: "\u786E\u8BA4\u5DF2\u6838\u5BF9",
      busy: Boolean(acknowledgedEntry.controller),
      onConfirm: () => onAcknowledge(acknowledgedEntry),
      onCancel: () => setAcknowledgement(null)
    })
  );
}
async function postResearchContext(sessionId, payload, signal) {
  if (!sessionId) throw new Error("\u8BF7\u5148\u6253\u5F00\u8981\u53D1\u9001\u4E0A\u4E0B\u6587\u7684 DSH \u4F1A\u8BDD");
  const clamp = (val, maxChars, maxBytes) => clipUtf8(String(val || "").slice(0, maxChars), maxBytes);
  const safeBody = {
    sessionId,
    kind: payload?.kind || "custom",
    title: clamp(payload?.title || "\u79D1\u7814\u5DE5\u4F5C\u53F0\u53C2\u8003\u4FE1\u606F", 240, 360),
    ...payload?.summary ? { summary: clamp(payload.summary, 900, 1200) } : {},
    ...payload?.content ? { content: clipUtf8(payload.content, 1e4) } : {},
    ...payload?.prompt ? { prompt: clamp(payload.prompt, 900, 1200) } : {}
  };
  const data = await postJson("context", safeBody, signal);
  if (data?.queued !== true) throw new Error("\u4E0A\u4E0B\u6587\u672A\u80FD\u5199\u5165\u5F53\u524D\u4F1A\u8BDD\u961F\u5217");
  return data;
}
async function postBackendStart(signal) {
  const data = await postJson("global/backend/start", {}, signal);
  researchStore.bumpRevision({ topic: "bridge" });
  return data;
}
async function ensureBackendSilently(bridge) {
  if (bridge?.ready === true || bridge?.phase === "ready") {
    return { ok: true, bridge, alreadyReady: true };
  }
  if (!inflightBackendStart) {
    inflightBackendStart = postBackendStart().finally(() => {
      inflightBackendStart = null;
    });
  }
  return inflightBackendStart;
}
function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function highlightTerms(content, query) {
  const raw = rawText(content, "");
  if (!raw) return raw;
  const q = String(query || "").trim();
  if (!q) return raw;
  const tokens = [...new Set(
    q.split(/[\s,，。；;、"'`()（）[\]【】{}<>|\\/]+/).map((tok) => tok.trim()).filter((tok) => tok.length >= 2 || /[\u4e00-\u9fff]/.test(tok))
  )].sort((a, b) => b.length - a.length).slice(0, 12);
  if (!tokens.length) return raw;
  const pattern = new RegExp(`(${tokens.map(escapeRegex).join("|")})`, "gi");
  const parts = raw.split(pattern);
  if (parts.length <= 1) return raw;
  return parts.map((part, idx) => idx % 2 === 1 ? h("mark", { key: idx, className: "bioeyes-mark" }, part) : part);
}
function renderInlineMarkdown(line) {
  const tokens = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let match;
  let idx = 0;
  while ((match = pattern.exec(line)) !== null) {
    if (match.index > last) tokens.push(line.slice(last, match.index));
    const tok = match[0];
    if (tok.startsWith("`") && tok.endsWith("`")) {
      tokens.push(h("code", { key: `md-c-${idx++}` }, tok.slice(1, -1)));
    } else if (tok.startsWith("**") && tok.endsWith("**")) {
      tokens.push(h("strong", { key: `md-b-${idx++}` }, tok.slice(2, -2)));
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      tokens.push(h("em", { key: `md-i-${idx++}` }, tok.slice(1, -1)));
    } else {
      tokens.push(tok);
    }
    last = match.index + tok.length;
  }
  if (last < line.length) tokens.push(line.slice(last));
  return tokens.length === 1 && typeof tokens[0] === "string" ? tokens[0] : tokens;
}
function MarkdownPreview({ content = "", stripFrontmatter = false }) {
  const normalized = String(content || "").replace(/\r\n/g, "\n");
  const body = stripFrontmatter ? normalized.replace(/^---\s*\n[\s\S]*?\n---(?:\s*\n|$)/, "") : normalized;
  const lines = body.split("\n");
  const blocks = [];
  let i = 0;
  let keySeq = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^```/.test(line.trim())) {
      const codeLines = [];
      i += 1;
      while (i < lines.length && !/^```/.test(lines[i].trim())) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(h("pre", { key: `b-${keySeq++}`, className: "bioeyes-pre" }, codeLines.join("\n")));
      continue;
    }
    if (!line.trim()) {
      i += 1;
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      blocks.push(h(`h${level}`, { key: `b-${keySeq++}` }, renderInlineMarkdown(heading[2])));
      i += 1;
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(line.trim())) {
      blocks.push(h("hr", { key: `b-${keySeq++}` }));
      i += 1;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const quoteLines = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        quoteLines.push(lines[i].replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(h("blockquote", { key: `b-${keySeq++}` }, renderInlineMarkdown(quoteLines.join(" "))));
      continue;
    }
    if (/^\s*[-*+]\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*+]\s+/, ""));
        i += 1;
      }
      blocks.push(h("ul", { key: `b-${keySeq++}` }, ...items.map((item, idx) => h("li", { key: idx }, renderInlineMarkdown(item)))));
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      const items = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(h("ol", { key: `b-${keySeq++}` }, ...items.map((item, idx) => h("li", { key: idx }, renderInlineMarkdown(item)))));
      continue;
    }
    const paraLines = [];
    while (i < lines.length && lines[i].trim() && !/^```/.test(lines[i].trim()) && !/^(#{1,4})\s+/.test(lines[i]) && !/^>\s?/.test(lines[i]) && !/^\s*[-*+]\s+/.test(lines[i]) && !/^\s*\d+\.\s+/.test(lines[i]) && !/^(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i].trim())) {
      paraLines.push(lines[i]);
      i += 1;
    }
    blocks.push(h("p", { key: `b-${keySeq++}` }, renderInlineMarkdown(paraLines.join(" "))));
  }
  return h("div", { className: "bioeyes-markdown" }, ...blocks);
}
function Badge({ tone = "neutral", children, title }) {
  const cls = tone === "neutral" ? "bioeyes-badge" : `bioeyes-badge bioeyes-badge-${tone}`;
  return h("span", { className: cls, title }, children);
}
function Line({ label, value, raw = false }) {
  return h("p", { style: { margin: "4px 0" } }, h("strong", {}, `${label}\uFF1A`), raw ? rawText(value) : text(value));
}
function ToastBanner({ toast, onDismiss, actionLabel, onAction }) {
  if (!toast || !toast.message) return null;
  const tone = toast.tone === "error" ? "error" : toast.tone === "ok" ? "ok" : "info";
  return h(
    "div",
    {
      className: `bioeyes-toast bioeyes-toast-${tone}`,
      role: tone === "error" ? "alert" : "status"
    },
    h("span", {}, toast.message),
    h(
      "div",
      { className: "bioeyes-row" },
      actionLabel && onAction && h("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: onAction
      }, actionLabel),
      onDismiss && h("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        "aria-label": "\u5173\u95ED\u63D0\u793A",
        onClick: onDismiss
      }, "\u5173\u95ED")
    )
  );
}
function ConfirmModal({
  open,
  title,
  description,
  details,
  error = "",
  confirmLabel = "\u786E\u8BA4\u6267\u884C",
  cancelLabel = "\u53D6\u6D88",
  danger = false,
  busy = false,
  onConfirm,
  onCancel
}) {
  const cancelBtnRef = (0, import_react.useRef)(null);
  const modalRef = (0, import_react.useRef)(null);
  const previousFocusRef = (0, import_react.useRef)(null);
  const onCancelRef = (0, import_react.useRef)(onCancel);
  const busyRef = (0, import_react.useRef)(busy);
  onCancelRef.current = onCancel;
  busyRef.current = busy;
  (0, import_react.useEffect)(() => {
    if (!open) return void 0;
    previousFocusRef.current = globalThis.document?.activeElement || null;
    cancelBtnRef.current?.focus?.();
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape" && !busyRef.current) {
        event.preventDefault?.();
        onCancelRef.current?.();
      }
      if (event?.key === "Tab") {
        const modal = modalRef.current;
        const activeElement = globalThis.document?.activeElement;
        const focusable = modal?.querySelectorAll?.('button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (activeElement === first || !modal?.contains?.(activeElement))) {
          event.preventDefault?.();
          last.focus?.();
        } else if (!event.shiftKey && (activeElement === last || !modal?.contains?.(activeElement))) {
          event.preventDefault?.();
          first.focus?.();
        }
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  return h(
    "div",
    {
      className: "bioeyes-modal-backdrop",
      role: "presentation",
      onClick: (event) => {
        if (event.target === event.currentTarget && !busy) onCancel?.();
      }
    },
    h(
      "div",
      {
        className: "bioeyes-modal",
        ref: modalRef,
        role: "dialog",
        "aria-modal": true,
        "aria-label": title || "\u786E\u8BA4\u64CD\u4F5C"
      },
      h("h3", {}, title || "\u786E\u8BA4\u64CD\u4F5C"),
      description && h("p", {}, description),
      error && h("p", { role: "alert", style: { margin: 0 } }, error),
      details && h("div", { className: "bioeyes-card-subtle bioeyes-mono bioeyes-modal-details" }, details),
      h(
        "div",
        { className: "bioeyes-row", style: { justifyContent: "flex-end", marginTop: "4px" } },
        h("button", { ref: cancelBtnRef, type: "button", onClick: onCancel, disabled: busy }, cancelLabel),
        h("button", {
          type: "button",
          className: danger ? "bioeyes-btn-danger" : "bioeyes-research-primary",
          onClick: onConfirm,
          disabled: busy
        }, busy ? "\u6B63\u5728\u5904\u7406\u2026" : confirmLabel)
      )
    )
  );
}
function ReviewCard({
  review,
  compact = false,
  embedded = false,
  canSendToChat = false,
  requestBusy = false,
  onSendToChat
}) {
  const findings = Array.isArray(review?.result?.findings) ? review.result.findings : Array.isArray(review?.findings) ? review.findings : [];
  const summary = review?.result?.summary || review?.summary || "";
  const tone = review?.verdict === "ready" ? "ok" : review?.verdict === "needs_revision" || review?.status === "interrupted" ? "warn" : review?.status === "failed" ? "error" : review?.status === "running" ? "info" : "neutral";
  const body = h(
    import_react.default.Fragment,
    {},
    !embedded && h(
      "div",
      { className: "bioeyes-row-between" },
      h("h3", { style: { margin: 0 } }, "\u72EC\u7ACB\u5BA1\u67E5\uFF08R0\u2013R3\uFF09"),
      h(Badge, { tone }, reviewStatus(review))
    ),
    h(
      "div",
      { className: "bioeyes-row", style: { marginTop: embedded ? "0px" : "6px" } },
      h(Badge, { tone: "neutral" }, roundLabel(review)),
      h(
        Badge,
        { tone: review?.verdict === "ready" ? "ok" : review?.verdict === "needs_revision" ? "warn" : "neutral" },
        `\u7ED3\u8BBA\uFF1A${reviewVerdict(review)}`
      ),
      review?.maxRevisions && h("span", { className: "bioeyes-muted" }, `\u6700\u591A ${review.maxRevisions} \u8F6E\u4FEE\u8BA2\u590D\u5BA1`)
    ),
    review?.error && h("p", { role: "alert", style: { marginTop: "6px" } }, text(review.error)),
    summary && h("p", { style: { marginTop: "6px" } }, h("strong", {}, "\u5BA1\u67E5\u6458\u8981\uFF1A"), text(summary)),
    !review && h("p", { className: "bioeyes-muted" }, "\u5F53\u524D\u4EFB\u52A1\u5C1A\u672A\u53D1\u8D77 R0 \u521D\u5BA1\uFF1B\u5B8C\u6210\u540E\u5C06\u7531\u72EC\u7ACB\u5BA1\u67E5\u4EE3\u7406\u8F93\u51FA\u7ED3\u6784\u5316\u7ED3\u8BBA\u3002"),
    findings.length > 0 && h(
      "div",
      { className: "bioeyes-stack", style: { marginTop: "6px" } },
      h("div", { className: "bioeyes-muted" }, `\u5BA1\u67E5\u53D1\u73B0\uFF08${findings.length} \u9879\uFF09`),
      ...findings.map((item, index) => {
        const sev = SEVERITY_LABELS[item.severity] ? item.severity : "info";
        const sevTone = sev === "critical" || sev === "high" ? "error" : sev === "medium" ? "warn" : sev === "low" ? "info" : "neutral";
        const dispTone = item.disposition === "resolved" ? "ok" : item.disposition === "open" || item.disposition === "unverified" ? "warn" : "neutral";
        const isOpenFinding = !item.disposition || item.disposition === "open" || item.disposition === "unverified";
        return h(
          "div",
          {
            key: item.id || index,
            className: `bioeyes-finding bioeyes-sev-${sev}`,
            "data-finding-severity": sev
          },
          h(
            "div",
            { className: "bioeyes-row-between" },
            h(
              "div",
              { className: "bioeyes-row" },
              h(Badge, { tone: sevTone }, SEVERITY_LABELS[sev] || text(sev)),
              h(Badge, { tone: dispTone }, DISPOSITION_LABELS[item.disposition] || text(item.disposition)),
              item.id && h("span", { className: "bioeyes-mono bioeyes-muted" }, rawText(item.id))
            ),
            canSendToChat && onSendToChat && isOpenFinding && h("button", {
              type: "button",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: requestBusy,
              onClick: () => onSendToChat({
                kind: "review-finding",
                title: `\u5BA1\u67E5\u53D1\u73B0 ${item.id || `#${index + 1}`}\uFF08${SEVERITY_LABELS[sev] || sev}\uFF09`,
                summary: item.recommendation || item.evidence || "\u5BA1\u67E5\u53D1\u73B0\u5F85\u4FEE\u8BA2",
                content: [
                  `\u8F6E\u6B21\uFF1A${roundLabel(review)}`,
                  `\u53D1\u73B0\u7F16\u53F7\uFF1A${item.id || `#${index + 1}`}`,
                  `\u4E25\u91CD\u7A0B\u5EA6\uFF1A${SEVERITY_LABELS[sev] || sev}`,
                  `\u72B6\u6001\uFF1A${DISPOSITION_LABELS[item.disposition] || item.disposition || "\u5F85\u89E3\u51B3"}`,
                  `\u8BC1\u636E\uFF1A${rawText(item.evidence)}`,
                  `\u5F71\u54CD\uFF1A${rawText(item.impact)}`,
                  `\u5EFA\u8BAE\uFF1A${rawText(item.recommendation)}`,
                  item.verification ? `\u9A8C\u8BC1\u65B9\u5F0F\uFF1A${rawText(item.verification)}` : ""
                ].filter(Boolean).join("\n"),
                prompt: `\u8BF7\u9488\u5BF9\u5BA1\u67E5\u53D1\u73B0 ${item.id || `#${index + 1}`} \u8FDB\u884C\u4FEE\u8BA2\u5E76\u8865\u5145\u9A8C\u8BC1\u8BC1\u636E\u3002`
              })
            }, "\u8BA9\u4E3B Agent \u4FEE\u8BA2")
          ),
          h("p", {}, h("strong", {}, "\u8BC1\u636E\uFF1A"), rawText(item.evidence)),
          h("p", {}, h("strong", {}, "\u5F71\u54CD\uFF1A"), rawText(item.impact)),
          h("p", {}, h("strong", {}, "\u5EFA\u8BAE\uFF1A"), rawText(item.recommendation)),
          !compact || item.verification ? h("p", {}, h("strong", {}, "\u9A8C\u8BC1\uFF1A"), rawText(item.verification)) : null
        );
      })
    )
  );
  if (embedded) {
    return h("div", { className: "bioeyes-stack", "aria-label": "\u79D1\u7814\u5BA1\u67E5\u8BE6\u60C5" }, body);
  }
  return h("article", { className: "bioeyes-card", "aria-label": "\u79D1\u7814\u5BA1\u67E5\u5361\u7247" }, body);
}
function comparisonVerdict(passed) {
  if (passed === true) return { tone: "ok", label: "\u901A\u8FC7" };
  if (passed === false) return { tone: "error", label: "\u672A\u901A\u8FC7" };
  return { tone: "warn", label: "\u5F85\u6838\u9A8C\uFF08\u8BC1\u636E\u4E0D\u8DB3\uFF09" };
}
function ComparisonTable({ comparisons = [], compact = false }) {
  if (!Array.isArray(comparisons) || comparisons.length === 0) {
    return h("p", { className: "bioeyes-muted" }, "\u6682\u65E0\u57FA\u7EBF\u4E0E\u5019\u9009\u5BF9\u6BD4\u62A5\u544A\u3002");
  }
  return h(
    "div",
    { className: "bioeyes-stack" },
    ...comparisons.map((report, index) => {
      const measurements = Array.isArray(report.measurements) ? report.measurements : [];
      const baseHash = shortHash(report.baseline?.workflow?.hash);
      const candHash = shortHash(report.candidate?.workflow?.hash);
      const verdict = comparisonVerdict(report.passed);
      return h(
        "article",
        { key: `${report.evaluationId || "cmp"}-${index}`, className: "bioeyes-card-subtle" },
        h(
          "div",
          { className: "bioeyes-row-between" },
          h("strong", {}, text(report.evaluationId, `\u8BC4\u4F30\u5BF9\u6BD4 ${index + 1}`)),
          h(
            "div",
            { className: "bioeyes-row" },
            h(Badge, { tone: verdict.tone }, verdict.label),
            report.passed != null && report.requiresUserAdoption && !report.adopted && h(Badge, { tone: "warn" }, "\u5F85\u91C7\u7528\u65B9\u6848")
          )
        ),
        h(
          "div",
          { className: "bioeyes-muted bioeyes-mono", style: { marginTop: "4px" } },
          `\u57FA\u7EBF ${baseHash} \u2192 \u5019\u9009 ${candHash}`
        ),
        compact ? h(
          "div",
          { className: "bioeyes-row", style: { marginTop: "6px" } },
          ...measurements.map((m, idx) => h(
            Badge,
            { key: m.metric || idx, tone: m.withinTolerance ? "ok" : "error" },
            `${text(m.metric)}: ${Number.isFinite(m.candidate) ? m.candidate.toFixed(4) : text(m.candidate)} (${m.improvement >= 0 ? "+" : ""}${Number.isFinite(m.improvement) ? m.improvement.toFixed(4) : text(m.improvement)})`
          ))
        ) : measurements.length > 0 && h(
          "div",
          { className: "bioeyes-table-wrap", style: { marginTop: "8px" } },
          h(
            "table",
            { className: "bioeyes-table", "aria-label": `\u5BF9\u6BD4\u6307\u6807 ${text(report.evaluationId)}` },
            h(
              "thead",
              {},
              h(
                "tr",
                {},
                h("th", {}, "\u6307\u6807"),
                h("th", {}, "\u57FA\u7EBF"),
                h("th", {}, "\u5019\u9009"),
                h("th", {}, "\u53D8\u5316"),
                h("th", {}, "\u5BB9\u5DEE\u5224\u5B9A")
              )
            ),
            h(
              "tbody",
              {},
              ...measurements.map((m, idx) => h(
                "tr",
                { key: m.metric || idx },
                h("td", {}, text(m.metric)),
                h("td", { className: "bioeyes-mono" }, Number.isFinite(m.baseline) ? m.baseline.toFixed(4) : text(m.baseline)),
                h("td", { className: "bioeyes-mono" }, Number.isFinite(m.candidate) ? m.candidate.toFixed(4) : text(m.candidate)),
                h("td", { className: "bioeyes-mono" }, Number.isFinite(m.improvement) ? `${m.improvement >= 0 ? "+" : ""}${m.improvement.toFixed(4)}` : text(m.improvement)),
                h("td", {}, h(Badge, { tone: m.withinTolerance ? "ok" : "error" }, m.withinTolerance ? "\u8FBE\u6807" : "\u56DE\u9000\u8D85\u9650"))
              ))
            )
          )
        )
      );
    })
  );
}
function parseDelimitedRows(raw, delimiter = ",") {
  const rows = [];
  let row3 = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inQuotes) {
      if (ch === '"') {
        if (raw[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row3.push(cell);
      cell = "";
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && raw[i + 1] === "\n") i++;
      row3.push(cell);
      if (row3.some((item) => item !== "")) rows.push(row3);
      row3 = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row3.length > 0) {
    row3.push(cell);
    if (row3.some((item) => item !== "")) rows.push(row3);
  }
  return rows;
}
function RichFilePreview({
  preview,
  fallbackTitle = "\u6587\u4EF6\u9884\u89C8",
  canSendToChat = false,
  requestBusy = false,
  onSendToChat,
  onOpenInWorkbench
}) {
  const [showRawView, setShowRawView] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    setShowRawView(false);
  }, [preview?.path]);
  if (!preview) return null;
  const title = rawText(preview.path || fallbackTitle, fallbackTitle);
  const rawContent = preview.content ?? preview.text ?? "";
  const pathLower = String(preview.path || fallbackTitle || "").toLowerCase();
  const inferredKind = preview.kind || (preview.dataUrl ? "image" : pathLower.endsWith(".json") ? "json" : pathLower.endsWith(".csv") || pathLower.endsWith(".tsv") ? "table" : pathLower.endsWith(".md") || pathLower.endsWith(".markdown") || pathLower.endsWith(".rmd") ? "markdown" : "text");
  let body;
  let columnsTruncated = false;
  if (inferredKind === "image") {
    const safeUrl = typeof preview.dataUrl === "string" && SAFE_IMAGE_DATA_URL.test(preview.dataUrl.trim()) ? preview.dataUrl.trim() : "";
    body = safeUrl ? h("img", { className: "bioeyes-preview-img", src: safeUrl, alt: title }) : h("p", { role: "alert" }, "\u56FE\u50CF\u6570\u636E\u683C\u5F0F\u672A\u901A\u8FC7\u5B89\u5168\u6821\u9A8C\uFF0C\u5DF2\u62D2\u7EDD\u5185\u5D4C\u663E\u793A\u3002");
  } else if (inferredKind === "table" && !showRawView) {
    const delimiter = preview.delimiter || (pathLower.endsWith(".tsv") ? "	" : ",");
    const rows = parseDelimitedRows(String(rawContent), delimiter);
    const header = rows[0] || [];
    const shownHeader = header.slice(0, MAX_TABLE_COLUMNS);
    columnsTruncated = header.length > shownHeader.length;
    const dataRows = rows.slice(1, 101);
    body = rows.length > 0 ? h(
      "div",
      { className: "bioeyes-stack" },
      h(
        "div",
        { className: "bioeyes-row-between" },
        h("span", { className: "bioeyes-muted" }, `\u8868\u683C\u9884\u89C8\uFF08${Math.max(0, rows.length - 1)} \u884C${rows.length > 101 ? "\uFF0C\u4EC5\u5C55\u793A\u524D 100 \u884C" : ""}\uFF09`),
        h("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setShowRawView(true) }, "\u67E5\u770B\u539F\u6587")
      ),
      h(
        "div",
        { className: "bioeyes-table-wrap" },
        h(
          "table",
          { className: "bioeyes-table" },
          h("thead", {}, h("tr", {}, ...shownHeader.map((col, i) => h("th", { key: i }, col)))),
          h("tbody", {}, ...dataRows.map((cols, rIdx) => h(
            "tr",
            { key: rIdx },
            ...shownHeader.map((_, cIdx) => h("td", { key: cIdx }, cols[cIdx] ?? ""))
          )))
        )
      )
    ) : h("pre", { className: "bioeyes-pre" }, rawText(rawContent, ""));
  } else if (inferredKind === "markdown" && !showRawView) {
    body = h(
      "div",
      { className: "bioeyes-stack" },
      h(
        "div",
        { className: "bioeyes-row-between" },
        h("span", { className: "bioeyes-muted" }, "Markdown \u6E32\u67D3\u89C6\u56FE"),
        h("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setShowRawView(true) }, "\u67E5\u770B\u539F\u6587")
      ),
      h(MarkdownPreview, { content: String(rawContent) })
    );
  } else if (inferredKind === "json") {
    let formatted = String(rawContent);
    try {
      formatted = JSON.stringify(JSON.parse(formatted), null, 2);
    } catch {
    }
    body = h("pre", { className: "bioeyes-pre" }, formatted);
  } else {
    body = h(
      "div",
      { className: "bioeyes-stack" },
      (inferredKind === "table" || inferredKind === "markdown") && h(
        "div",
        { className: "bioeyes-row", style: { justifyContent: "flex-end" } },
        h(
          "button",
          { type: "button", className: "bioeyes-btn-compact", onClick: () => setShowRawView(false) },
          inferredKind === "table" ? "\u5207\u6362\u8868\u683C\u89C6\u56FE" : "\u5207\u6362\u6E32\u67D3\u89C6\u56FE"
        )
      ),
      h("pre", { className: "bioeyes-pre" }, rawText(rawContent, ""))
    );
  }
  const canSendContent = inferredKind !== "image" || Boolean(preview.path);
  return h(
    "article",
    { className: "bioeyes-card", "aria-label": "\u6587\u4EF6\u9884\u89C8" },
    h(
      "div",
      { className: "bioeyes-row-between" },
      h("strong", { className: "bioeyes-mono bioeyes-truncate", title }, title),
      h(
        "div",
        { className: "bioeyes-row" },
        preview.mime && h(Badge, { tone: "neutral" }, preview.mime),
        Number.isFinite(preview.totalSize) && h("span", { className: "bioeyes-muted" }, formatBytes(preview.totalSize)),
        (preview.truncated || inferredKind === "table" && columnsTruncated) && h(Badge, { tone: "warn" }, "\u5DF2\u622A\u65AD\u9884\u89C8"),
        onOpenInWorkbench && h("button", {
          type: "button",
          className: "bioeyes-link-btn",
          onClick: onOpenInWorkbench
        }, "\u5728\u4E3B\u5DE5\u4F5C\u53F0\u6253\u5F00"),
        canSendToChat && onSendToChat && canSendContent && h("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: requestBusy,
          onClick: () => onSendToChat({
            kind: "file",
            title: `\u6587\u4EF6\uFF1A${title}`,
            summary: `${preview.mime || inferredKind} \xB7 ${Number.isFinite(preview.totalSize) ? formatBytes(preview.totalSize) : "\u9884\u89C8\u7247\u6BB5"}`,
            content: inferredKind === "image" ? `\u56FE\u50CF\u8DEF\u5F84\uFF1A${title}\uFF08MIME: ${preview.mime || "image"}\uFF0C\u5927\u5C0F\uFF1A${formatBytes(preview.totalSize)}\uFF09` : clipUtf8(String(rawContent), 1e4),
            prompt: `\u8BF7\u5E2E\u6211\u5206\u6790\u6587\u4EF6 ${title} \u7684\u6838\u5FC3\u5185\u5BB9\u3001\u5F02\u5E38\u9879\u4E0E\u4E0B\u4E00\u6B65\u5EFA\u8BAE\u3002`
          })
        }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u5206\u6790")
      )
    ),
    body
  );
}
function TerminalEntriesList({
  entries = [],
  receipt,
  canSendToChat = false,
  requestBusy = false,
  onSendToChat
}) {
  return h(
    "div",
    { className: "bioeyes-stack" },
    entries.length === 0 ? h("p", { className: "bioeyes-muted" }, "\u6CA1\u6709\u7EC8\u7AEF\u6216\u4F5C\u4E1A\u8BB0\u5F55\u3002") : entries.map((entry, index) => {
      const stderrText = entry?.stderr || entry?.result?.stderr || entry?.result?.error || entry?.error || "";
      const stdoutText = entry?.stdout || entry?.result?.stdout || entry?.result?.output || "";
      const hasError = Boolean(stderrText || Number.isInteger(entry?.result?.exitCode) && entry.result.exitCode !== 0 || entry?.status === "failed");
      const label = rawText(entry?.title || entry?.step || entry?.kind, `\u8BB0\u5F55 ${index + 1}`);
      return h(
        "article",
        { key: index, className: "bioeyes-card-subtle" },
        h(
          "div",
          { className: "bioeyes-row-between" },
          h("strong", {}, label),
          h(
            "div",
            { className: "bioeyes-row" },
            entry?.status && h(Badge, { tone: statusTone(entry.status) }, normalizedStatus(entry.status)),
            canSendToChat && onSendToChat && hasError && h("button", {
              type: "button",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: requestBusy,
              onClick: () => onSendToChat({
                kind: "terminal-error",
                title: `\u7EC8\u7AEF\u5F02\u5E38\uFF1A${label}`,
                summary: stderrText ? String(stderrText).slice(0, 180) : `\u9000\u51FA\u7801 ${entry?.result?.exitCode ?? "\u975E\u96F6"}`,
                content: clipUtf8([
                  entry?.command ? `\u547D\u4EE4\uFF1A
${entry.command}` : "",
                  Number.isInteger(entry?.result?.exitCode) ? `\u9000\u51FA\u7801\uFF1A${entry.result.exitCode}` : "",
                  stderrText ? `\u9519\u8BEF\u8F93\u51FA\uFF1A
${stderrText}` : "",
                  stdoutText ? `\u6807\u51C6\u8F93\u51FA\uFF1A
${stdoutText}` : ""
                ].filter(Boolean).join("\n\n"), 1e4),
                prompt: "\u8BF7\u7ED3\u5408\u4EE5\u4E0B\u7EC8\u7AEF\u9519\u8BEF\u8F93\u51FA\u6392\u67E5\u95EE\u9898\u539F\u56E0\uFF0C\u5E76\u7ED9\u51FA\u53EF\u6267\u884C\u4FEE\u590D\u6B65\u9AA4\u3002"
              })
            }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u6392\u67E5")
          )
        ),
        entry?.command && h(
          import_react.default.Fragment,
          {},
          h("div", { className: "bioeyes-muted", style: { marginTop: "4px" } }, "\u547D\u4EE4"),
          h("pre", { className: "bioeyes-pre" }, rawText(entry.command))
        ),
        entry?.commandReceipt && h(
          import_react.default.Fragment,
          {},
          h("div", { className: "bioeyes-muted", style: { marginTop: "4px" } }, "\u547D\u4EE4\u56DE\u6267"),
          h("pre", { className: "bioeyes-pre" }, typeof entry.commandReceipt === "string" ? rawText(entry.commandReceipt) : safeJson(entry.commandReceipt))
        ),
        stdoutText && h(
          import_react.default.Fragment,
          {},
          h("div", { className: "bioeyes-muted", style: { marginTop: "4px" } }, "\u6807\u51C6\u8F93\u51FA"),
          h("pre", { className: "bioeyes-pre" }, rawText(stdoutText))
        ),
        stderrText && h(
          import_react.default.Fragment,
          {},
          h("div", { className: "bioeyes-muted", style: { marginTop: "4px" } }, "\u9519\u8BEF\u8F93\u51FA"),
          h("pre", { className: "bioeyes-pre" }, rawText(stderrText))
        ),
        Number.isInteger(entry?.result?.exitCode) && h(Line, { label: "\u9000\u51FA\u7801", value: entry.result.exitCode }),
        (entry?.timestamp || entry?.at) && h(Line, { label: "\u65F6\u95F4", value: formatDateTime(entry.timestamp || entry.at) })
      );
    }),
    receipt && h(
      "article",
      { className: "bioeyes-card-subtle" },
      h("strong", {}, "\u547D\u4EE4\u56DE\u6267"),
      h("pre", { className: "bioeyes-pre" }, safeJson(receipt))
    )
  );
}
function stepPillMeta(step) {
  const st = step?.status || "unknown";
  if (st === "completed") return { glyph: "\u2713", cls: "bioeyes-step-pill bioeyes-step-pill-ok" };
  if (["running", "submitting", "queued"].includes(st)) return { glyph: "\u25CF", cls: "bioeyes-step-pill bioeyes-step-pill-info" };
  if (["failed", "cancelled", "canceled"].includes(st)) return { glyph: "\u2715", cls: "bioeyes-step-pill bioeyes-step-pill-error" };
  if (["blocked", "paused", "unknown", "needs-reconcile", "partial"].includes(st)) return { glyph: "!", cls: "bioeyes-step-pill bioeyes-step-pill-warn" };
  return { glyph: "\u25CB", cls: "bioeyes-step-pill" };
}
function collectBatchArtifacts(batch, remoteFilesList) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  const pushFile = (filePath, step) => {
    const clean = typeof filePath === "string" ? filePath.trim() : "";
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push({ path: clean, step: step || "" });
  };
  if (Array.isArray(remoteFilesList)) {
    for (const item of remoteFilesList) {
      pushFile(item?.path || item?.name, item?.step);
    }
  }
  const steps = Array.isArray(batch?.steps) ? batch.steps : [];
  for (const step of steps) {
    const scope = Array.isArray(step?.plan?.outputScope) ? step.plan.outputScope : [];
    for (const relPath of scope) {
      pushFile(relPath, step?.id || step?.title || "");
    }
  }
  return out;
}
function pickCockpitWorkflow(workflows) {
  if (!Array.isArray(workflows) || workflows.length === 0) return null;
  const pending = workflows.find((wf) => wf && !wf.adopted && wf.status !== "active" && wf.status !== "revoked");
  if (pending) return pending;
  const active = workflows.find((wf) => wf && (wf.adopted || wf.status === "active"));
  if (active) return active;
  return workflows[0];
}
function ResearchSidebar({ sessionId, onOpenWorkbench }) {
  useResearchStyle();
  const mountedRef = useMountedRef();
  const shared = useResearchStoreSelector((state) => ({
    selectedBatchId: state.selectedBatchId,
    selectedSshSessionId: state.selectedSshSessionId,
    overviewRev: selectTopicRevision(state, ["bridge", "ssh", "batches", "workflows", "review", "task", "session"]),
    filesRev: selectTopicRevision(state, ["batches", "files"])
  }), shallowResearchStateEqual);
  const [overview, setOverview] = (0, import_react.useState)(null);
  const [overviewError, setOverviewError] = (0, import_react.useState)("");
  const [manualRefresh, setManualRefresh] = (0, import_react.useState)(0);
  const [cmdOpen, setCmdOpen] = (0, import_react.useState)(false);
  const [terminalCommand, setTerminalCommand] = (0, import_react.useState)("");
  const [filesListState, setFilesListState] = (0, import_react.useState)({ batchId: "", sessionId: "", files: [], loading: false, error: "" });
  const [previewPath, setPreviewPath] = (0, import_react.useState)("");
  const [previewState, setPreviewState] = (0, import_react.useState)({ batchId: "", path: "", preview: null, loading: false, error: "" });
  const [requestState, setRequestState] = (0, import_react.useState)(null);
  const [confirmState, setConfirmState] = (0, import_react.useState)(null);
  const [toast, setToast] = (0, import_react.useState)(null);
  const [actionBusy, setActionBusy] = (0, import_react.useState)(false);
  const [actionError, setActionError] = (0, import_react.useState)("");
  const requestController = (0, import_react.useRef)(null);
  const actionControllerRef = (0, import_react.useRef)(null);
  const liveSessionRef = (0, import_react.useRef)({ sessionId: "", projectId: "" });
  const overviewData = overview?.sessionId === sessionId ? overview.data : null;
  const status = overviewData?.status || {};
  const enabled = status.enabled === true;
  const canQueryBatchFiles = Boolean(enabled && status.task && !status.task.needsResume);
  const batches = batchRows(overviewData);
  const selectedBatchId = shared.selectedBatchId && batches.some((b) => (b.batchId || b.id) === shared.selectedBatchId) ? shared.selectedBatchId : status.task?.selectedBatchId && batches.some((b) => (b.batchId || b.id) === status.task.selectedBatchId) ? status.task.selectedBatchId : batches[0]?.batchId || batches[0]?.id || "";
  const selectedBatch = batches.find((b) => (b.batchId || b.id) === selectedBatchId) || null;
  const approvals = useResearchApprovals(sessionId, selectedBatchId);
  const { overviewRev, filesRev } = shared;
  (0, import_react.useEffect)(() => researchStore.retainLiveSync(), []);
  (0, import_react.useEffect)(() => {
    actionControllerRef.current?.abort();
    actionControllerRef.current = null;
    setCmdOpen(false);
    setTerminalCommand("");
    setPreviewPath("");
    setPreviewState({ batchId: "", path: "", preview: null, loading: false, error: "" });
    setFilesListState({ batchId: "", sessionId: "", files: [], loading: false, error: "" });
    setRequestState(null);
    setToast(null);
    setConfirmState(null);
    setActionError("");
    setActionBusy(false);
  }, [sessionId]);
  (0, import_react.useEffect)(() => {
    setPreviewPath("");
    setPreviewState({ batchId: "", path: "", preview: null, loading: false, error: "" });
  }, [selectedBatchId]);
  (0, import_react.useEffect)(() => () => {
    requestController.current?.abort();
    requestController.current = null;
    if (mountedRef.current) setRequestState((prev) => prev?.status === "sending" ? null : prev);
  }, [sessionId, selectedBatchId]);
  (0, import_react.useEffect)(() => () => {
    actionControllerRef.current?.abort();
    actionControllerRef.current = null;
  }, []);
  (0, import_react.useEffect)(() => {
    let active = true;
    const controller = new AbortController();
    getJson("overview", { sessionId }, controller.signal).then((data) => {
      if (!active) return;
      setOverview({ sessionId, data });
      setOverviewError("");
    }).catch((error) => {
      if (active && !controller.signal.aborted) setOverviewError(errText(error));
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionId, overviewRev, manualRefresh]);
  (0, import_react.useEffect)(() => {
    if (!canQueryBatchFiles || !selectedBatchId) {
      setFilesListState({ batchId: "", sessionId: "", files: [], loading: false, error: "" });
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    setFilesListState((prev) => ({
      batchId: selectedBatchId,
      sessionId,
      files: prev.batchId === selectedBatchId && prev.sessionId === sessionId ? prev.files : [],
      loading: true,
      error: ""
    }));
    getJson("files", { sessionId, batchId: selectedBatchId }, controller.signal).then((data) => {
      if (!active) return;
      setFilesListState({
        batchId: selectedBatchId,
        sessionId,
        files: Array.isArray(data?.files) ? data.files : [],
        loading: false,
        error: ""
      });
    }).catch((error) => {
      if (active && !controller.signal.aborted) {
        setFilesListState((prev) => ({
          batchId: selectedBatchId,
          sessionId,
          files: prev.batchId === selectedBatchId && prev.sessionId === sessionId ? prev.files : [],
          loading: false,
          error: errText(error)
        }));
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionId, canQueryBatchFiles, selectedBatchId, filesRev, manualRefresh]);
  (0, import_react.useEffect)(() => {
    if (!canQueryBatchFiles || !selectedBatchId || !previewPath) {
      setPreviewState({ batchId: "", path: "", preview: null, loading: false, error: "" });
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    setPreviewState({ batchId: selectedBatchId, path: previewPath, preview: null, loading: true, error: "" });
    getJson("files", { sessionId, batchId: selectedBatchId, path: previewPath }, controller.signal).then((data) => {
      if (!active) return;
      setPreviewState({
        batchId: selectedBatchId,
        path: previewPath,
        preview: data?.preview || null,
        loading: false,
        error: data?.preview ? "" : "\u8BE5\u6587\u4EF6\u6682\u4E0D\u652F\u6301\u5185\u8054\u9884\u89C8\u3002"
      });
    }).catch((error) => {
      if (active && !controller.signal.aborted) {
        setPreviewState({
          batchId: selectedBatchId,
          path: previewPath,
          preview: null,
          loading: false,
          error: errText(error)
        });
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionId, canQueryBatchFiles, selectedBatchId, previewPath, manualRefresh]);
  const refresh = () => setManualRefresh((n) => n + 1);
  const jumpToWorkbench = (targetTab = "experiments", options = null) => {
    researchStore.openWorkbenchTab(targetTab, options ?? (targetTab === "experiments" ? { batchId: "", sessionId: "" } : null));
    onOpenWorkbench?.(targetTab);
  };
  const submitAgentRequest = async (input3) => {
    setToast(null);
    if (await approvals.submit(input3) && input3.action === "exec") {
      if (!mountedRef.current) return;
      setTerminalCommand((previous) => previous.trim() === input3.command ? "" : previous);
    }
  };
  const handleSendToChat = async (payload) => {
    requestController.current?.abort();
    const controller = new AbortController();
    requestController.current = controller;
    const context = { sessionId, batchId: selectedBatchId || "" };
    setRequestState({ ...context, status: "sending" });
    setToast(null);
    try {
      await postResearchContext(sessionId, payload, controller.signal);
      if (mountedRef.current && !controller.signal.aborted && requestController.current === controller) {
        setRequestState(null);
        setToast({ tone: "ok", message: `\u5DF2\u5C06\u300C${payload.title || "\u9009\u4E2D\u4E0A\u4E0B\u6587"}\u300D\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\uFF0C\u4E3B Agent \u5C06\u5728\u4E0B\u4E00\u8F6E\u5904\u7406\u3002` });
      }
    } catch (error) {
      if (mountedRef.current && !controller.signal.aborted && requestController.current === controller) {
        setRequestState(null);
        setToast({ tone: "error", message: `\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u5931\u8D25\uFF1A${errText(error)}` });
      }
    }
  };
  const runConfirmedLocalAction = async () => {
    if (!confirmState?.payload) return;
    const live = liveSessionRef.current;
    if (confirmState.boundSessionId && confirmState.boundSessionId !== live.sessionId || confirmState.boundProjectId && (!live.sessionId || live.projectId !== confirmState.boundProjectId)) {
      setConfirmState(null);
      setToast({ tone: "error", message: "\u5F53\u524D\u4F1A\u8BDD\u6216\u9879\u76EE\u5DF2\u5207\u6362\uFF0C\u5DF2\u53D6\u6D88\u65E7\u76EE\u6807\u7684\u5F85\u786E\u8BA4\u64CD\u4F5C\uFF0C\u8BF7\u5728\u5F53\u524D\u4F1A\u8BDD\u91CD\u65B0\u786E\u8BA4\u3002" });
      return;
    }
    actionControllerRef.current?.abort();
    const controller = new AbortController();
    actionControllerRef.current = controller;
    setActionBusy(true);
    setActionError("");
    setToast(null);
    try {
      await postLocalAction({ ...confirmState.payload, confirm: true }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      setToast({ tone: "ok", message: confirmState.successMessage || "\u64CD\u4F5C\u5DF2\u5B8C\u6210\u3002" });
      setConfirmState(null);
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setToast({ tone: "error", message: `\u64CD\u4F5C\u5931\u8D25\uFF1A${errText(error)}` });
      setActionError(errText(error));
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setActionBusy(false);
    }
  };
  const visibleRequest = requestState?.sessionId === sessionId && (!requestState.batchId || requestState.batchId === selectedBatchId) ? requestState : null;
  const requestBusy = visibleRequest?.status === "sending";
  const sshSessions = Array.isArray(overviewData?.ssh?.sessions) ? overviewData.ssh.sessions : [];
  const connectedSshSessions = sshSessions.filter((item) => item && (!item.state || item.state === "connected"));
  const connectedSshCount = Array.isArray(overviewData?.ssh?.sessions) ? countConnectedSsh(overviewData.ssh.sessions) : overviewData?.ssh?.connectedCount ?? 0;
  const primaryCluster = connectedSshSessions.find((s) => s.sessionId === shared.selectedSshSessionId) || connectedSshSessions[0] || null;
  const bridgeInfo = backendStatusInfo(overviewData?.bridge);
  const effectiveTaskId = selectedBatch?.taskId || status.task?.taskId || "";
  const effectiveProjectId = selectedBatch?.projectId || status.task?.projectId || "";
  liveSessionRef.current = { sessionId, projectId: effectiveProjectId };
  (0, import_react.useEffect)(() => {
    setConfirmState(null);
    setActionError("");
  }, [sessionId, selectedBatchId, effectiveProjectId]);
  const rawComparisons = Array.isArray(overviewData?.comparisons) ? overviewData.comparisons : [];
  const comparisons = effectiveTaskId ? rawComparisons.filter((cmp) => cmp && (!cmp.sessionId || cmp.sessionId === sessionId) && typeof cmp.taskId === "string" && cmp.taskId === effectiveTaskId) : [];
  const rawWorkflows = Array.isArray(overviewData?.workflows) ? overviewData.workflows : [];
  const workflows = effectiveProjectId ? rawWorkflows.filter((wf) => wf && typeof wf.projectId === "string" && wf.projectId === effectiveProjectId) : [];
  const featuredWorkflow = pickCockpitWorkflow(workflows);
  const rawReviews = Array.isArray(overviewData?.reviews) ? overviewData.reviews : [];
  const activeReview = effectiveTaskId && rawReviews.find((item) => item && item.sessionId === sessionId && item.taskId === effectiveTaskId) || (status.review && (!effectiveTaskId || (status.review.taskId ? status.review.taskId === effectiveTaskId : status.task?.taskId === effectiveTaskId)) ? status.review : null);
  const steps = Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : [];
  const completedStepsCount = steps.filter((s) => s?.status === "completed").length;
  const activeJobSteps = steps.filter((s) => s?.jobId && ["running", "unknown", "needs-reconcile"].includes(s.status));
  const canResumeBatch = Boolean(
    selectedBatch?.batchId && selectedBatch.status !== "prepared" && steps.some((s) => ["needs-reconcile", "paused", "prepared", "queued", "unknown"].includes(s.status))
  );
  const liveFiles = filesListState.batchId === selectedBatchId && filesListState.sessionId === sessionId ? filesListState.files : [];
  const artifacts = collectBatchArtifacts(selectedBatch, liveFiles);
  const activePreview = previewState.batchId === selectedBatchId && previewState.path === previewPath ? previewState : null;
  const renderClusterLink = () => {
    const label = connectedSshCount > 0 ? primaryCluster?.host ? connectedSshCount > 1 ? `${text(primaryCluster.host)} +${connectedSshCount - 1}` : text(primaryCluster.host) : `\u5DF2\u8FDE\u63A5 ${connectedSshCount} \u4E2A\u96C6\u7FA4` : bridgeInfo.phase === "failed" ? "\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u5F02\u5E38" : "\u672A\u8FDE\u63A5\u96C6\u7FA4";
    const dotClass = connectedSshCount > 0 ? "bioeyes-dot bioeyes-dot-ok" : bridgeInfo.phase === "failed" ? "bioeyes-dot bioeyes-dot-error" : "bioeyes-dot";
    return h(
      "button",
      {
        type: "button",
        className: "bioeyes-link-btn",
        title: "\u524D\u5F80\u300C\u96C6\u7FA4\u4E0E\u6587\u4EF6\u300D\u7BA1\u7406\u8FDE\u63A5\u4E0E\u6587\u4EF6",
        onClick: () => jumpToWorkbench("files", primaryCluster?.sessionId ? { sshSessionId: primaryCluster.sessionId } : null)
      },
      h("span", { className: dotClass, "aria-hidden": true }),
      h("span", { className: "bioeyes-truncate" }, label)
    );
  };
  const renderUnavailableSession = () => h(
    "article",
    {
      className: "bioeyes-cockpit-card",
      "data-cockpit-card": "unavailable-guidance"
    },
    h(
      "div",
      { className: "bioeyes-cockpit-card-head" },
      h("h3", { className: "bioeyes-cockpit-card-title" }, "\u5F53\u524D\u4F1A\u8BDD\u6682\u4E0D\u53EF\u7528\u79D1\u7814\u5DE5\u4F5C\u53F0"),
      h(Badge, { tone: "neutral" }, "\u79D1\u7814\u5DE5\u5177\u672A\u5C31\u7EEA")
    ),
    h(
      "p",
      { className: "bioeyes-muted", style: { margin: 0 } },
      "\u5F53\u524D\u5B98\u65B9\u4F1A\u8BDD\u5C1A\u672A\u62A5\u544A\u79D1\u7814\u5DE5\u5177\u53EF\u7528\u72B6\u6001\u3002\u53EF\u5728\u4E3B\u5DE5\u4F5C\u53F0\u6D4F\u89C8\u79D1\u7814\u8D44\u6599\u4E0E\u7BA1\u7406\u96C6\u7FA4\u6587\u4EF6\u3002"
    ),
    h(
      "div",
      { className: "bioeyes-row-between", style: { paddingTop: "4px", borderTop: "1px solid var(--research-border)" } },
      renderClusterLink(),
      onOpenWorkbench && h("button", {
        type: "button",
        className: "bioeyes-research-primary bioeyes-btn-compact",
        onClick: () => jumpToWorkbench("experiments")
      }, "\u6253\u5F00\u79D1\u7814\u5DE5\u4F5C\u53F0 \u2192")
    )
  );
  const projectNotice = researchProjectDirectoryNotice(status);
  const renderProgressCard = () => h(
    "article",
    {
      className: "bioeyes-cockpit-card",
      "aria-label": "\u5F53\u524D\u8FDB\u5EA6",
      "data-cockpit-card": "progress"
    },
    h(
      "div",
      { className: "bioeyes-cockpit-card-head" },
      h("h3", { className: "bioeyes-cockpit-card-title" }, "1. \u5F53\u524D\u8FDB\u5EA6"),
      renderClusterLink()
    ),
    h(
      "div",
      { className: "bioeyes-row-between" },
      h(
        "div",
        { className: "bioeyes-row" },
        h(
          Badge,
          { tone: statusTone(status.task?.executionStatus) },
          EXECUTION_LABELS[status.task?.executionStatus] || (status.task ? "\u72B6\u6001\u672A\u77E5" : "\u5C1A\u672A\u7ED1\u5B9A\u4EFB\u52A1")
        ),
        status.task?.taskId && h("span", { className: "bioeyes-mono bioeyes-muted bioeyes-truncate" }, text(status.task.taskId))
      ),
      selectedBatch && onOpenWorkbench && h("button", {
        type: "button",
        className: "bioeyes-link-btn",
        onClick: () => jumpToWorkbench("experiments", { batchId: selectedBatchId, sessionId })
      }, "\u67E5\u770B DAG")
    ),
    status.error && h("p", { role: "alert", style: { margin: 0 } }, text(status.error)),
    projectNotice && h("p", { role: "status", className: "bioeyes-notice" }, projectNotice),
    !status.task && !projectNotice && h(
      "p",
      { className: "bioeyes-muted", style: { margin: 0 } },
      "\u5728\u5F53\u524D\u4F1A\u8BDD\u53D1\u9001\u300C\u8BF7\u4F7F\u7528\u79D1\u7814\u5DE5\u4F5C\u53F0\u5B8C\u6210\u2026\u2026\u300D\uFF0C\u5E76\u8BF4\u660E\u7814\u7A76\u76EE\u6807\u3002\u65B0\u5EFA\u4F1A\u8BDD\u65F6\u53EF\u9009\u62E9\u300C\u79D1\u7814\u300DAgent \u9884\u8BBE\u3002"
    ),
    status.task?.needsResume && h(
      "div",
      { className: "bioeyes-card-subtle bioeyes-stack" },
      h("span", { className: "bioeyes-muted" }, "\u68C0\u6D4B\u5230\u5DF2\u6301\u4E45\u5316\u7684\u79D1\u7814\u4EFB\u52A1\uFF0C\u6062\u590D\u540E\u53EF\u7EE7\u7EED\u63A8\u8FDB\uFF08\u4E0D\u81EA\u52A8\u91CD\u63D0\u4F5C\u4E1A\uFF0C\u4E0D\u91CD\u7F6E\u5BA1\u67E5\u8F6E\u6B21\uFF09\u3002"),
      h(
        "div",
        { className: "bioeyes-row" },
        h("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: Boolean(projectNotice) || requestBusy || approvals.isPending({ action: "resumeTask", taskId: status.task.taskId }),
          onClick: () => submitAgentRequest({ action: "resumeTask", taskId: status.task.taskId })
        }, "\u6062\u590D\u4EFB\u52A1")
      )
    ),
    batches.length > 1 && h("select", {
      value: selectedBatchId,
      "aria-label": "\u9009\u62E9\u5B9E\u9A8C\u6279\u6B21",
      onChange: (event) => {
        const id = event.target.value;
        researchStore.setSelectedBatch(id, sessionId);
      }
    }, ...batches.map((batch, index) => h("option", {
      key: batch.batchId || batch.id || index,
      value: batch.batchId || batch.id || ""
    }, safeBatchLabel(batch, index)))),
    selectedBatch && h(
      "div",
      { className: "bioeyes-stack" },
      h(
        "div",
        { className: "bioeyes-row-between" },
        h(
          "span",
          { className: "bioeyes-muted" },
          steps.length > 0 ? `\u5171 ${steps.length} \u6B65 \xB7 \u5DF2\u5B8C\u6210 ${completedStepsCount}/${steps.length}` : "\u5F53\u524D\u5B9E\u9A8C\u6279\u6B21"
        ),
        h(Badge, { tone: statusTone(selectedBatch.status) }, normalizedStatus(selectedBatch.status))
      ),
      steps.length > 0 && h(
        "div",
        { className: "bioeyes-step-pills", "aria-label": "\u6279\u6B21\u6B65\u9AA4\u8FDB\u5EA6" },
        ...steps.map((step, index) => {
          const meta = stepPillMeta(step);
          const stepName = rawText(step.title || step.label || step.plan?.title || step.id, `\u6B65\u9AA4 ${index + 1}`);
          const tooltip = `${stepName} \xB7 ${normalizedStatus(step.status)}${step.jobId ? ` \xB7 \u4F5C\u4E1A #${step.jobId}` : ""}${step.error ? ` \xB7 ${step.error}` : ""}`;
          return h(
            "div",
            {
              key: step.id || index,
              className: meta.cls,
              title: tooltip,
              "data-step-status": step.status || "unknown"
            },
            h("span", { className: "bioeyes-step-glyph", "aria-hidden": true }, meta.glyph),
            h("span", { className: "bioeyes-truncate" }, stepName)
          );
        })
      ),
      h(
        "div",
        { className: "bioeyes-row" },
        selectedBatch.batchId && h("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: actionBusy,
          onClick: () => setConfirmState({
            title: "\u786E\u8BA4\u540C\u6B65\u4F5C\u4E1A\u72B6\u6001",
            boundSessionId: sessionId,
            boundProjectId: effectiveProjectId,
            description: "\u7ACB\u5373\u67E5\u8BE2\u8FDC\u7A0B\u8C03\u5EA6\u5668\u5E76\u540C\u6B65\u5F53\u524D\u5B9E\u9A8C\u5404\u6B65\u9AA4\u7684\u6700\u65B0\u4F5C\u4E1A\u72B6\u6001\uFF08\u672C\u5730\u67E5\u8BE2\uFF0C\u4E0D\u6D88\u8017\u6A21\u578B\u8F6E\u6B21\uFF09\u3002",
            details: `\u76EE\u6807\u96C6\u7FA4\uFF1A${selectedBatch.target?.host || "\u5F53\u524D\u96C6\u7FA4"} \xB7 \u8BA1\u5212\u54C8\u5E0C ${shortHash(selectedBatch.planHash)}`,
            confirmLabel: "\u786E\u8BA4\u540C\u6B65",
            payload: { action: "reconcileBatch", batchId: selectedBatch.batchId, sessionId },
            successMessage: "\u5DF2\u540C\u6B65\u6700\u65B0\u4F5C\u4E1A\u72B6\u6001\u3002"
          })
        }, "\u540C\u6B65\u4F5C\u4E1A\u72B6\u6001"),
        selectedBatch.status === "prepared" && selectedBatch.batchId && h("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: requestBusy || approvals.isPending({ action: "executeBatch", batchId: selectedBatch.batchId }),
          onClick: () => submitAgentRequest({ action: "executeBatch", batchId: selectedBatch.batchId })
        }, "\u8BF7\u6C42\u6267\u884C"),
        canResumeBatch && h("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: requestBusy || approvals.isPending({ action: "resumeBatch", batchId: selectedBatch.batchId }),
          onClick: () => submitAgentRequest({ action: "resumeBatch", batchId: selectedBatch.batchId })
        }, "\u7EE7\u7EED"),
        ...activeJobSteps.map((step) => h("button", {
          key: `cancel-${step.jobId}`,
          type: "button",
          className: "bioeyes-btn-danger bioeyes-btn-compact",
          disabled: requestBusy || approvals.isPending({ action: "cancelJob", batchId: selectedBatch.batchId, jobId: step.jobId }),
          onClick: () => submitAgentRequest({ action: "cancelJob", batchId: selectedBatch.batchId, jobId: step.jobId })
        }, `\u53D6\u6D88\u4F5C\u4E1A ${step.jobId}`)),
        selectedBatch.batchId && h("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          "aria-expanded": cmdOpen,
          onClick: () => setCmdOpen((prev) => !prev)
        }, cmdOpen ? "\u6536\u8D77\u547D\u4EE4" : "\u53D1\u9001\u8FDC\u7AEF\u547D\u4EE4")
      ),
      cmdOpen && selectedBatch.batchId && h(
        "form",
        {
          className: "bioeyes-card-subtle bioeyes-stack",
          onSubmit: (event) => {
            event.preventDefault();
            const cmd = terminalCommand.trim();
            if (cmd) void submitAgentRequest({ action: "exec", batchId: selectedBatch.batchId, command: cmd });
          }
        },
        h("span", { className: "bioeyes-muted" }, "\u5411\u4E3B Agent \u53D1\u9001\u8FDC\u7AEF\u547D\u4EE4\uFF08\u5C06\u7ECF\u5DE6\u4FA7 DSH \u539F\u751F\u5DE5\u5177\u5BA1\u6279\u540E\u6267\u884C\uFF09"),
        h("textarea", {
          style: { minHeight: "54px", resize: "vertical" },
          value: terminalCommand,
          onChange: (event) => setTerminalCommand(event.target.value),
          placeholder: "\u8F93\u5165\u8981\u5728\u96C6\u7FA4\u6267\u884C\u7684\u53EA\u8BFB\u6392\u67E5\u6216\u5B9E\u9A8C\u547D\u4EE4\u2026",
          "aria-label": "\u5411\u4E3B Agent \u53D1\u9001\u8FDC\u7AEF\u547D\u4EE4"
        }),
        h(
          "div",
          { className: "bioeyes-row", style: { justifyContent: "flex-end" } },
          h("button", {
            type: "submit",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            disabled: !terminalCommand.trim() || requestBusy || approvals.isPending({ action: "exec", batchId: selectedBatch.batchId, command: terminalCommand.trim() })
          }, "\u63D0\u4EA4\u5BA1\u6279\u6267\u884C")
        )
      )
    )
  );
  const renderReviewCard = () => {
    const revTone = activeReview?.verdict === "ready" ? "ok" : activeReview?.verdict === "needs_revision" || activeReview?.status === "interrupted" ? "warn" : activeReview?.status === "failed" ? "error" : activeReview?.status === "running" ? "info" : "neutral";
    const wfIsActive = Boolean(featuredWorkflow && (featuredWorkflow.adopted || featuredWorkflow.status === "active"));
    return h(
      "article",
      {
        className: "bioeyes-cockpit-card",
        "aria-label": "\u5BA1\u67E5\u4E0E\u5BF9\u6BD4",
        "data-cockpit-card": "review"
      },
      h(
        "div",
        { className: "bioeyes-cockpit-card-head" },
        h("h3", { className: "bioeyes-cockpit-card-title" }, "2. \u5BA1\u67E5\u4E0E\u5BF9\u6BD4"),
        h(Badge, { tone: revTone }, reviewStatus(activeReview))
      ),
      h(ReviewCard, {
        review: activeReview,
        compact: true,
        embedded: true,
        canSendToChat: Boolean(sessionId),
        requestBusy,
        onSendToChat: handleSendToChat
      }),
      comparisons.length > 0 && h(
        "div",
        {
          className: "bioeyes-stack",
          style: { paddingTop: "6px", borderTop: "1px solid var(--research-border)" }
        },
        h(
          "div",
          { className: "bioeyes-row-between" },
          h("span", { className: "bioeyes-muted" }, "\u57FA\u7EBF\u4E0E\u5019\u9009\u5BF9\u6BD4"),
          onOpenWorkbench && h("button", {
            type: "button",
            className: "bioeyes-link-btn",
            onClick: () => jumpToWorkbench("experiments", selectedBatchId ? { batchId: selectedBatchId, sessionId } : null)
          }, "\u5B8C\u6574\u5BF9\u6BD4")
        ),
        h(ComparisonTable, { comparisons, compact: true })
      ),
      featuredWorkflow && h(
        "div",
        {
          className: "bioeyes-card-subtle bioeyes-row-between",
          style: { marginTop: "2px" }
        },
        h(
          "div",
          { className: "bioeyes-stack", style: { gap: "2px" } },
          h(
            "div",
            { className: "bioeyes-row" },
            h("strong", { className: "bioeyes-truncate" }, text(featuredWorkflow.name, "\u5019\u9009\u5DE5\u4F5C\u6D41")),
            h(
              Badge,
              { tone: wfIsActive ? "ok" : statusTone(featuredWorkflow.status) },
              WORKFLOW_LABELS[featuredWorkflow.status] || (wfIsActive ? "\u5DF2\u91C7\u7528" : "\u5F85\u91C7\u7528\u65B9\u6848")
            )
          ),
          h("span", { className: "bioeyes-muted bioeyes-mono" }, `\u7248\u672C ${shortHash(featuredWorkflow.hash)}`)
        ),
        wfIsActive ? h("button", {
          type: "button",
          className: "bioeyes-btn-danger bioeyes-btn-compact",
          disabled: actionBusy,
          onClick: () => {
            if (!effectiveProjectId || featuredWorkflow.projectId !== effectiveProjectId) return;
            setConfirmState({
              title: "\u786E\u8BA4\u64A4\u56DE\u5DF2\u91C7\u7528\u5DE5\u4F5C\u6D41",
              boundSessionId: sessionId,
              boundProjectId: effectiveProjectId,
              description: "\u64A4\u56DE\u540E\u8BE5\u7248\u672C\u5C06\u4E0D\u518D\u4F5C\u4E3A\u9879\u76EE\u6D3B\u8DC3\u5DE5\u4F5C\u6D41\uFF0C\u5386\u53F2\u5B9E\u9A8C\u8FD0\u884C\u5FEB\u7167\u4FDD\u6301\u5B8C\u6574\u53EA\u8BFB\u3002",
              details: [
                `\u9879\u76EE\u6807\u8BC6\uFF1A${rawText(featuredWorkflow.projectId)}`,
                `\u5DE5\u4F5C\u6D41\uFF1A${text(featuredWorkflow.name, "\u9879\u76EE\u5DE5\u4F5C\u6D41")}`,
                `\u7248\u672C\u54C8\u5E0C\uFF1A${rawText(featuredWorkflow.hash)}`
              ].join("\n"),
              confirmLabel: "\u786E\u8BA4\u64A4\u56DE",
              danger: true,
              payload: {
                action: "revokeWorkflow",
                workflowHash: featuredWorkflow.hash,
                projectId: featuredWorkflow.projectId,
                ...selectedBatchId ? { batchId: selectedBatchId } : {},
                sessionId
              },
              successMessage: "\u5DF2\u64A4\u56DE\u8BE5\u5DE5\u4F5C\u6D41\u7248\u672C\u3002"
            });
          }
        }, "\u64A4\u56DE") : h("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: actionBusy,
          onClick: () => {
            if (!effectiveProjectId || featuredWorkflow.projectId !== effectiveProjectId) return;
            setConfirmState({
              title: "\u786E\u8BA4\u91C7\u7528\u6B64\u5DE5\u4F5C\u6D41\u65B9\u6848",
              boundSessionId: sessionId,
              boundProjectId: effectiveProjectId,
              description: "\u5C06\u8BE5\u5019\u9009\u5DE5\u4F5C\u6D41\u8BBE\u4E3A\u5F53\u524D\u9879\u76EE\u6D3B\u8DC3\u7248\u672C\uFF08\u5DF2\u6709\u5B9E\u9A8C\u8FD0\u884C\u8BB0\u5F55\u4FDD\u7559\u4E0D\u52A8\uFF09\u3002",
              details: [
                `\u9879\u76EE\u6807\u8BC6\uFF1A${rawText(featuredWorkflow.projectId)}`,
                `\u5DE5\u4F5C\u6D41\uFF1A${text(featuredWorkflow.name, "\u5F85\u91C7\u7528\u65B9\u6848")}`,
                `\u7248\u672C\u54C8\u5E0C\uFF1A${rawText(featuredWorkflow.hash)}`
              ].join("\n"),
              confirmLabel: "\u786E\u8BA4\u91C7\u7528",
              payload: {
                action: "adoptWorkflow",
                workflowHash: featuredWorkflow.hash,
                projectId: featuredWorkflow.projectId,
                ...selectedBatchId ? { batchId: selectedBatchId } : {},
                sessionId
              },
              successMessage: "\u5DF2\u91C7\u7528\u4E3A\u5F53\u524D\u9879\u76EE\u6D3B\u8DC3\u5DE5\u4F5C\u6D41\u3002"
            });
          }
        }, "\u91C7\u7528\u5DE5\u4F5C\u6D41")
      )
    );
  };
  const renderArtifactsCard = () => h(
    "article",
    {
      className: "bioeyes-cockpit-card",
      "aria-label": "\u5173\u952E\u4EA7\u7269",
      "data-cockpit-card": "artifacts"
    },
    h(
      "div",
      { className: "bioeyes-cockpit-card-head" },
      h("h3", { className: "bioeyes-cockpit-card-title" }, "3. \u5173\u952E\u4EA7\u7269"),
      onOpenWorkbench && h("button", {
        type: "button",
        className: "bioeyes-link-btn",
        onClick: () => {
          researchStore.openBatchOutputs({ batchId: selectedBatchId, sessionId });
          onOpenWorkbench("files");
        }
      }, "\u5168\u90E8\u6587\u4EF6")
    ),
    !selectedBatchId ? h("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5B9E\u9A8C\u6279\u6B21\u4EA7\u751F\u56FE\u8868\u3001\u6307\u6807\u6216\u65E5\u5FD7\u540E\uFF0C\u5C06\u5728\u6B64\u63D0\u4F9B\u4E00\u952E\u9884\u89C8\u3002") : h(
      "div",
      { className: "bioeyes-stack" },
      filesListState.error && h("p", { role: "alert", style: { margin: 0 } }, filesListState.error),
      filesListState.loading && artifacts.length === 0 && h("p", { role: "status", className: "bioeyes-muted", style: { margin: 0 } }, "\u6B63\u5728\u8BFB\u53D6\u5173\u952E\u4EA7\u7269\u5217\u8868\u2026"),
      artifacts.length === 0 && !filesListState.loading ? h("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5F53\u524D\u5B9E\u9A8C\u6279\u6B21\u6682\u65E0\u53EF\u9884\u89C8\u7684\u8F93\u51FA\u6587\u4EF6\u3002") : h(
        "div",
        { className: "bioeyes-stack", style: { gap: "5px" } },
        ...artifacts.map((file, idx) => {
          const isSelected = previewPath === file.path;
          return h(
            "button",
            {
              key: file.path || idx,
              type: "button",
              className: isSelected ? "bioeyes-artifact-chip bioeyes-artifact-chip-active" : "bioeyes-artifact-chip",
              "aria-pressed": isSelected,
              onClick: () => setPreviewPath((prev) => prev === file.path ? "" : file.path)
            },
            h("span", { className: "bioeyes-mono bioeyes-truncate", title: file.path }, rawText(file.path)),
            h("span", { className: "bioeyes-muted", style: { flex: "none" } }, isSelected ? "\u6536\u8D77" : "\u9884\u89C8")
          );
        })
      ),
      previewPath && h(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "4px" } },
        activePreview?.loading && h("p", { role: "status", className: "bioeyes-muted", style: { margin: 0 } }, "\u6B63\u5728\u5B89\u5168\u9884\u89C8\u6587\u4EF6\u2026"),
        activePreview?.error && h("p", { role: "alert", style: { margin: 0 } }, activePreview.error),
        activePreview?.preview && h(RichFilePreview, {
          preview: activePreview.preview,
          fallbackTitle: previewPath,
          canSendToChat: Boolean(sessionId),
          requestBusy,
          onSendToChat: handleSendToChat,
          onOpenInWorkbench: onOpenWorkbench ? () => jumpToWorkbench("files", {
            batchId: selectedBatchId,
            sessionId,
            filesMode: "batch",
            preview: { source: "batch", path: previewPath, batchId: selectedBatchId }
          }) : void 0
        })
      )
    )
  );
  return h(
    "section",
    { className: "bioeyes-research bioeyes-cockpit", "aria-label": "\u5B9E\u9A8C\u9A7E\u9A76\u8231" },
    h(
      "header",
      { className: "bioeyes-cockpit-header" },
      h(
        "div",
        { className: "bioeyes-sidebar-title" },
        h("span", {}, "\u5B9E\u9A8C\u9A7E\u9A76\u8231"),
        overviewData && h(
          Badge,
          { tone: status.task?.needsResume ? "warn" : enabled ? "ok" : "neutral" },
          enabled ? status.task?.needsResume ? "\u79D1\u7814\u4EFB\u52A1\u5F85\u6062\u590D" : status.task ? "\u79D1\u7814\u4EFB\u52A1\u5DF2\u7ED1\u5B9A" : "\u79D1\u7814\u5DE5\u5177\u53EF\u7528" : "\u79D1\u7814\u5DE5\u5177\u672A\u5C31\u7EEA"
        )
      ),
      h(
        "div",
        { className: "bioeyes-sidebar-actions" },
        onOpenWorkbench && h("button", {
          type: "button",
          className: "bioeyes-link-btn",
          onClick: () => jumpToWorkbench("experiments")
        }, "\u6253\u5F00\u4E3B\u5DE5\u4F5C\u53F0 \u2192"),
        h("button", { type: "button", className: "bioeyes-btn-compact", onClick: refresh }, "\u5237\u65B0")
      )
    ),
    h(
      "div",
      { className: "bioeyes-cockpit-body" },
      toast && h(ToastBanner, { toast, onDismiss: () => setToast(null) }),
      overviewError && h("p", { role: "alert", style: { margin: 0 } }, overviewError),
      !overviewData && !overviewError && h("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u540C\u6B65\u5F53\u524D\u4F1A\u8BDD\u72B6\u6001\u2026"),
      overviewData && !enabled && renderUnavailableSession(),
      overviewData && enabled && h(
        import_react.default.Fragment,
        {},
        renderProgressCard(),
        renderReviewCard(),
        renderArtifactsCard()
      ),
      visibleRequest?.status === "sending" && h("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u53D1\u9001\u53C2\u8003\u8D44\u6599\u2026"),
      h(ResearchApprovalFeedback, { approvals: approvals.visible, onAcknowledge: approvals.acknowledge })
    ),
    h(ConfirmModal, {
      open: Boolean(confirmState),
      title: confirmState?.title,
      description: confirmState?.description,
      details: confirmState?.details,
      error: actionError,
      confirmLabel: confirmState?.confirmLabel,
      danger: confirmState?.danger,
      busy: actionBusy,
      onConfirm: runConfirmedLocalAction,
      onCancel: () => {
        setConfirmState(null);
        setActionError("");
      }
    })
  );
}
function applyResearchClient(ctx) {
  ctx.effect(() => retainResearchStyle(), "hpclaw: research styles");
  ctx.effect(() => ctx.sidebarRightTabs.register({
    id: "@bioeyes/dsh-hpclaw-research",
    kind: RESEARCH_TAB_ID,
    title: () => "\u79D1\u7814",
    guide: [{
      id: "open",
      order: 70,
      title: () => "\u79D1\u7814",
      description: () => "\u6253\u5F00\u96F6\u9875\u7B7E\u5B9E\u9A8C\u9A7E\u9A76\u8231\uFF1A\u5B9E\u65F6\u8FDB\u5EA6\u3001R0\u2013R3 \u5BA1\u67E5\u5BF9\u6BD4\u4E0E\u5173\u952E\u4EA7\u7269\u9884\u89C8"
    }]
  }), "hpclaw: research sidebar tab");
  ctx.effect(() => ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
    name: "sidebar.right.pane.tab",
    key: "@bioeyes/dsh-hpclaw-research",
    inject: (sessionId) => {
      if (typeof sessionId !== "string" || sessionId.length === 0) {
        throw new Error("\u79D1\u7814\u9875\u7B7E\u9700\u8981\u660E\u786E\u7684\u5B98\u65B9\u4F1A\u8BDD ID");
      }
      const props = { sessionId };
      if (typeof ctx.layout?.selectPanel === "function") {
        props.onOpenWorkbench = (targetTab) => {
          if (typeof targetTab === "string" && targetTab) {
            researchStore.openWorkbenchTab(targetTab);
          }
          ctx.layout.selectPanel("hpclaw");
        };
      }
      return props;
    }
  }, ResearchSidebar)), "hpclaw: research sidebar content");
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-experiments.mjs
var import_react3 = __toESM(require("react"), 1);

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-dag.mjs
var import_react2 = __toESM(require("react"), 1);
var h2 = import_react2.default.createElement;
var NODE_W = 204;
var NODE_H = 76;
var COL_GAP = 56;
var ROW_GAP = 18;
var PAD_X = 16;
var PAD_Y = 16;
var TONE_STYLES = {
  ok: {
    stroke: "var(--research-ok, #1f883d)",
    fill: "color-mix(in srgb, var(--research-ok, #1f883d) 12%, var(--research-surface, #ffffff))",
    text: "var(--research-ok, #1f883d)",
    edge: "var(--research-ok, #1f883d)"
  },
  info: {
    stroke: "var(--research-info, #0969da)",
    fill: "color-mix(in srgb, var(--research-info, #0969da) 12%, var(--research-surface, #ffffff))",
    text: "var(--research-info, #0969da)",
    edge: "var(--research-info, #0969da)"
  },
  warn: {
    stroke: "var(--research-warn, #b26b00)",
    fill: "color-mix(in srgb, var(--research-warn, #b26b00) 13%, var(--research-surface, #ffffff))",
    text: "var(--research-warn, #b26b00)",
    edge: "var(--research-warn, #b26b00)"
  },
  error: {
    stroke: "var(--research-error, #cf222e)",
    fill: "color-mix(in srgb, var(--research-error, #cf222e) 12%, var(--research-surface, #ffffff))",
    text: "var(--research-error, #cf222e)",
    edge: "var(--research-error, #cf222e)"
  },
  neutral: {
    stroke: "var(--research-border-strong, #8c959f)",
    fill: "var(--research-surface, #ffffff)",
    text: "var(--research-muted, #57606a)",
    edge: "var(--research-border-strong, #8c959f)"
  }
};
function stepDependencies(step) {
  const raw = step?.dependencies || step?.plan?.dependencies || [];
  if (!Array.isArray(raw)) return [];
  return raw.map((dep) => typeof dep === "string" ? dep : dep?.id || "").filter(Boolean);
}
function stepValidation(step) {
  return step?.result?.validation || step?.validation || null;
}
function qcSummary(step) {
  const val = stepValidation(step);
  if (val && typeof val === "object") {
    if (val.passed === true) return { label: "QC \u901A\u8FC7", tone: "ok" };
    if (val.passed === false) return { label: "QC \u5931\u8D25", tone: "error" };
  }
  if (step?.plan?.validation) {
    return { label: "QC \u5F85\u9A8C", tone: "neutral" };
  }
  return null;
}
function truncateLabel(value, maxLen = 22) {
  const s = String(value || "");
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}\u2026` : s;
}
function computeDagLayout(steps = []) {
  if (!Array.isArray(steps) || steps.length === 0) {
    return { nodes: [], edges: [], width: 0, height: 0, layerCount: 0 };
  }
  const normalized = steps.map((step, index) => ({
    id: String(step?.id || `step-${index + 1}`),
    index,
    step
  }));
  const idSet = new Set(normalized.map((item) => item.id));
  const orderMap = new Map(normalized.map((item, idx) => [item.id, idx]));
  const depsMap = /* @__PURE__ */ new Map();
  const dependentsMap = /* @__PURE__ */ new Map();
  const inDegree = /* @__PURE__ */ new Map();
  for (const item of normalized) {
    const validDeps = [...new Set(stepDependencies(item.step).filter((dep) => dep !== item.id && idSet.has(dep)))];
    depsMap.set(item.id, validDeps);
    inDegree.set(item.id, validDeps.length);
    if (!dependentsMap.has(item.id)) dependentsMap.set(item.id, []);
  }
  for (const [id, deps] of depsMap.entries()) {
    for (const dep of deps) {
      dependentsMap.get(dep).push(id);
    }
  }
  const layerMap = /* @__PURE__ */ new Map();
  const queue = normalized.filter((item) => inDegree.get(item.id) === 0).map((item) => item.id);
  for (const id of queue) layerMap.set(id, 0);
  let head = 0;
  const visited = /* @__PURE__ */ new Set();
  while (head < queue.length) {
    const current = queue[head++];
    visited.add(current);
    const curLayer = layerMap.get(current) || 0;
    for (const nextId of dependentsMap.get(current) || []) {
      layerMap.set(nextId, Math.max(layerMap.get(nextId) || 0, curLayer + 1));
      const rem = inDegree.get(nextId) - 1;
      inDegree.set(nextId, rem);
      if (rem === 0) queue.push(nextId);
    }
  }
  let maxLayer = 0;
  for (const val of layerMap.values()) {
    if (val > maxLayer) maxLayer = val;
  }
  for (const item of normalized) {
    if (!visited.has(item.id)) {
      layerMap.set(item.id, maxLayer + 1);
    }
  }
  const columns = /* @__PURE__ */ new Map();
  for (const item of normalized) {
    const col = layerMap.get(item.id) || 0;
    if (!columns.has(col)) columns.set(col, []);
    columns.get(col).push(item);
  }
  const sortedCols = [...columns.keys()].sort((a, b) => a - b);
  let maxRows = 1;
  for (const col of sortedCols) {
    const list = columns.get(col);
    list.sort((a, b) => (orderMap.get(a.id) ?? 0) - (orderMap.get(b.id) ?? 0));
    if (list.length > maxRows) maxRows = list.length;
  }
  const totalContentHeight = maxRows * NODE_H + Math.max(0, maxRows - 1) * ROW_GAP;
  const width = PAD_X * 2 + sortedCols.length * NODE_W + Math.max(0, sortedCols.length - 1) * COL_GAP;
  const height = PAD_Y * 2 + totalContentHeight;
  const nodeById = /* @__PURE__ */ new Map();
  const nodes = [];
  sortedCols.forEach((col, colIndex) => {
    const list = columns.get(col);
    const colHeight = list.length * NODE_H + Math.max(0, list.length - 1) * ROW_GAP;
    const offsetY = PAD_Y + Math.round((totalContentHeight - colHeight) / 2);
    const x = PAD_X + colIndex * (NODE_W + COL_GAP);
    list.forEach((item, rowIndex) => {
      const y = offsetY + rowIndex * (NODE_H + ROW_GAP);
      const tone = statusTone(item.step?.status);
      const node = {
        id: item.id,
        step: item.step,
        layer: col,
        row: rowIndex,
        x,
        y,
        width: NODE_W,
        height: NODE_H,
        tone,
        qc: qcSummary(item.step)
      };
      nodes.push(node);
      nodeById.set(item.id, node);
    });
  });
  const edges = [];
  for (const node of nodes) {
    for (const depId of depsMap.get(node.id) || []) {
      const source = nodeById.get(depId);
      if (!source) continue;
      const x1 = source.x + source.width;
      const y1 = source.y + source.height / 2;
      const x2 = node.x;
      const y2 = node.y + node.height / 2;
      const dx = Math.max(24, (x2 - x1) * 0.5);
      const path = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2 - 2} ${y2}`;
      const edgeTone = ["failed", "blocked", "cancelled"].includes(source.step?.status) ? "error" : source.step?.status === "completed" ? "ok" : "neutral";
      edges.push({
        id: `${depId}->${node.id}`,
        from: depId,
        to: node.id,
        path,
        tone: edgeTone
      });
    }
  }
  return { nodes, edges, width, height, layerCount: sortedCols.length };
}
function defaultSelectedStepId(steps) {
  if (!Array.isArray(steps) || steps.length === 0) return "";
  const urgent = steps.find((s) => ["failed", "blocked", "unknown", "needs-reconcile", "running"].includes(s?.status));
  return urgent?.id || steps[0]?.id || "";
}
function buildStepContextContent(batch, step, matchedEntries, jobLogText) {
  const lines = [
    `\u6B65\u9AA4 ID\uFF1A${step.id}`,
    `\u72B6\u6001\uFF1A${normalizedStatus(step.status)} (${step.status || "unknown"})`
  ];
  if (batch?.target?.host) lines.push(`\u76EE\u6807\u4E3B\u673A\uFF1A${batch.target.host}${batch.target.workdir ? ` (${batch.target.workdir})` : ""}`);
  if (step.jobId) lines.push(`\u4F5C\u4E1A ID\uFF1A${step.jobId}`);
  const schedState = step.result?.schedulerState || step.schedulerState;
  if (schedState) lines.push(`\u8C03\u5EA6\u5668\u72B6\u6001\uFF1A${schedState}`);
  if (step.plan?.resourceGroup) lines.push(`\u8D44\u6E90\u7EC4\uFF1A${step.plan.resourceGroup}`);
  if (step.error) lines.push(`\u9519\u8BEF\u4FE1\u606F\uFF1A${step.error}`);
  if (step.reason) lines.push(`\u539F\u56E0\uFF1A${step.reason}`);
  if (step.note) lines.push(`\u5907\u6CE8\uFF1A${step.note}`);
  const val = stepValidation(step);
  if (val) lines.push(`QC \u9A8C\u8BC1\uFF1A${JSON.stringify(val)}`);
  if (step.plan?.script) lines.push(`
--- \u51BB\u7ED3\u811A\u672C ---
${step.plan.script}`);
  const stdout = step.result?.stdout || step.result?.output;
  const stderr = step.result?.stderr;
  if (stderr) lines.push(`
--- \u9519\u8BEF\u8F93\u51FA ---
${stderr}`);
  if (stdout) lines.push(`
--- \u6807\u51C6\u8F93\u51FA ---
${stdout}`);
  if (matchedEntries.length) {
    lines.push("\n--- \u7EC8\u7AEF\u56DE\u6267\u8BB0\u5F55 ---");
    for (const entry of matchedEntries.slice(0, 3)) {
      if (entry.command) lines.push(`\u547D\u4EE4\uFF1A${entry.command}`);
      const eErr = entry.stderr || entry.result?.stderr || entry.result?.error || entry.error;
      const eOut = entry.stdout || entry.result?.stdout || entry.result?.output;
      if (eErr) lines.push(`stderr: ${eErr}`);
      if (eOut) lines.push(`stdout: ${eOut}`);
    }
  }
  if (jobLogText) lines.push(`
--- \u5B9E\u65F6\u4F5C\u4E1A\u65E5\u5FD7 ---
${jobLogText}`);
  return clipUtf8(lines.join("\n"), 1e4);
}
function BatchDagView({
  batch,
  steps = [],
  terminalEntries = [],
  terminalBatchId = "",
  terminalSessionId = "",
  canCancel = false,
  requestBusy = false,
  onCancelJob,
  onOpenOutputFile,
  onFetchJobLog,
  onSendToChat,
  canSendToChat = false,
  sshSessionId = ""
}) {
  const [selectedId, setSelectedId] = (0, import_react2.useState)(() => defaultSelectedStepId(steps));
  const [inspectorOpen, setInspectorOpen] = (0, import_react2.useState)(true);
  const [jobLogState, setJobLogState] = (0, import_react2.useState)({
    batchId: "",
    sshSessionId: "",
    stepId: "",
    jobId: "",
    mode: "tail",
    loading: false,
    error: "",
    data: null
  });
  const batchKey = batch?.batchId || batch?.id || "";
  const batchSessionId = batch?.sessionId || "";
  const effectiveLogSshId = batch?.target?.sessionId || sshSessionId || "";
  const logRequestSeqRef = (0, import_react2.useRef)(0);
  const mountedRef = (0, import_react2.useRef)(true);
  const latestOwnerRef = (0, import_react2.useRef)({ batchId: batchKey, sessionId: batchSessionId, sshSessionId: effectiveLogSshId });
  latestOwnerRef.current = { batchId: batchKey, sessionId: batchSessionId, sshSessionId: effectiveLogSshId };
  (0, import_react2.useEffect)(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      logRequestSeqRef.current += 1;
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    logRequestSeqRef.current += 1;
    setSelectedId(defaultSelectedStepId(steps));
    setJobLogState({
      batchId: "",
      sshSessionId: "",
      stepId: "",
      jobId: "",
      mode: "tail",
      loading: false,
      error: "",
      data: null
    });
  }, [batchKey, effectiveLogSshId]);
  const effectiveSelectedId = steps.some((s) => s?.id === selectedId) ? selectedId : defaultSelectedStepId(steps);
  const selectedStep = steps.find((s) => s?.id === effectiveSelectedId) || null;
  if (!Array.isArray(steps) || steps.length === 0) {
    return h2("p", { className: "bioeyes-muted" }, "\u8BE5\u6279\u6B21\u6CA1\u6709\u6B65\u9AA4\u8BB0\u5F55\u3002");
  }
  const layout = computeDagLayout(steps);
  const activeJobLog = selectedStep && jobLogState.batchId === batchKey && jobLogState.sshSessionId === effectiveLogSshId && jobLogState.stepId === selectedStep.id && jobLogState.jobId === String(selectedStep.jobId || "") ? jobLogState : null;
  async function loadJobLog(step, mode = "tail") {
    const reqJobId = String(step?.jobId || "");
    const reqSshId = effectiveLogSshId;
    const reqBatchId = batchKey;
    if (!onFetchJobLog || !reqJobId || !reqSshId) return;
    if (latestOwnerRef.current.batchId !== reqBatchId || latestOwnerRef.current.sshSessionId !== reqSshId) return;
    const reqSeq = ++logRequestSeqRef.current;
    setJobLogState({
      batchId: reqBatchId,
      sshSessionId: reqSshId,
      stepId: step.id,
      jobId: reqJobId,
      mode,
      loading: true,
      error: "",
      data: null
    });
    try {
      const data = await onFetchJobLog({ jobId: reqJobId, mode, sshSessionId: reqSshId, batchId: reqBatchId });
      if (logRequestSeqRef.current !== reqSeq || !mountedRef.current || latestOwnerRef.current.batchId !== reqBatchId || latestOwnerRef.current.sshSessionId !== reqSshId) {
        return;
      }
      if (data?.sshSessionId && data.sshSessionId !== reqSshId || data?.jobId && String(data.jobId) !== reqJobId) {
        return;
      }
      setJobLogState({
        batchId: reqBatchId,
        sshSessionId: reqSshId,
        stepId: step.id,
        jobId: reqJobId,
        mode,
        loading: false,
        error: "",
        data
      });
    } catch (error) {
      if (logRequestSeqRef.current !== reqSeq || !mountedRef.current || latestOwnerRef.current.batchId !== reqBatchId || latestOwnerRef.current.sshSessionId !== reqSshId) {
        return;
      }
      setJobLogState({
        batchId: reqBatchId,
        sshSessionId: reqSshId,
        stepId: step.id,
        jobId: reqJobId,
        mode,
        loading: false,
        error: error?.message || "\u8BFB\u53D6\u96C6\u7FA4\u4F5C\u4E1A\u65E5\u5FD7\u5931\u8D25",
        data: null
      });
    }
  }
  const terminalOwnerMatches = (!terminalBatchId || !batchKey || terminalBatchId === batchKey) && (!terminalSessionId || !batchSessionId || terminalSessionId === batchSessionId);
  const matchedTerminalEntries = selectedStep && terminalOwnerMatches ? Array.isArray(terminalEntries) ? terminalEntries.filter((entry) => entry && (!entry.batchId || !batchKey || entry.batchId === batchKey) && (!entry.sessionId || !batchSessionId || entry.sessionId === batchSessionId) && (entry.step === selectedStep.id || entry.stepId === selectedStep.id || entry.title === selectedStep.id)) : [] : [];
  const renderInspector = () => {
    if (!selectedStep || !inspectorOpen) return null;
    const plan = selectedStep.plan || {};
    const deps = stepDependencies(selectedStep);
    const params = plan.parameters && typeof plan.parameters === "object" ? Object.entries(plan.parameters) : [];
    const inputFiles = Array.isArray(plan.input?.files) ? plan.input.files : [];
    const outputScope = Array.isArray(plan.outputScope) ? plan.outputScope : [];
    const validation = stepValidation(selectedStep);
    const schedulerState = selectedStep.result?.schedulerState || selectedStep.schedulerState || "";
    const activeJob = Boolean(selectedStep.jobId && ["running", "unknown", "needs-reconcile", "queued", "submitting"].includes(selectedStep.status));
    const hasLogTarget = Boolean(selectedStep.jobId && onFetchJobLog && (sshSessionId || batch?.target?.sessionId));
    const stepStdout = selectedStep.result?.stdout || selectedStep.result?.output || "";
    const stepStderr = selectedStep.result?.stderr || "";
    const jobLogText = activeJobLog?.data?.output || activeJobLog?.data?.log || activeJobLog?.data?.text || "";
    const isUrgent = ["failed", "blocked", "unknown", "needs-reconcile"].includes(selectedStep.status);
    return h2(
      "div",
      {
        className: "bioeyes-dag-inspector bioeyes-card-subtle",
        "aria-label": `\u6B65\u9AA4\u8BCA\u65AD\u8BE6\u60C5\uFF1A${selectedStep.id}`,
        "data-dag-inspector-step": selectedStep.id
      },
      h2(
        "div",
        { className: "bioeyes-row-between" },
        h2(
          "div",
          { className: "bioeyes-row" },
          h2("strong", { className: "bioeyes-mono" }, rawText(selectedStep.title || selectedStep.label || selectedStep.id)),
          h2(Badge, { tone: statusTone(selectedStep.status) }, normalizedStatus(selectedStep.status)),
          plan.resourceGroup && h2(Badge, { tone: "neutral" }, `\u8D44\u6E90\u7EC4\uFF1A${rawText(plan.resourceGroup)}`),
          Number.isInteger(plan.concurrency) && h2(Badge, { tone: "neutral" }, `\u5E76\u53D1 ${plan.concurrency}`),
          schedulerState && h2(Badge, { tone: "info" }, `\u8C03\u5EA6\u6001\uFF1A${rawText(schedulerState)}`)
        ),
        h2(
          "div",
          { className: "bioeyes-row" },
          outputScope.length > 0 && onOpenOutputFile && h2("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            onClick: () => onOpenOutputFile(outputScope[0])
          }, "\u67E5\u770B\u8F93\u51FA\u6587\u4EF6"),
          hasLogTarget && h2("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: activeJobLog?.loading,
            onClick: () => loadJobLog(selectedStep, activeJobLog?.mode || "tail")
          }, activeJobLog?.loading ? "\u8BFB\u53D6\u65E5\u5FD7\u4E2D\u2026" : "\u67E5\u770B\u8C03\u5EA6\u65E5\u5FD7"),
          canSendToChat && onSendToChat && h2("button", {
            type: "button",
            className: isUrgent ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
            disabled: requestBusy,
            onClick: () => {
              if (latestOwnerRef.current.batchId !== batchKey) return;
              return onSendToChat({
                kind: "batch-step",
                title: `\u6B65\u9AA4\u8BCA\u65AD\uFF1A${selectedStep.id}\uFF08${normalizedStatus(selectedStep.status)}\uFF09`,
                summary: selectedStep.error || selectedStep.reason || `\u6279\u6B21\u6B65\u9AA4 ${selectedStep.id} \u72B6\u6001\u4E3A ${normalizedStatus(selectedStep.status)}`,
                content: buildStepContextContent(batch, selectedStep, matchedTerminalEntries, jobLogText),
                prompt: isUrgent ? `\u8BF7\u7ED3\u5408\u4EE5\u4E0B\u6279\u6B21\u6B65\u9AA4 ${selectedStep.id} \u7684\u5931\u8D25/\u5F02\u5E38\u4FE1\u606F\u3001\u51BB\u7ED3\u811A\u672C\u4E0E\u8F93\u51FA\uFF0C\u5B9A\u4F4D\u6839\u56E0\u5E76\u7ED9\u51FA\u4FEE\u590D\u5EFA\u8BAE\u3002` : `\u8BF7\u5206\u6790\u6279\u6B21\u6B65\u9AA4 ${selectedStep.id} \u7684\u811A\u672C\u3001\u53C2\u6570\u3001\u8F93\u5165\u54C8\u5E0C\u4E0E\u9A8C\u8BC1\u7ED3\u679C\u3002`
              });
            }
          }, isUrgent ? "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u6392\u67E5" : "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u5206\u6790"),
          canCancel && activeJob && onCancelJob && h2("button", {
            type: "button",
            className: "bioeyes-btn-danger bioeyes-btn-compact",
            disabled: requestBusy,
            onClick: () => onCancelJob(selectedStep.jobId)
          }, `\u53D6\u6D88\u4F5C\u4E1A ${selectedStep.jobId}`),
          h2("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            onClick: () => setInspectorOpen(false)
          }, "\u6536\u8D77\u8BE6\u60C5")
        )
      ),
      h2(
        "div",
        { className: "bioeyes-grid-2", style: { marginTop: "8px" } },
        h2(
          "div",
          { className: "bioeyes-stack" },
          deps.length > 0 && h2(Line, { label: "\u524D\u7F6E\u4F9D\u8D56", value: deps.join("\u3001") }),
          selectedStep.jobId && h2(Line, { label: "\u4F5C\u4E1A\u7F16\u53F7", value: rawText(selectedStep.jobId) }),
          selectedStep.updatedAt && h2(Line, { label: "\u66F4\u65B0\u65F6\u95F4", value: formatDateTime(selectedStep.updatedAt) }),
          plan.scriptHash && h2("div", { className: "bioeyes-muted bioeyes-mono", title: plan.scriptHash }, `\u811A\u672C\u54C8\u5E0C\uFF1A${shortHash(plan.scriptHash, 16)}`),
          selectedStep.error && h2("p", { role: "alert", style: { margin: "4px 0" } }, rawText(selectedStep.error)),
          selectedStep.reason && h2("p", { className: "bioeyes-muted" }, `\u963B\u585E/\u6682\u505C\u539F\u56E0\uFF1A${rawText(selectedStep.reason)}`),
          selectedStep.note && h2("p", { className: "bioeyes-muted" }, `\u8BF4\u660E\uFF1A${rawText(selectedStep.note)}`)
        ),
        h2(
          "div",
          { className: "bioeyes-stack" },
          h2("strong", {}, "QC \u4E0E\u7ED3\u679C\u9A8C\u8BC1"),
          validation ? h2(
            "div",
            { className: "bioeyes-card-subtle" },
            h2(
              "div",
              { className: "bioeyes-row" },
              h2(
                Badge,
                { tone: validation.passed === true ? "ok" : validation.passed === false ? "error" : "neutral" },
                validation.passed === true ? "\u9A8C\u8BC1\u901A\u8FC7" : validation.passed === false ? "\u9A8C\u8BC1\u672A\u901A\u8FC7" : "\u72B6\u6001\u672A\u77E5"
              ),
              validation.path && h2("span", { className: "bioeyes-mono bioeyes-muted" }, rawText(validation.path))
            ),
            validation.field && h2(Line, { label: "\u6821\u9A8C\u5B57\u6BB5", value: rawText(validation.field) }),
            validation.observed !== void 0 && h2(Line, { label: "\u5B9E\u6D4B\u503C", value: rawText(typeof validation.observed === "object" ? JSON.stringify(validation.observed) : String(validation.observed)) }),
            validation.sourceHash && h2("div", { className: "bioeyes-muted bioeyes-mono", title: validation.sourceHash }, `\u9A8C\u8BC1\u6587\u4EF6\u54C8\u5E0C\uFF1A${shortHash(validation.sourceHash, 16)}`),
            validation.reason && h2("p", { role: validation.passed === false ? "alert" : void 0, style: { margin: "4px 0 0" } }, rawText(validation.reason))
          ) : plan.validation ? h2("p", { className: "bioeyes-muted" }, `\u5DF2\u914D\u7F6E\u89C4\u5219\uFF1A${rawText(plan.validation.path)} -> \u5B57\u6BB5 ${rawText(plan.validation.passedField)}\uFF08\u7B49\u5F85\u6B65\u9AA4\u5B8C\u6210\u540E\u6821\u9A8C\uFF09`) : h2("p", { className: "bioeyes-muted" }, "\u6B64\u6B65\u9AA4\u672A\u58F0\u660E\u81EA\u52A8 QC \u6821\u9A8C\u89C4\u5219\u3002")
        )
      ),
      outputScope.length > 0 && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2("strong", {}, `\u53D7\u5BA1\u6279\u8F93\u51FA\u8303\u56F4\uFF08${outputScope.length}\uFF09`),
        h2(
          "div",
          { className: "bioeyes-row" },
          ...outputScope.map((relPath, idx) => h2("button", {
            key: relPath || idx,
            type: "button",
            className: "bioeyes-btn-compact bioeyes-mono",
            onClick: () => onOpenOutputFile?.(relPath),
            title: "\u70B9\u51FB\u9884\u89C8\u8F93\u51FA\u6587\u4EF6"
          }, `\u9884\u89C8 ${rawText(relPath)}`))
        )
      ),
      params.length > 0 && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2("strong", {}, `\u51BB\u7ED3\u73AF\u5883\u53D8\u91CF\uFF08${params.length}\uFF09`),
        h2(
          "div",
          { className: "bioeyes-table-wrap" },
          h2(
            "table",
            { className: "bioeyes-table" },
            h2("thead", {}, h2("tr", {}, h2("th", {}, "\u53D8\u91CF\u540D"), h2("th", {}, "\u53C2\u6570\u503C"))),
            h2("tbody", {}, ...params.map(([k, v]) => h2(
              "tr",
              { key: k },
              h2("td", { className: "bioeyes-mono" }, k),
              h2("td", { className: "bioeyes-mono" }, rawText(String(v)))
            )))
          )
        )
      ),
      inputFiles.length > 0 && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2("strong", {}, `\u51BB\u7ED3\u8F93\u5165\u6587\u4EF6\u6821\u9A8C\uFF08${inputFiles.length}\uFF09`),
        h2(
          "div",
          { className: "bioeyes-table-wrap" },
          h2(
            "table",
            { className: "bioeyes-table" },
            h2("thead", {}, h2("tr", {}, h2("th", {}, "\u76F8\u5BF9\u8DEF\u5F84"), h2("th", {}, "SHA-256"))),
            h2("tbody", {}, ...inputFiles.map((file, idx) => h2(
              "tr",
              { key: file.path || idx },
              h2("td", { className: "bioeyes-mono" }, rawText(file.path)),
              h2("td", { className: "bioeyes-mono", title: file.sha256 }, rawText(file.sha256))
            )))
          )
        )
      ),
      plan.script && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2("strong", {}, "\u51BB\u7ED3\u6267\u884C\u811A\u672C"),
        h2("pre", { className: "bioeyes-pre" }, rawText(plan.script))
      ),
      (stepStdout || stepStderr) && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        stepStdout && h2(
          import_react2.default.Fragment,
          {},
          h2("strong", {}, "\u6B65\u9AA4\u6807\u51C6\u8F93\u51FA"),
          h2("pre", { className: "bioeyes-pre" }, rawText(stepStdout))
        ),
        stepStderr && h2(
          import_react2.default.Fragment,
          {},
          h2("strong", {}, "\u6B65\u9AA4\u9519\u8BEF\u8F93\u51FA"),
          h2("pre", { className: "bioeyes-pre" }, rawText(stepStderr))
        )
      ),
      matchedTerminalEntries.length > 0 && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2("strong", {}, `\u5339\u914D\u7EC8\u7AEF\u4E0E\u4F5C\u4E1A\u65E5\u5FD7\uFF08${matchedTerminalEntries.length}\uFF09`),
        ...matchedTerminalEntries.map((entry, idx) => h2(
          "div",
          { key: idx, className: "bioeyes-card-subtle" },
          entry.command && h2("pre", { className: "bioeyes-pre" }, rawText(entry.command)),
          (entry.stdout || entry.result?.stdout || entry.result?.output) && h2("pre", { className: "bioeyes-pre" }, rawText(entry.stdout || entry.result?.stdout || entry.result?.output)),
          (entry.stderr || entry.result?.stderr || entry.result?.error || entry.error) && h2("pre", { className: "bioeyes-pre" }, rawText(entry.stderr || entry.result?.stderr || entry.result?.error || entry.error))
        ))
      ),
      activeJobLog && h2(
        "div",
        { className: "bioeyes-stack", style: { marginTop: "8px" } },
        h2(
          "div",
          { className: "bioeyes-row-between" },
          h2(
            "div",
            { className: "bioeyes-row" },
            h2("strong", {}, `\u5B9E\u65F6\u96C6\u7FA4\u4F5C\u4E1A\u65E5\u5FD7\uFF08\u4F5C\u4E1A ${rawText(selectedStep.jobId)}\uFF09`),
            activeJobLog.data?.scheduler && h2(Badge, { tone: "info" }, String(activeJobLog.data.scheduler).toUpperCase()),
            activeJobLog.data?.truncated && h2(Badge, { tone: "warn" }, "\u5DF2\u622A\u65AD")
          ),
          h2(
            "div",
            { className: "bioeyes-row" },
            h2("button", {
              type: "button",
              className: activeJobLog.mode === "tail" ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
              disabled: activeJobLog.loading,
              onClick: () => void loadJobLog(selectedStep, "tail")
            }, "\u5C3E\u90E8\u8F93\u51FA"),
            h2("button", {
              type: "button",
              className: activeJobLog.mode === "detail" ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
              disabled: activeJobLog.loading,
              onClick: () => void loadJobLog(selectedStep, "detail")
            }, "\u8C03\u5EA6\u5668\u8BE6\u60C5")
          )
        ),
        activeJobLog.data?.command && h2("div", { className: "bioeyes-muted bioeyes-mono" }, `\u67E5\u8BE2\u547D\u4EE4\uFF1A${rawText(activeJobLog.data.command)}`),
        (activeJobLog.error || activeJobLog.data?.error) && h2("p", { role: "alert" }, rawText(activeJobLog.error || activeJobLog.data?.error)),
        activeJobLog.loading && h2("p", { role: "status" }, "\u6B63\u5728\u67E5\u8BE2\u96C6\u7FA4\u4F5C\u4E1A\u65E5\u5FD7\u2026"),
        jobLogText && h2("pre", { className: "bioeyes-pre" }, rawText(jobLogText))
      )
    );
  };
  return h2(
    "div",
    { className: "bioeyes-stack" },
    h2(
      "div",
      { className: "bioeyes-row-between" },
      h2(
        "div",
        { className: "bioeyes-row" },
        h2("span", { className: "bioeyes-muted" }, `\u5171 ${steps.length} \u4E2A\u6B65\u9AA4 \xB7 ${layout.layerCount} \u4E2A\u4F9D\u8D56\u5C42\u7EA7\uFF08\u70B9\u51FB\u8282\u70B9\u67E5\u770B\u811A\u672C\u4E0E\u8BCA\u65AD\uFF09`)
      ),
      h2(
        "div",
        { className: "bioeyes-row" },
        h2(Badge, { tone: "ok" }, "\u5DF2\u5B8C\u6210"),
        h2(Badge, { tone: "info" }, "\u8FD0\u884C/\u6392\u961F"),
        h2(Badge, { tone: "warn" }, "\u963B\u585E/\u5F85\u540C\u6B65"),
        h2(Badge, { tone: "error" }, "\u5931\u8D25/\u53D6\u6D88"),
        !inspectorOpen && selectedStep && h2("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => setInspectorOpen(true)
        }, "\u5C55\u5F00\u6B65\u9AA4\u8BE6\u60C5")
      )
    ),
    h2(
      "div",
      { className: "bioeyes-dag-scroll" },
      h2(
        "svg",
        {
          className: "bioeyes-dag-svg",
          role: "img",
          "aria-label": `\u6279\u6B21\u6B65\u9AA4\u4F9D\u8D56\u56FE\uFF0C\u5171 ${steps.length} \u4E2A\u6B65\u9AA4`,
          width: layout.width,
          height: layout.height,
          viewBox: `0 0 ${layout.width} ${layout.height}`
        },
        h2(
          "defs",
          {},
          ...["ok", "error", "neutral"].map((tone) => h2(
            "marker",
            {
              key: tone,
              id: `bioeyes-dag-arrow-${tone}`,
              viewBox: "0 0 10 10",
              refX: 8,
              refY: 5,
              markerWidth: 6,
              markerHeight: 6,
              orient: "auto-start-reverse"
            },
            h2("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: TONE_STYLES[tone].edge })
          ))
        ),
        h2(
          "g",
          { className: "bioeyes-dag-edges" },
          ...layout.edges.map((edge) => h2("path", {
            key: edge.id,
            d: edge.path,
            fill: "none",
            stroke: TONE_STYLES[edge.tone].edge,
            strokeWidth: 1.75,
            markerEnd: `url(#bioeyes-dag-arrow-${edge.tone})`
          }))
        ),
        h2(
          "g",
          { className: "bioeyes-dag-nodes" },
          ...layout.nodes.map((node) => {
            const isSelected = node.id === effectiveSelectedId;
            const palette = TONE_STYLES[node.tone] || TONE_STYLES.neutral;
            const title = node.step?.title || node.step?.label || node.step?.plan?.title || node.id;
            const statusLabel = normalizedStatus(node.step?.status);
            const groupLabel = node.step?.plan?.resourceGroup || "";
            const metaParts = [statusLabel];
            if (groupLabel) metaParts.push(groupLabel);
            if (node.qc) metaParts.push(node.qc.label);
            const subLine = node.step?.jobId ? `\u4F5C\u4E1A #${node.step.jobId}` : node.step?.plan?.outputScope?.length ? `${node.step.plan.outputScope.length} \u9879\u8F93\u51FA` : `\u5C42\u7EA7 L${node.layer + 1}`;
            const selectNode = () => {
              setSelectedId(node.id);
              setInspectorOpen(true);
            };
            return h2(
              "g",
              {
                key: node.id,
                className: isSelected ? "bioeyes-dag-node bioeyes-dag-node-selected" : "bioeyes-dag-node",
                role: "button",
                tabIndex: 0,
                "aria-label": `\u6B65\u9AA4 ${title}\uFF0C\u72B6\u6001 ${statusLabel}`,
                "aria-pressed": isSelected,
                "data-dag-node": node.id,
                "data-step-status": node.step?.status || "unknown",
                transform: `translate(${node.x}, ${node.y})`,
                onClick: selectNode,
                onKeyDown: (event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    selectNode();
                  }
                }
              },
              h2("rect", {
                x: 0,
                y: 0,
                width: node.width,
                height: node.height,
                rx: 8,
                ry: 8,
                fill: palette.fill,
                stroke: isSelected ? "var(--research-accent, #0969da)" : palette.stroke,
                strokeWidth: isSelected ? 2.5 : 1.4
              }),
              h2("text", {
                x: 11,
                y: 22,
                fontSize: 12.5,
                fontWeight: 600,
                fill: "var(--research-text, #1f2328)"
              }, truncateLabel(text(title, node.id), 22)),
              h2("text", {
                x: 11,
                y: 42,
                fontSize: 11,
                fill: palette.text
              }, truncateLabel(metaParts.join(" \xB7 "), 28)),
              h2("text", {
                x: 11,
                y: 60,
                fontSize: 10.5,
                fill: "var(--research-muted, #57606a)"
              }, truncateLabel(subLine, 28))
            );
          })
        )
      )
    ),
    renderInspector()
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-experiments.mjs
var h3 = import_react3.default.createElement;
function workflowsForBatch(workflows, batch) {
  if (!Array.isArray(workflows) || !batch?.projectId) return [];
  return workflows.filter((wf) => wf && typeof wf.projectId === "string" && wf.projectId === batch.projectId);
}
function comparisonsForBatch(comparisons, batch) {
  if (!Array.isArray(comparisons) || !batch?.sessionId || !batch?.taskId) return [];
  return comparisons.filter((cmp) => cmp && typeof cmp.sessionId === "string" && cmp.sessionId === batch.sessionId && typeof cmp.taskId === "string" && cmp.taskId === batch.taskId);
}
function reviewForBatch(reviews, batch, activeSessionId, activeSessionStatus) {
  if (!batch?.sessionId || !batch?.taskId) return null;
  if (Array.isArray(reviews)) {
    const matched = reviews.find((item) => item && typeof item.sessionId === "string" && item.sessionId === batch.sessionId && typeof item.taskId === "string" && item.taskId === batch.taskId);
    if (matched) return matched;
  }
  const activeReview = activeSessionStatus?.review || null;
  if (!activeReview || !activeSessionId || batch.sessionId !== activeSessionId) return null;
  if (activeReview.sessionId && activeReview.sessionId !== batch.sessionId) return null;
  const activeReviewTaskId = activeReview.taskId || activeSessionStatus?.task?.taskId || "";
  if (!activeReviewTaskId || activeReviewTaskId !== batch.taskId) return null;
  return activeReview;
}
function isPendingDecisionBatch(batch, workflows, comparisons, reviews, activeSessionId, activeSessionStatus) {
  if (!batch) return false;
  if (["prepared", "partial", "paused", "needs-reconcile", "unknown"].includes(batch.status)) {
    return true;
  }
  const hasCandidateWf = workflowsForBatch(workflows, batch).some((wf) => !wf.adopted && wf.status !== "active" && wf.status !== "revoked");
  if (hasCandidateWf) return true;
  const hasPendingComparison = comparisonsForBatch(comparisons, batch).some((cmp) => cmp.requiresUserAdoption && !cmp.adopted);
  if (hasPendingComparison) return true;
  const batchReview = reviewForBatch(reviews, batch, activeSessionId, activeSessionStatus);
  if (batchReview && (batchReview.verdict === "ready" || batchReview.verdict === "needs_revision")) {
    return true;
  }
  return false;
}
function selectPrimaryWorkflow(workflows, batch) {
  const scoped = workflowsForBatch(workflows, batch);
  if (scoped.length === 0) return null;
  return scoped.find((wf) => wf && !wf.adopted && wf.status !== "active" && wf.status !== "revoked") || scoped.find((wf) => wf && (wf.adopted || wf.status === "active")) || scoped[0] || null;
}
function buildExperimentContextContent(batch, workflows, comparisons, review) {
  const lines = [];
  if (batch) {
    lines.push(`\u5B9E\u9A8C\u72B6\u6001\uFF1A${normalizedStatus(batch.status)}`);
    if (batch.target?.host) {
      lines.push(`\u76EE\u6807\u96C6\u7FA4\uFF1A${batch.target.host}${batch.target.scheduler ? ` (${String(batch.target.scheduler).toUpperCase()})` : ""}`);
    }
    if (batch.target?.workdir) lines.push(`\u8FDC\u7A0B\u5DE5\u4F5C\u76EE\u5F55\uFF1A${batch.target.workdir}`);
    if (batch.planHash) lines.push(`\u8BA1\u5212\u54C8\u5E0C\uFF1A${shortHash(batch.planHash, 16)}`);
    const steps = Array.isArray(batch.steps) ? batch.steps : [];
    if (steps.length > 0) {
      lines.push("\n--- \u6267\u884C\u6B65\u9AA4 ---");
      for (const step of steps) {
        const val = step.result?.validation || step.validation;
        const qc = val?.passed === true ? " \xB7 QC\u901A\u8FC7" : val?.passed === false ? " \xB7 QC\u672A\u901A\u8FC7" : "";
        lines.push(`- ${step.id}: ${normalizedStatus(step.status)}${step.jobId ? ` (\u4F5C\u4E1A #${step.jobId})` : ""}${qc}${step.error ? ` \u2014 ${step.error}` : ""}`);
      }
    }
  }
  if (Array.isArray(comparisons) && comparisons.length > 0) {
    lines.push("\n--- \u5B9A\u91CF\u5BF9\u6BD4 ---");
    for (const cmp of comparisons.slice(0, 3)) {
      lines.push(`\u8BC4\u4F30 ${cmp.evaluationId || "\u5BF9\u6BD4"}\uFF1A${comparisonVerdict(cmp.passed).label}`);
      for (const m of (cmp.measurements || []).slice(0, 6)) {
        lines.push(`  \u2022 ${m.metric}: \u57FA\u7EBF ${m.baseline} \u2192 \u5019\u9009 ${m.candidate} (${m.improvement >= 0 ? "+" : ""}${m.improvement})`);
      }
    }
  }
  if (review) {
    lines.push(`
--- \u72EC\u7ACB\u5BA1\u67E5\uFF08${reviewStatus(review)}\uFF09---`);
    const reviewSummary = review.result?.summary || review.summary;
    const reviewFindings = Array.isArray(review.result?.findings) ? review.result.findings : Array.isArray(review.findings) ? review.findings : [];
    if (reviewSummary) lines.push(reviewSummary);
    for (const f of reviewFindings.slice(0, 5)) {
      lines.push(`- [${f.severity || "info"}/${f.disposition || "open"}] ${f.id || ""}: ${f.recommendation || f.evidence || ""}`);
    }
  }
  if (Array.isArray(workflows) && workflows.length > 0) {
    lines.push("\n--- \u9879\u76EE\u5DE5\u4F5C\u6D41\u7248\u672C ---");
    for (const wf of workflows.slice(0, 4)) {
      lines.push(`- ${wf.name || "\u5DE5\u4F5C\u6D41"} (${shortHash(wf.hash, 12)}): ${WORKFLOW_LABELS[wf.status] || wf.status}`);
    }
  }
  return clipUtf8(lines.join("\n"), 1e4);
}
function ExperimentsPage({
  sessionId,
  overview,
  overviewPending = false,
  activeSessionStatus,
  activeResearchEnabled,
  activeSessionCwd,
  selectedBatchId,
  selectedBatchSessionId,
  effectiveSshSessionId,
  batchesRev,
  manualRefresh,
  actionBusy,
  requestBusy,
  isApprovalPending = () => false,
  onRequestConfirm,
  onSubmitAgentRequest,
  onSendToChat,
  onFetchJobLog,
  onOpenBatchOutputFile,
  onReturnToConversation
}) {
  const [filter, setFilter] = (0, import_react3.useState)("all");
  const [batchesData, setBatchesData] = (0, import_react3.useState)(null);
  const [workflowsData, setWorkflowsData] = (0, import_react3.useState)(null);
  const [loading, setLoading] = (0, import_react3.useState)(false);
  const [error, setError] = (0, import_react3.useState)("");
  const [batchTerminalState, setBatchTerminalState] = (0, import_react3.useState)({
    batchId: "",
    sessionId: "",
    entries: [],
    loading: false,
    error: ""
  });
  const overviewCollectionsReady = Boolean(overview) && Array.isArray(overview.batches) && Array.isArray(overview.workflows) && Array.isArray(overview.comparisons) && Array.isArray(overview.reviews);
  (0, import_react3.useEffect)(() => {
    if (overviewPending || overviewCollectionsReady) {
      setBatchesData(null);
      setWorkflowsData(null);
      setLoading(false);
      setError("");
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const requests = [];
    if (!Array.isArray(overview?.batches)) requests.push(getJson("global/batches", {}, controller.signal).then((data) => ({ batches: data })));
    if (!Array.isArray(overview?.workflows) || !Array.isArray(overview?.comparisons) || !Array.isArray(overview?.reviews)) {
      requests.push(getJson("global/workflows", {}, controller.signal).then((data) => ({ workflows: data })));
    }
    Promise.all(requests).then((results) => {
      if (!active) return;
      setBatchesData(results.find((result) => result.batches)?.batches || null);
      setWorkflowsData(results.find((result) => result.workflows)?.workflows || null);
      setLoading(false);
    }).catch((err) => {
      if (active && !controller.signal.aborted) {
        setError(errText(err));
        setLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [batchesRev, manualRefresh, overviewPending, overviewCollectionsReady]);
  const allBatches = batchesData ? batchRows(batchesData) : batchRows(overview);
  const workflows = Array.isArray(workflowsData?.workflows) ? workflowsData.workflows : Array.isArray(overview?.workflows) ? overview.workflows : [];
  const comparisons = Array.isArray(workflowsData?.comparisons) ? workflowsData.comparisons : Array.isArray(overview?.comparisons) ? overview.comparisons : [];
  const persistedReviews = Array.isArray(workflowsData?.reviews) ? workflowsData.reviews : Array.isArray(overview?.reviews) ? overview.reviews : [];
  const reviewBatches = allBatches.filter((batch) => isPendingDecisionBatch(
    batch,
    workflows,
    comparisons,
    persistedReviews,
    sessionId,
    activeSessionStatus
  ));
  const visibleBatches = filter === "review" ? reviewBatches : allBatches;
  const filteredBatches = sessionId ? [
    ...visibleBatches.filter((batch) => batch.sessionId === sessionId),
    ...visibleBatches.filter((batch) => batch.sessionId !== sessionId)
  ] : visibleBatches;
  const requestedBatch = allBatches.find((batch) => (batch.batchId || batch.id) === selectedBatchId && (!selectedBatchSessionId || batch.sessionId === selectedBatchSessionId));
  const selectedBatch = requestedBatch || (!sessionId ? filteredBatches[0] || allBatches[0] : null);
  const currentTask = activeResearchEnabled ? activeSessionStatus?.task : null;
  const projectNotice = researchProjectDirectoryNotice(activeSessionStatus);
  const currentTaskLabel = currentTask?.needsResume ? "\u5F85\u6062\u590D" : EXECUTION_LABELS[currentTask?.executionStatus] || (currentTask ? "\u72B6\u6001\u672A\u77E5" : "\u7B49\u5F85\u7ED1\u5B9A\u4EFB\u52A1");
  const currentTaskTone = currentTask?.needsResume ? "warn" : statusTone(currentTask?.executionStatus);
  const resolvedBatchId = selectedBatch?.batchId || selectedBatch?.id || "";
  const resolvedBatchSessionId = selectedBatch?.sessionId || "";
  const resolvedBatchIndex = selectedBatch ? Math.max(0, allBatches.findIndex((b) => (b.batchId || b.id) === resolvedBatchId)) : 0;
  const latestTerminalOwnerRef = (0, import_react3.useRef)({ batchId: resolvedBatchId, sessionId: resolvedBatchSessionId });
  latestTerminalOwnerRef.current = { batchId: resolvedBatchId, sessionId: resolvedBatchSessionId };
  (0, import_react3.useEffect)(() => {
    setBatchTerminalState({
      batchId: resolvedBatchId,
      sessionId: resolvedBatchSessionId,
      entries: [],
      loading: Boolean(resolvedBatchId),
      error: ""
    });
    if (!resolvedBatchId) {
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    const reqBatchId = resolvedBatchId;
    const reqSessionId = resolvedBatchSessionId;
    getJson("global/terminal", { batchId: reqBatchId }, controller.signal).then((data) => {
      if (!active || latestTerminalOwnerRef.current.batchId !== reqBatchId) return;
      if (data?.batchId && data.batchId !== reqBatchId) return;
      setBatchTerminalState({
        batchId: reqBatchId,
        sessionId: reqSessionId,
        entries: Array.isArray(data?.entries) ? data.entries : [],
        loading: false,
        error: ""
      });
    }).catch((err) => {
      if (active && !controller.signal.aborted && latestTerminalOwnerRef.current.batchId === reqBatchId) {
        setBatchTerminalState({
          batchId: reqBatchId,
          sessionId: reqSessionId,
          entries: [],
          loading: false,
          error: errText(err)
        });
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [resolvedBatchId, resolvedBatchSessionId, batchesRev, manualRefresh]);
  const batchBelongsToCurrentResearch = Boolean(
    activeResearchEnabled && selectedBatch && selectedBatch.sessionId === sessionId
  );
  const batchSteps = Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : [];
  const canResumeBatch = Boolean(
    batchBelongsToCurrentResearch && selectedBatch?.batchId && selectedBatch.status !== "prepared" && batchSteps.some((s) => ["needs-reconcile", "paused", "prepared", "queued", "unknown"].includes(s.status))
  );
  const activeFallbackContext = !selectedBatch && currentTask ? {
    sessionId,
    projectId: currentTask.projectId || "",
    taskId: currentTask.taskId || ""
  } : null;
  const evidenceOwner = selectedBatch || activeFallbackContext;
  const visibleWorkflows = workflowsForBatch(workflows, evidenceOwner);
  const primaryWorkflow = selectPrimaryWorkflow(visibleWorkflows, selectedBatch);
  const primaryWfActive = Boolean(primaryWorkflow && (primaryWorkflow.adopted === true || primaryWorkflow.status === "active"));
  const visibleComparisons = comparisonsForBatch(comparisons, evidenceOwner);
  const allComparisonsPassed = visibleComparisons.every((cmp) => cmp.passed === true);
  const hasUnverifiedComparisons = visibleComparisons.some((cmp) => cmp.passed == null);
  const selectedBatchReview = reviewForBatch(persistedReviews, evidenceOwner, sessionId, activeSessionStatus);
  const verifiedTerminalEntries = resolvedBatchId && batchTerminalState.batchId === resolvedBatchId && (!resolvedBatchSessionId || !batchTerminalState.sessionId || batchTerminalState.sessionId === resolvedBatchSessionId) ? batchTerminalState.entries.filter((entry) => entry && (!entry.batchId || entry.batchId === resolvedBatchId) && (!resolvedBatchSessionId || !entry.sessionId || entry.sessionId === resolvedBatchSessionId)) : [];
  function requestAdoptWorkflow(wf) {
    const ownerProjectId = evidenceOwner?.projectId || "";
    if (!ownerProjectId || !wf?.projectId || wf.projectId !== ownerProjectId) return;
    const isRevoked = wf.status === "revoked";
    onRequestConfirm({
      kind: "local-action",
      title: isRevoked ? "\u786E\u8BA4\u91CD\u65B0\u91C7\u7528\u5DE5\u4F5C\u6D41\u65B9\u6848" : "\u786E\u8BA4\u91C7\u7528\u6B64\u5DE5\u4F5C\u6D41\u65B9\u6848",
      description: "\u91C7\u7528\u540E\u5C06\u628A\u8BE5\u5019\u9009\u5DE5\u4F5C\u6D41\u53D1\u5E03\u5230\u5BF9\u5E94\u9879\u76EE\u6D3B\u8DC3\u76EE\u5F55\uFF0C\u5E76\u5199\u5165\u672C\u5730\u5BA1\u8BA1\u56DE\u6267\uFF08\u5386\u53F2\u8FD0\u884C\u5FEB\u7167\u4FDD\u7559\u4E0D\u52A8\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u63D0\u4EA4\u4F5C\u4E1A\uFF09\u3002",
      details: [
        `\u9879\u76EE\u6807\u8BC6\uFF1A${rawText(wf.projectId)}`,
        `\u5DE5\u4F5C\u6D41\u540D\u79F0\uFF1A${text(wf.name, "\u9879\u76EE\u5DE5\u4F5C\u6D41")}`,
        `\u7248\u672C\u54C8\u5E0C\uFF1A${rawText(wf.hash)}`
      ].join("\n"),
      confirmLabel: "\u786E\u8BA4\u91C7\u7528\u5DE5\u4F5C\u6D41",
      payload: {
        action: "adoptWorkflow",
        projectId: wf.projectId,
        workflowHash: wf.hash,
        ...selectedBatch?.batchId ? { batchId: selectedBatch.batchId } : {},
        ...activeResearchEnabled && evidenceOwner?.sessionId === sessionId && (!wf.sessionId || wf.sessionId === sessionId) ? { sessionId } : {}
      },
      successMessage: `\u5DF2\u91C7\u7528\u5DE5\u4F5C\u6D41\u300C${text(wf.name, "\u9879\u76EE\u5DE5\u4F5C\u6D41")}\u300D\u3002`
    });
  }
  function requestRevokeWorkflow(wf) {
    const ownerProjectId = evidenceOwner?.projectId || "";
    if (!ownerProjectId || !wf?.projectId || wf.projectId !== ownerProjectId) return;
    onRequestConfirm({
      kind: "local-action",
      title: "\u786E\u8BA4\u64A4\u56DE\u5DF2\u91C7\u7528\u5DE5\u4F5C\u6D41",
      description: "\u64A4\u56DE\u5C06\u79FB\u9664\u8BE5\u5DE5\u4F5C\u6D41\u5728\u6D3B\u8DC3\u76EE\u5F55\u4E2D\u7684\u53D1\u73B0\u6807\u8BB0\uFF0C\u540C\u65F6\u4FDD\u7559\u5019\u9009\u5FEB\u7167\u4E0E\u539F\u59CB\u811A\u672C\u4EE5\u4FBF\u5BA1\u8BA1\u548C\u91CD\u65B0\u91C7\u7528\u3002",
      details: [
        `\u9879\u76EE\u6807\u8BC6\uFF1A${rawText(wf.projectId)}`,
        `\u5DE5\u4F5C\u6D41\u540D\u79F0\uFF1A${text(wf.name, "\u9879\u76EE\u5DE5\u4F5C\u6D41")}`,
        `\u7248\u672C\u54C8\u5E0C\uFF1A${rawText(wf.hash)}`
      ].join("\n"),
      confirmLabel: "\u786E\u8BA4\u64A4\u56DE\u5DE5\u4F5C\u6D41",
      danger: true,
      payload: {
        action: "revokeWorkflow",
        projectId: wf.projectId,
        workflowHash: wf.hash,
        ...selectedBatch?.batchId ? { batchId: selectedBatch.batchId } : {},
        ...activeResearchEnabled && evidenceOwner?.sessionId === sessionId && (!wf.sessionId || wf.sessionId === sessionId) ? { sessionId } : {}
      },
      successMessage: `\u5DF2\u64A4\u56DE\u5DE5\u4F5C\u6D41\u300C${text(wf.name, "\u9879\u76EE\u5DE5\u4F5C\u6D41")}\u300D\u3002`
    });
  }
  function requestStageWorkflow(batch) {
    onRequestConfirm({
      kind: "local-action",
      title: "\u786E\u8BA4\u6253\u5305\u5DE5\u4F5C\u6D41\u5019\u9009",
      description: "\u4ECE\u5F53\u524D\u5B9E\u9A8C\u6279\u6B21\u7684\u51BB\u7ED3\u811A\u672C\u4E0E\u8BA1\u5212\u6253\u5305\u4E00\u4E2A\u9879\u76EE\u7EA7\u5DE5\u4F5C\u6D41\u5019\u9009\u7248\u672C\uFF08\u4FDD\u6301\u5F85\u91C7\u7528\u72B6\u6001\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u751F\u6548\u6216\u6267\u884C\uFF09\u3002",
      details: `\u76EE\u6807\u96C6\u7FA4\uFF1A${text(batch.target?.host || batch.target?.label, "\u5F53\u524D\u96C6\u7FA4")}
\u8BA1\u5212\u54C8\u5E0C\uFF1A${shortHash(batch.planHash, 16)}`,
      confirmLabel: "\u786E\u8BA4\u6253\u5305\u5019\u9009",
      payload: {
        action: "stageWorkflow",
        batchId: batch.batchId,
        ...batchBelongsToCurrentResearch ? { sessionId } : {}
      },
      successMessage: "\u5DF2\u6253\u5305\u9879\u76EE\u5DE5\u4F5C\u6D41\u5019\u9009\u7248\u672C\u3002"
    });
  }
  function requestReconcileBatch(batch) {
    onRequestConfirm({
      kind: "local-action",
      title: "\u786E\u8BA4\u540C\u6B65\u4F5C\u4E1A\u72B6\u6001",
      description: "\u7ACB\u5373\u6838\u5BF9\u8FDC\u7A0B\u8C03\u5EA6\u5668\u6700\u65B0\u4F5C\u4E1A\u72B6\u6001\u5E76\u5237\u65B0\u672C\u5730\u5B9E\u9A8C\u8BB0\u5F55\uFF08\u672C\u5730\u786E\u5B9A\u6027\u67E5\u8BE2\uFF0C\u4E0D\u6D88\u8017\u6A21\u578B\u8F6E\u6B21\uFF09\u3002",
      details: `\u76EE\u6807\u96C6\u7FA4\uFF1A${text(batch.target?.host || batch.target?.label, "\u5F53\u524D\u96C6\u7FA4")} \xB7 \u8BA1\u5212\u54C8\u5E0C ${shortHash(batch.planHash, 12)}`,
      confirmLabel: "\u786E\u8BA4\u540C\u6B65",
      payload: {
        action: "reconcileBatch",
        batchId: batch.batchId,
        ...batchBelongsToCurrentResearch ? { sessionId } : {}
      },
      successMessage: "\u5DF2\u540C\u6B65\u6700\u65B0\u4F5C\u4E1A\u4E0E QC \u72B6\u6001\u3002"
    });
  }
  const renderLeftRail = () => h3(
    "aside",
    {
      className: "bioeyes-master-rail",
      "aria-label": "\u5B9E\u9A8C\u6279\u6B21\u5217\u8868"
    },
    sessionId && h3("button", {
      type: "button",
      className: selectedBatch ? "bioeyes-list-item" : "bioeyes-list-item bioeyes-list-item-active",
      "aria-pressed": !selectedBatch,
      onClick: () => researchStore.setSelectedBatch("")
    }, h3(
      "div",
      { className: "bioeyes-row-between" },
      h3("strong", {}, "\u5F53\u524D\u4EFB\u52A1"),
      h3(Badge, { tone: currentTaskTone }, activeResearchEnabled ? currentTaskLabel : "\u79D1\u7814\u5DE5\u5177\u672A\u5C31\u7EEA")
    )),
    h3(
      "div",
      { className: "bioeyes-row-between" },
      h3("span", { className: "bioeyes-muted", style: { fontWeight: 600 } }, "\u5B9E\u9A8C\u6279\u6B21"),
      h3(
        "div",
        { className: "bioeyes-seg-pill", role: "group", "aria-label": "\u7B5B\u9009\u5B9E\u9A8C\u6279\u6B21" },
        h3("button", {
          type: "button",
          "aria-pressed": filter === "all",
          onClick: () => setFilter("all")
        }, `\u5168\u90E8 (${allBatches.length})`),
        h3("button", {
          type: "button",
          "aria-pressed": filter === "review",
          onClick: () => setFilter("review")
        }, `\u5F85\u62CD\u677F (${reviewBatches.length})`)
      )
    ),
    loading && allBatches.length === 0 && h3("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u8BFB\u53D6\u5B9E\u9A8C\u6279\u6B21\u2026"),
    error && h3("p", { role: "alert", style: { margin: 0 } }, error),
    allBatches.length === 0 && !loading && h3(
      "div",
      { className: "bioeyes-card-subtle bioeyes-stack" },
      h3("strong", {}, "\u5C1A\u65E0\u5B9E\u9A8C\u6279\u6B21"),
      h3(
        "p",
        { className: "bioeyes-muted", style: { margin: 0 } },
        "\u51C6\u5907\u597D\u7684\u6279\u6B21\u4F1A\u6C47\u603B\u5230\u6B64\u5217\u8868\u3002"
      )
    ),
    allBatches.length > 0 && filteredBatches.length === 0 && h3(
      "div",
      { className: "bioeyes-card-subtle bioeyes-stack" },
      h3("span", { className: "bioeyes-muted" }, "\u5F53\u524D\u6CA1\u6709\u5F85\u62CD\u677F\u7684\u5B9E\u9A8C\u6279\u6B21\u3002"),
      h3("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: () => setFilter("all")
      }, "\u67E5\u770B\u5168\u90E8\u6279\u6B21")
    ),
    filteredBatches.length > 0 && h3(
      "div",
      { className: "bioeyes-stack", style: { gap: "6px" } },
      ...filteredBatches.map((batch, idx) => {
        const id = batch.batchId || batch.id || "";
        const isSelected = batch === selectedBatch;
        const globalIdx = Math.max(0, allBatches.findIndex((b) => (b.batchId || b.id) === id));
        const hasPendingWf = workflowsForBatch(workflows, batch).some((wf) => !wf.adopted && wf.status !== "active" && wf.status !== "revoked");
        const steps = Array.isArray(batch.steps) ? batch.steps : [];
        const doneSteps = steps.filter((s) => s?.status === "completed").length;
        return h3(
          "button",
          {
            key: id || idx,
            type: "button",
            className: isSelected ? "bioeyes-list-item bioeyes-list-item-active" : "bioeyes-list-item",
            "aria-pressed": isSelected,
            onClick: () => researchStore.setSelectedBatch(id, batch.sessionId || "")
          },
          h3(
            "div",
            { className: "bioeyes-row-between" },
            h3("strong", { className: "bioeyes-truncate" }, safeBatchLabel(batch, globalIdx)),
            h3(Badge, { tone: statusTone(batch.status) }, normalizedStatus(batch.status))
          ),
          h3(
            "div",
            { className: "bioeyes-row", style: { gap: "5px" } },
            batch.target?.scheduler && h3(Badge, { tone: "neutral" }, String(batch.target.scheduler).toUpperCase()),
            steps.length > 0 && h3("span", { className: "bioeyes-muted" }, `${doneSteps}/${steps.length} \u6B65`),
            sessionId && batch.sessionId === sessionId && h3(Badge, { tone: "info" }, "\u5F53\u524D\u4F1A\u8BDD"),
            hasPendingWf && h3(Badge, { tone: "warn" }, "\u5F85\u91C7\u7528\u65B9\u6848")
          )
        );
      })
    )
  );
  const renderEvidenceRow = () => h3(
    "div",
    { className: "bioeyes-grid-2" },
    // Left Column: Quantitative Comparison + Project Workflow Versions
    h3(
      "article",
      { className: "bioeyes-card bioeyes-stack", "aria-label": "\u57FA\u7EBF\u4E0E\u5019\u9009\u5B9A\u91CF\u5BF9\u6BD4" },
      h3(
        "div",
        { className: "bioeyes-row-between" },
        h3("h3", { style: { margin: 0 } }, "\u57FA\u7EBF vs \u5019\u9009\u5B9A\u91CF\u5BF9\u6BD4"),
        visibleComparisons.length > 0 && h3(Badge, {
          tone: allComparisonsPassed ? "ok" : "warn"
        }, allComparisonsPassed ? "\u5168\u90E8\u8FBE\u6807" : hasUnverifiedComparisons ? "\u542B\u5F85\u6838\u9A8C\u9879" : "\u542B\u672A\u8FBE\u6807\u9879")
      ),
      visibleComparisons.length === 0 && selectedBatch ? h3(
        "p",
        { className: "bioeyes-muted", style: { margin: 0 } },
        !selectedBatch.taskId ? "\u5F53\u524D\u6279\u6B21\u7F3A\u5C11\u4EFB\u52A1\u5F52\u5C5E\u6807\u8BC6\uFF0C\u6682\u65E0\u53EF\u5173\u8054\u7684\u5B9A\u91CF\u5BF9\u6BD4\u8BC1\u636E\u3002" : "\u5F53\u524D\u4EFB\u52A1\u6682\u65E0\u53EF\u5173\u8054\u7684\u57FA\u7EBF\u4E0E\u5019\u9009\u5B9A\u91CF\u5BF9\u6BD4\u8BC1\u636E\u3002"
      ) : h3(ComparisonTable, { comparisons: visibleComparisons, compact: false }),
      h3(
        "div",
        { className: "bioeyes-status-section" },
        h3(
          "div",
          { className: "bioeyes-row-between" },
          h3("strong", {}, `\u9879\u76EE\u5DE5\u4F5C\u6D41\u7248\u672C\uFF08${visibleWorkflows.length}\uFF09`),
          h3("span", { className: "bioeyes-muted" }, "\u672C\u5730\u786E\u8BA4\u751F\u6548\uFF0C\u5386\u53F2\u5FEB\u7167\u53EA\u8BFB")
        ),
        visibleWorkflows.length === 0 ? h3("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5F53\u524D\u9879\u76EE\u6682\u65E0\u5DE5\u4F5C\u6D41\u7248\u672C\u3002") : h3(
          "div",
          { className: "bioeyes-stack", style: { gap: "6px" } },
          ...visibleWorkflows.map((wf, idx) => {
            const isActive = wf.adopted === true || wf.status === "active";
            const isRevoked = wf.status === "revoked";
            return h3(
              "div",
              { key: wf.hash || idx, className: "bioeyes-file-row" },
              h3(
                "div",
                { className: "bioeyes-stack", style: { gap: "2px" } },
                h3(
                  "div",
                  { className: "bioeyes-row" },
                  h3("strong", {}, text(wf.name, `\u5DE5\u4F5C\u6D41 ${idx + 1}`)),
                  h3(
                    Badge,
                    { tone: isActive ? "ok" : statusTone(wf.status) },
                    WORKFLOW_LABELS[wf.status] || (isActive ? "\u5DF2\u91C7\u7528" : "\u5F85\u91C7\u7528\u65B9\u6848")
                  )
                ),
                h3(
                  "span",
                  { className: "bioeyes-mono bioeyes-muted" },
                  `\u7248\u672C ${shortHash(wf.hash, 12)}${wf.parentHash ? ` \xB7 \u57FA\u7EBF ${shortHash(wf.parentHash, 12)}` : ""} \xB7 ${formatDateTime(wf.adoptedAt || wf.revokedAt || wf.createdAt)}`
                )
              ),
              h3(
                "div",
                { className: "bioeyes-row" },
                isActive ? h3("button", {
                  type: "button",
                  className: "bioeyes-btn-danger bioeyes-btn-compact",
                  disabled: actionBusy,
                  onClick: () => requestRevokeWorkflow(wf)
                }, "\u64A4\u56DE") : h3("button", {
                  type: "button",
                  className: "bioeyes-research-primary bioeyes-btn-compact",
                  disabled: actionBusy,
                  onClick: () => requestAdoptWorkflow(wf)
                }, isRevoked ? "\u91CD\u65B0\u91C7\u7528" : "\u91C7\u7528\u6B64\u5DE5\u4F5C\u6D41")
              )
            );
          })
        )
      )
    ),
    // Right Column: Independent Review (R0-R3) — strictly bound to the selected batch's (sessionId, taskId)
    h3(ReviewCard, {
      review: selectedBatchReview,
      compact: false,
      canSendToChat: Boolean(sessionId),
      requestBusy,
      onSendToChat
    })
  );
  const renderDetailCanvas = () => {
    if (!selectedBatch) {
      return h3(
        "div",
        { className: "bioeyes-detail-canvas" },
        activeResearchEnabled ? h3(
          "article",
          { className: "bioeyes-card bioeyes-stack" },
          h3(
            "div",
            { className: "bioeyes-row-between" },
            h3(
              "div",
              { className: "bioeyes-row" },
              h3("h2", { style: { margin: 0 } }, "\u5F53\u524D\u4F1A\u8BDD\u79D1\u7814\u4EFB\u52A1"),
              h3(Badge, { tone: currentTaskTone }, currentTaskLabel)
            ),
            onReturnToConversation && h3("button", {
              type: "button",
              className: currentTask ? "bioeyes-btn-compact" : "bioeyes-research-primary bioeyes-btn-compact",
              onClick: onReturnToConversation
            }, projectNotice ? "\u8FD4\u56DE\u4F1A\u8BDD" : currentTask ? "\u8FD4\u56DE\u4F1A\u8BDD\u63A8\u8FDB\u5B9E\u9A8C" : "\u53BB\u4F1A\u8BDD\u5F00\u542F\u79D1\u7814\u4EFB\u52A1")
          ),
          currentTask?.taskId && h3(Line, { label: "\u4EFB\u52A1\u6807\u8BC6", value: currentTask.taskId }),
          activeSessionCwd && h3(Line, { label: currentTask ? "\u9879\u76EE\u76EE\u5F55" : "\u4F1A\u8BDD\u5DE5\u4F5C\u76EE\u5F55", raw: true, value: activeSessionCwd }),
          projectNotice && h3("p", { role: "status", className: "bioeyes-notice" }, projectNotice),
          !currentTask && !projectNotice && h3(
            "p",
            { className: "bioeyes-muted", style: { margin: 0 } },
            "\u5C06\u4F1A\u8BDD\u5DE5\u4F5C\u76EE\u5F55\u8BBE\u4E3A\u9879\u76EE\u76EE\u5F55\uFF0C\u518D\u53D1\u9001\u300C\u8BF7\u4F7F\u7528\u79D1\u7814\u5DE5\u4F5C\u53F0\u5B8C\u6210\u2026\u2026\u300D\u5E76\u8BF4\u660E\u76EE\u6807\u3002\u65B0\u5EFA\u4F1A\u8BDD\u65F6\u53EF\u9009\u62E9\u300C\u79D1\u7814\u300DAgent \u9884\u8BBE\u3002"
          ),
          currentTask?.needsResume && h3(
            "div",
            { className: "bioeyes-row" },
            h3("button", {
              type: "button",
              className: "bioeyes-research-primary",
              disabled: Boolean(projectNotice) || requestBusy || isApprovalPending({ action: "resumeTask", taskId: currentTask.taskId }),
              onClick: () => onSubmitAgentRequest({ action: "resumeTask", taskId: currentTask.taskId })
            }, "\u6062\u590D\u4EFB\u52A1")
          )
        ) : h3(
          "article",
          { className: "bioeyes-card bioeyes-stack" },
          h3(
            "div",
            { className: "bioeyes-row-between" },
            h3("h2", { style: { margin: 0 } }, sessionId ? "\u5F53\u524D\u4F1A\u8BDD\u6682\u4E0D\u53EF\u7528\u79D1\u7814\u5DE5\u5177" : "\u79D1\u7814\u5DE5\u4F5C\u53F0 \xB7 \u5B9E\u9A8C\u53F0"),
            h3(Badge, { tone: "neutral" }, sessionId ? "\u79D1\u7814\u5DE5\u5177\u672A\u5C31\u7EEA" : "\u5168\u5C40\u89C6\u56FE")
          ),
          h3(
            "p",
            { className: "bioeyes-muted", style: { margin: 0 } },
            sessionId ? "\u5F53\u524D\u4F1A\u8BDD\u7684\u79D1\u7814\u5DE5\u5177\u5C1A\u672A\u5C31\u7EEA\u3002\u4F60\u4ECD\u53EF\u6D4F\u89C8\u79D1\u7814\u8D44\u6599\u5E93\u548C\u7BA1\u7406\u96C6\u7FA4\u6587\u4EF6\u3002" : "\u5728\u5B98\u65B9 DSH \u4E2D\u9009\u62E9\u9879\u76EE\u76EE\u5F55\u5E76\u5F00\u542F\u4F1A\u8BDD\u3002\u53EF\u9009\u62E9\u300C\u79D1\u7814\u300DAgent \u9884\u8BBE\u5F00\u59CB\u7814\u7A76\u3002"
          ),
          h3(
            "div",
            { className: "bioeyes-row", style: { marginTop: "4px" } },
            onReturnToConversation && h3("button", {
              type: "button",
              className: "bioeyes-research-primary",
              onClick: onReturnToConversation
            }, "\u2190 \u8FD4\u56DE\u4F1A\u8BDD"),
            h3("button", {
              type: "button",
              onClick: () => researchStore.openWorkbenchTab("files")
            }, "\u524D\u5F80\u96C6\u7FA4\u4E0E\u6587\u4EF6"),
            h3("button", {
              type: "button",
              onClick: () => researchStore.openWorkbenchTab("library")
            }, "\u6D4F\u89C8\u79D1\u7814\u8D44\u6599\u5E93")
          )
        ),
        currentTask && renderEvidenceRow()
      );
    }
    const batchTitle = safeBatchLabel(selectedBatch, resolvedBatchIndex);
    const metaParts = [
      selectedBatch.target?.host ? `\u76EE\u6807\u96C6\u7FA4\uFF1A${text(selectedBatch.target.host)}${selectedBatch.target.scheduler ? ` (${String(selectedBatch.target.scheduler).toUpperCase()})` : ""}` : "\u76EE\u6807\uFF1A\u672C\u5730 / \u672A\u7ED1\u5B9A\u4E3B\u673A",
      selectedBatch.target?.workdir ? `\u5DE5\u4F5C\u76EE\u5F55\uFF1A${rawText(selectedBatch.target.workdir)}` : "",
      batchBelongsToCurrentResearch ? "\u7ED1\u5B9A\u4F1A\u8BDD\uFF1A\u5F53\u524D\u79D1\u7814\u4F1A\u8BDD" : "\u7ED1\u5B9A\u4F1A\u8BDD\uFF1A\u8DE8\u4F1A\u8BDD\u8BB0\u5F55",
      selectedBatch.planHash ? `\u8BA1\u5212\u54C8\u5E0C\uFF1A${shortHash(selectedBatch.planHash, 12)}` : ""
    ].filter(Boolean);
    return h3(
      "div",
      { className: "bioeyes-detail-canvas" },
      // Experiment Header + Key Actions
      h3(
        "div",
        { className: "bioeyes-row-between", style: { alignItems: "flex-start" } },
        h3(
          "div",
          { className: "bioeyes-stack", style: { gap: "4px" } },
          h3(
            "div",
            { className: "bioeyes-row" },
            h3("h2", { style: { margin: 0 } }, batchTitle),
            h3(Badge, { tone: statusTone(selectedBatch.status) }, normalizedStatus(selectedBatch.status)),
            selectedBatchReview?.verdict === "ready" && h3(Badge, { tone: "ok" }, "\u53EF\u4EA4\u4ED8\u5019\u9009")
          ),
          h3("div", { className: "bioeyes-muted" }, metaParts.join(" \xB7 "))
        ),
        h3(
          "div",
          { className: "bioeyes-row" },
          selectedBatch.batchId && h3("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: actionBusy,
            onClick: () => requestReconcileBatch(selectedBatch)
          }, "\u540C\u6B65\u4F5C\u4E1A\u72B6\u6001"),
          sessionId && h3("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: requestBusy,
            onClick: () => onSendToChat({
              kind: "custom",
              title: `\u5B9E\u9A8C\u5206\u6790\uFF1A${batchTitle}`,
              summary: `${normalizedStatus(selectedBatch.status)} \xB7 ${batchSteps.length} \u6B65\u9AA4`,
              content: buildExperimentContextContent(selectedBatch, visibleWorkflows, visibleComparisons, selectedBatchReview),
              prompt: `\u8BF7\u7ED3\u5408\u300C${batchTitle}\u300D\u7684 DAG \u6B65\u9AA4\u7ED3\u679C\u3001\u5B9A\u91CF\u5BF9\u6BD4\u4E0E\u5BA1\u67E5\u7ED3\u8BBA\uFF0C\u5E2E\u6211\u603B\u7ED3\u5F53\u524D\u72B6\u6001\u5E76\u7ED9\u51FA\u4E0B\u4E00\u6B65\u5EFA\u8BAE\u3002`
            })
          }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD"),
          batchBelongsToCurrentResearch && selectedBatch.status === "prepared" && h3("button", {
            type: "button",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            disabled: requestBusy || isApprovalPending({ action: "executeBatch", batchId: selectedBatch.batchId }),
            onClick: () => onSubmitAgentRequest({ action: "executeBatch", batchId: selectedBatch.batchId })
          }, "\u8BF7\u6C42\u6267\u884C\u6279\u6B21"),
          canResumeBatch && h3("button", {
            type: "button",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            disabled: requestBusy || isApprovalPending({ action: "resumeBatch", batchId: selectedBatch.batchId }),
            onClick: () => onSubmitAgentRequest({ action: "resumeBatch", batchId: selectedBatch.batchId })
          }, "\u7EE7\u7EED\u6279\u6B21"),
          primaryWorkflow && !primaryWfActive ? h3("button", {
            type: "button",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            disabled: actionBusy,
            onClick: () => requestAdoptWorkflow(primaryWorkflow)
          }, primaryWorkflow.status === "revoked" ? "\u91CD\u65B0\u91C7\u7528" : "\u91C7\u7528\u6B64\u5DE5\u4F5C\u6D41") : primaryWorkflow && primaryWfActive ? h3("button", {
            type: "button",
            className: "bioeyes-btn-danger bioeyes-btn-compact",
            disabled: actionBusy,
            onClick: () => requestRevokeWorkflow(primaryWorkflow)
          }, "\u64A4\u56DE") : null,
          selectedBatch.batchId && h3("button", {
            type: "button",
            className: !primaryWorkflow ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
            disabled: actionBusy,
            onClick: () => requestStageWorkflow(selectedBatch)
          }, "\u6253\u5305\u5DE5\u4F5C\u6D41\u5019\u9009")
        )
      ),
      // Active-session resume banner if needed
      activeResearchEnabled && activeSessionStatus?.task?.needsResume && h3(
        "div",
        { className: "bioeyes-notice bioeyes-row-between" },
        h3("span", {}, projectNotice || "\u5F53\u524D\u79D1\u7814\u4F1A\u8BDD\u6709\u5F85\u6062\u590D\u7684\u6301\u4E45\u5316\u4EFB\u52A1\uFF08\u6062\u590D\u4E0D\u4F1A\u81EA\u52A8\u91CD\u63D0\u4F5C\u4E1A\uFF0C\u4E0D\u91CD\u7F6E\u5BA1\u67E5\u8F6E\u6B21\uFF09\u3002"),
        h3("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: Boolean(projectNotice) || requestBusy || isApprovalPending({ action: "resumeTask", taskId: activeSessionStatus.task.taskId }),
          onClick: () => onSubmitAgentRequest({ action: "resumeTask", taskId: activeSessionStatus.task.taskId })
        }, "\u6062\u590D\u4EFB\u52A1")
      ),
      // Interactive SVG DAG + Step Inspector
      h3(
        "article",
        { className: "bioeyes-card bioeyes-stack", "aria-label": "\u5B9E\u9A8C\u6267\u884C\u8109\u7EDC DAG" },
        h3(
          "div",
          { className: "bioeyes-row-between" },
          h3("h3", { style: { margin: 0 } }, "\u6267\u884C\u8109\u7EDC\uFF08\u8DE8\u8D44\u6E90\u7EC4 DAG \xB7 \u70B9\u51FB\u8282\u70B9\u67E5\u770B\u811A\u672C\u4E0E\u65E5\u5FD7\uFF09"),
          h3("button", {
            type: "button",
            className: "bioeyes-link-btn",
            onClick: () => onOpenBatchOutputFile(selectedBatch, "")
          }, "\u5728\u96C6\u7FA4\u4E0E\u6587\u4EF6\u4E2D\u67E5\u770B\u5168\u90E8\u4EA7\u7269 \u2192")
        ),
        h3(BatchDagView, {
          batch: selectedBatch,
          steps: batchSteps,
          terminalEntries: verifiedTerminalEntries,
          terminalBatchId: resolvedBatchId && batchTerminalState.batchId === resolvedBatchId ? batchTerminalState.batchId : "",
          terminalSessionId: resolvedBatchId && batchTerminalState.batchId === resolvedBatchId ? batchTerminalState.sessionId : "",
          canCancel: batchBelongsToCurrentResearch,
          requestBusy,
          onCancelJob: (jobId) => onSubmitAgentRequest({ action: "cancelJob", batchId: selectedBatch.batchId, jobId }),
          onOpenOutputFile: (relPath) => onOpenBatchOutputFile(selectedBatch, relPath),
          onFetchJobLog,
          canSendToChat: Boolean(sessionId),
          onSendToChat,
          sshSessionId: selectedBatch.target?.sessionId || effectiveSshSessionId
        })
      ),
      // 2-Column Evidence Row
      renderEvidenceRow()
    );
  };
  return h3(
    "section",
    {
      className: "bioeyes-workbench-page",
      "aria-label": "\u5B9E\u9A8C\u53F0",
      "data-workbench-page": "experiments"
    },
    h3(
      "div",
      { className: "bioeyes-master-detail" },
      renderLeftRail(),
      renderDetailCanvas()
    )
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-files.mjs
var import_react4 = __toESM(require("react"), 1);
var h4 = import_react4.default.createElement;
var LIST_PAGE_SIZE = 200;
function renderListMore(total, limit, onMore) {
  if (total <= limit) return null;
  return h4("button", {
    type: "button",
    className: "bioeyes-btn-compact",
    onClick: onMore
  }, `\u663E\u793A\u66F4\u591A\uFF08${total - limit}\uFF09`);
}
var EMPTY_PROFILE_FORM = {
  profileId: "",
  name: "",
  group: "",
  host: "",
  port: "22",
  username: "",
  password: "",
  verificationCode: "",
  totpSecret: "",
  defaultRemotePath: "",
  saveProfile: true
};
function parentRemotePath(remotePath) {
  if (!remotePath || remotePath === "/") return "/";
  const trimmed = String(remotePath).replace(/\/+$/, "");
  const idx = trimmed.lastIndexOf("/");
  return idx <= 0 ? "/" : trimmed.slice(0, idx);
}
function joinRemotePath(dir, itemName) {
  const base = String(dir || "/").replace(/\/+$/, "");
  return `${base || ""}/${String(itemName || "").replace(/^\/+/, "")}`.replace(/\/{2,}/g, "/");
}
function parentLocalPath(localDir) {
  const trimmed = String(localDir || "").replace(/[\\/]+$/, "");
  if (!trimmed || /^[A-Za-z]:$/.test(trimmed)) return trimmed ? `${trimmed}\\` : "";
  const idx = Math.max(trimmed.lastIndexOf("\\"), trimmed.lastIndexOf("/"));
  if (idx < 0) return trimmed;
  if (idx === 0) return "/";
  const parent = trimmed.slice(0, idx);
  return /^[A-Za-z]:$/.test(parent) ? `${parent}\\` : parent;
}
function joinLocalPath(dir, itemName) {
  const base = String(dir || "").replace(/[\\/]+$/, "");
  const sep = base.includes("\\") || /^[A-Za-z]:/.test(base) ? "\\" : "/";
  return base ? `${base}${sep}${itemName}` : itemName;
}
function sortFileEntries(entries) {
  return [...entries].sort((a, b) => {
    const aDir = a?.kind === "directory" || a?.type === "directory";
    const bDir = b?.kind === "directory" || b?.type === "directory";
    if (aDir && !bDir) return -1;
    if (!aDir && bDir) return 1;
    return String(a?.name || "").localeCompare(String(b?.name || ""), "zh-CN", { numeric: true, sensitivity: "base" });
  });
}
var TRANSFER_CONFLICT_STATES = ["conflict", "conflicted", "pending-conflict", "pending_conflict", "awaiting-conflict"];
var TRANSFER_CONFLICT_ERROR_PATTERN = /TRANSFER_TARGET_EXISTS|EEXIST|already exists|目标文件已存在|同名文件|文件已存在|冲突/i;
function transferConflictInfo(task) {
  if (!task || typeof task !== "object") return null;
  const state = typeof task.state === "string" ? task.state : "";
  const stateHit = TRANSFER_CONFLICT_STATES.includes(state);
  const rawFlag = task.conflict ?? task.pendingConflict ?? task.hasConflict ?? task.pending_conflict;
  const flagHit = rawFlag === true || rawFlag && typeof rawFlag === "object" || typeof rawFlag === "string" && rawFlag.trim() !== "" && !["none", "false", "0", "resolved"].includes(rawFlag.trim().toLowerCase());
  const outcome = typeof task.conflictOutcome === "string" ? task.conflictOutcome : "";
  const outcomeHit = outcome === "skipped" || task.preservedExisting === true;
  const message = String(
    task.error || task.message || (rawFlag && typeof rawFlag === "object" ? rawFlag.message : "") || ""
  );
  const messageHit = TRANSFER_CONFLICT_ERROR_PATTERN.test(message);
  if (!stateHit && !flagHit && !outcomeHit && !messageHit) return null;
  const detail = typeof rawFlag === "string" ? rawFlag : rawFlag?.message || rawFlag?.detail || rawFlag?.reason || task.conflictReason || task.conflictMessage || "";
  return {
    state: stateHit ? state : "",
    outcome,
    preserved: task.preservedExisting === true,
    summary: String(detail || message || "\u76EE\u6807\u4F4D\u7F6E\u5DF2\u5B58\u5728\u540C\u540D\u6587\u4EF6\uFF0C\u672C\u6B21\u4F20\u8F93\u672A\u8986\u76D6\u539F\u6587\u4EF6\u3002")
  };
}
function canOverwriteTransferConflict(task) {
  if (!task || typeof task !== "object") return false;
  const direction = task.direction === "upload" || task.direction === "download" ? task.direction : "";
  return Boolean(direction && task.localPath && task.remotePath);
}
function isFailedJobStatus(status) {
  return ["EXIT", "F", "TO", "CA", "failed", "error", "cancelled"].includes(String(status || ""));
}
function isRunningJobStatus(status) {
  const value = String(status || "").trim().toUpperCase();
  return value === "RUN" || value === "R" || value === "RUNNING";
}
function FilesPage({
  sessionId,
  overview,
  bridge,
  activeResearchEnabled,
  shared,
  effectiveBatchId,
  effectiveSshSessionId,
  clusterRev,
  filesRev,
  transfersRev,
  manualRefresh,
  requestBusy,
  onBridgeUpdated,
  onRefresh,
  onShowToast,
  onRequestConfirm,
  onSubmitAgentRequest,
  onSendToChat,
  onFetchJobLog
}) {
  const mountedRef = useMountedRef();
  const bridgeInfo = backendStatusInfo(bridge);
  const allBatches = batchRows(overview);
  const [ensuringBackend, setEnsuringBackend] = (0, import_react4.useState)(false);
  const [ensureError, setEnsureError] = (0, import_react4.useState)("");
  const ensureAttemptedRef = (0, import_react4.useRef)(false);
  const [sshData, setSshData] = (0, import_react4.useState)(null);
  const [sshLoading, setSshLoading] = (0, import_react4.useState)(false);
  const [sshError, setSshError] = (0, import_react4.useState)("");
  const [sshBusy, setSshBusy] = (0, import_react4.useState)(false);
  const [sshNotice, setSshNotice] = (0, import_react4.useState)(null);
  const schedulerRequestRef = (0, import_react4.useRef)(0);
  const [jobsDrawerOpen, setJobsDrawerOpen] = (0, import_react4.useState)(false);
  const [clusterJobsState, setClusterJobsState] = (0, import_react4.useState)({
    sshSessionId: "",
    jobs: [],
    processes: [],
    scheduler: null,
    jobsError: "",
    loaded: false
  });
  const [clusterJobLog, setClusterJobLog] = (0, import_react4.useState)({
    sshSessionId: "",
    jobId: "",
    jobName: "",
    mode: "tail",
    loading: false,
    error: "",
    data: null
  });
  const [showAddForm, setShowAddForm] = (0, import_react4.useState)(false);
  const [profileForm, setProfileForm] = (0, import_react4.useState)(EMPTY_PROFILE_FORM);
  const [profileConnectCodes, setProfileConnectCodes] = (0, import_react4.useState)({});
  const [profileConnectPasswords, setProfileConnectPasswords] = (0, import_react4.useState)({});
  const [hostKeyPrompt, setHostKeyPrompt] = (0, import_react4.useState)(null);
  const [localViewMode, setLocalViewMode] = (0, import_react4.useState)("list");
  const [localDir, setLocalDir] = (0, import_react4.useState)("");
  const [localDirDraft, setLocalDirDraft] = (0, import_react4.useState)("");
  const [localData, setLocalData] = (0, import_react4.useState)(null);
  const [localTrashData, setLocalTrashData] = (0, import_react4.useState)(null);
  const [localLoading, setLocalLoading] = (0, import_react4.useState)(false);
  const [localError, setLocalError] = (0, import_react4.useState)("");
  const [localBusy, setLocalBusy] = (0, import_react4.useState)(false);
  const [selectedLocalEntry, setSelectedLocalEntry] = (0, import_react4.useState)(null);
  const [localPreview, setLocalPreview] = (0, import_react4.useState)(null);
  const [localInlineOp, setLocalInlineOp] = (0, import_react4.useState)(null);
  const [localFileSearch, setLocalFileSearch] = (0, import_react4.useState)("");
  const [filesMode, setFilesMode] = (0, import_react4.useState)(() => shared.selectedPreviewFile?.source === "batch" || shared.filesModeRequest?.mode === "batch" ? "batch" : "remote");
  const [batchFileDraft, setBatchFileDraft] = (0, import_react4.useState)("");
  const [batchFilePath, setBatchFilePath] = (0, import_react4.useState)("");
  const [batchListing, setBatchListing] = (0, import_react4.useState)(null);
  const [remotePathDraft, setRemotePathDraft] = (0, import_react4.useState)("");
  const [remotePath, setRemotePath] = (0, import_react4.useState)("");
  const [remotePreviewPath, setRemotePreviewPath] = (0, import_react4.useState)("");
  const [remoteListing, setRemoteListing] = (0, import_react4.useState)(null);
  const [selectedRemoteEntry, setSelectedRemoteEntry] = (0, import_react4.useState)(null);
  const [remoteInlineOp, setRemoteInlineOp] = (0, import_react4.useState)(null);
  const [remoteFileSearch, setRemoteFileSearch] = (0, import_react4.useState)("");
  const [filesData, setFilesData] = (0, import_react4.useState)(null);
  const [filesError, setFilesError] = (0, import_react4.useState)("");
  const [filesLoading, setFilesLoading] = (0, import_react4.useState)(false);
  const [previewError, setPreviewError] = (0, import_react4.useState)("");
  const trustedTestHost = (0, import_react4.useRef)(null);
  const [previewSource, setPreviewSource] = (0, import_react4.useState)("remote");
  const [terminalOpen, setTerminalOpen] = (0, import_react4.useState)(false);
  const [terminalState, setTerminalState] = (0, import_react4.useState)({ batchId: "", sessionId: "", entries: [], receipt: null });
  const [terminalError, setTerminalError] = (0, import_react4.useState)("");
  const [terminalCommand, setTerminalCommand] = (0, import_react4.useState)("");
  const [transfersExpanded, setTransfersExpanded] = (0, import_react4.useState)(false);
  const [transfersState, setTransfersState] = (0, import_react4.useState)({ sshSessionId: "", items: [], loaded: false, error: "" });
  const [transfersLoading, setTransfersLoading] = (0, import_react4.useState)(false);
  const [transfersError, setTransfersError] = (0, import_react4.useState)("");
  const [transferBusy, setTransferBusy] = (0, import_react4.useState)(false);
  const [transferConfirmModal, setTransferConfirmModal] = (0, import_react4.useState)(null);
  const [transferBatchLabel, setTransferBatchLabel] = (0, import_react4.useState)("");
  const [batchCancelConfirm, setBatchCancelConfirm] = (0, import_react4.useState)(false);
  const [listLimit, setListLimit] = (0, import_react4.useState)(LIST_PAGE_SIZE);
  const lastConsumedPreviewSeq = (0, import_react4.useRef)(0);
  const lastConsumedModeSeq = (0, import_react4.useRef)(0);
  const prevSshIdRef = (0, import_react4.useRef)("");
  const prevBatchIdRef = (0, import_react4.useRef)("");
  const latestSshIdRef = (0, import_react4.useRef)("");
  const latestBatchIdRef = (0, import_react4.useRef)("");
  const jobLogReqSeqRef = (0, import_react4.useRef)(0);
  const jobLogAbortRef = (0, import_react4.useRef)(null);
  const preflightSeqRef = (0, import_react4.useRef)(0);
  const sshActionControllerRef = (0, import_react4.useRef)(null);
  const localPreviewControllerRef = (0, import_react4.useRef)(null);
  const preflightControllerRef = (0, import_react4.useRef)(null);
  const transferActionControllerRef = (0, import_react4.useRef)(null);
  function switchFilesMode(nextMode) {
    if (nextMode === filesMode) return;
    setFilesMode(nextMode);
    setFilesData(null);
    setFilesError("");
    setRemotePreviewPath("");
    setSelectedRemoteEntry(null);
    setRemoteInlineOp(null);
  }
  const allSshSessions = Array.isArray(sshData?.sessions) ? sshData.sessions : Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
  const sshProfiles = Array.isArray(sshData?.profiles) ? sshData.profiles : Array.isArray(overview?.ssh?.profiles) ? overview.ssh.profiles : [];
  const connectedSshSessions = allSshSessions.filter((s) => !s.state || s.state === "connected");
  const resolvedSshId = [effectiveSshSessionId, sshData?.selectedSessionId, connectedSshSessions[0]?.sessionId].find((id) => id && connectedSshSessions.some((s) => s.sessionId === id)) || "";
  const selectedSession = allSshSessions.find((s) => s.sessionId === resolvedSshId) || null;
  const selectedBatch = allBatches.find((b) => (b.batchId || b.id) === effectiveBatchId) || null;
  const batchBelongsToCurrentResearch = Boolean(
    activeResearchEnabled && selectedBatch && selectedBatch.sessionId === sessionId
  );
  latestSshIdRef.current = resolvedSshId;
  latestBatchIdRef.current = effectiveBatchId;
  async function ensureBackendNow() {
    if (bridgeInfo.phase === "ready") return true;
    setEnsuringBackend(true);
    setEnsureError("");
    try {
      const result = await ensureBackendSilently(bridge);
      if (!mountedRef.current) return false;
      if (result?.bridge) onBridgeUpdated?.(result.bridge);
      return true;
    } catch (error) {
      if (!mountedRef.current) return false;
      setEnsureError(errText(error));
      return false;
    } finally {
      if (mountedRef.current) setEnsuringBackend(false);
    }
  }
  (0, import_react4.useEffect)(() => {
    if (bridgeInfo.phase === "ready") {
      ensureAttemptedRef.current = false;
      setEnsureError("");
      return;
    }
    if (ensureAttemptedRef.current) return;
    ensureAttemptedRef.current = true;
    void ensureBackendNow();
  }, [bridgeInfo.phase]);
  (0, import_react4.useEffect)(() => {
    const req = shared.filesModeRequest;
    if (!req || req.seq === lastConsumedModeSeq.current) return;
    lastConsumedModeSeq.current = req.seq;
    if (req.mode === "batch" || req.mode === "remote") {
      setFilesMode(req.mode);
      setFilesError("");
      setTerminalOpen(false);
      if (req.mode === "batch" && (req.clearPreview || !shared.selectedPreviewFile)) {
        setBatchFileDraft("");
        setBatchFilePath("");
        setRemotePreviewPath("");
        setLocalPreview(null);
        setPreviewSource("remote");
        setSelectedRemoteEntry(null);
        setFilesData(null);
        setBatchListing(null);
      }
    }
  }, [shared.filesModeRequest, shared.selectedPreviewFile]);
  (0, import_react4.useEffect)(() => {
    const req = shared.selectedPreviewFile;
    if (!req || req.seq === lastConsumedPreviewSeq.current) return;
    lastConsumedPreviewSeq.current = req.seq;
    setTerminalOpen(false);
    if (req.source === "batch") {
      setFilesMode("batch");
      setLocalPreview(null);
      setPreviewSource("remote");
      setBatchFileDraft(req.path || "");
      setBatchFilePath(req.path || "");
    } else if (req.source === "remote") {
      setFilesMode("remote");
      setLocalPreview(null);
      setPreviewSource("remote");
      setRemotePreviewPath(req.path || "");
    } else if (req.source === "local" && req.path) {
      void handleLocalPreview({ path: req.path });
    }
  }, [shared.selectedPreviewFile]);
  (0, import_react4.useEffect)(() => {
    const prev = prevSshIdRef.current;
    prevSshIdRef.current = resolvedSshId;
    if (prev !== resolvedSshId) {
      jobLogAbortRef.current?.abort();
      jobLogAbortRef.current = null;
      jobLogReqSeqRef.current += 1;
      preflightSeqRef.current += 1;
      setClusterJobsState({
        sshSessionId: resolvedSshId,
        jobs: [],
        processes: [],
        scheduler: null,
        jobsError: "",
        loaded: false
      });
      setClusterJobLog({
        sshSessionId: "",
        jobId: "",
        jobName: "",
        mode: "tail",
        loading: false,
        error: "",
        data: null
      });
      setTransfersState({ sshSessionId: resolvedSshId, items: [], loaded: false, error: "" });
      setTransfersError("");
      setTransferConfirmModal(null);
      setTransferBatchLabel("");
      setBatchCancelConfirm(false);
    }
    if (prev && prev !== resolvedSshId) {
      const nextHome = selectedSession?.home || "";
      setRemotePath(nextHome);
      setRemotePathDraft(nextHome);
      setRemoteListing(null);
      setRemotePreviewPath("");
      setSelectedRemoteEntry(null);
      setRemoteInlineOp(null);
      if (filesMode === "remote") setFilesData(null);
    }
  }, [resolvedSshId]);
  (0, import_react4.useEffect)(() => () => {
    jobLogAbortRef.current?.abort();
    jobLogAbortRef.current = null;
    sshActionControllerRef.current?.abort();
    localPreviewControllerRef.current?.abort();
    preflightControllerRef.current?.abort();
    transferActionControllerRef.current?.abort();
  }, []);
  (0, import_react4.useEffect)(() => {
    if (shared.sshModalOpen && sshProfiles.length === 0) {
      setShowAddForm(true);
    }
  }, [shared.sshModalOpen, sshProfiles.length]);
  (0, import_react4.useEffect)(() => {
    const prev = prevBatchIdRef.current;
    prevBatchIdRef.current = effectiveBatchId;
    if (prev && prev !== effectiveBatchId) {
      setBatchListing(null);
      const previewTargetsNewBatch = Boolean(
        shared.selectedPreviewFile?.source === "batch" && shared.selectedPreviewFile.batchId === effectiveBatchId
      );
      if (!previewTargetsNewBatch) {
        setBatchFilePath("");
        setBatchFileDraft("");
        if (filesMode === "batch") setFilesData(null);
      }
    }
  }, [effectiveBatchId]);
  (0, import_react4.useEffect)(() => {
    if (!transferConfirmModal) return void 0;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape" && !transferConfirmModal.busy) {
        event.preventDefault?.();
        setTransferConfirmModal(null);
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
    };
  }, [transferConfirmModal]);
  (0, import_react4.useEffect)(() => {
    if (!shared.sshModalOpen || hostKeyPrompt || transferConfirmModal) return void 0;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape" && !sshBusy) {
        event.preventDefault?.();
        researchStore.setSshModalOpen(false);
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
    };
  }, [shared.sshModalOpen, hostKeyPrompt, transferConfirmModal, sshBusy]);
  (0, import_react4.useEffect)(() => {
    if (bridgeInfo.phase !== "ready") return void 0;
    let active = true;
    const controller = new AbortController();
    const reqSshId = resolvedSshId;
    const schedulerRequest = schedulerRequestRef.current;
    setSshLoading(true);
    setSshError("");
    setClusterJobsState((prev) => prev.sshSessionId === reqSshId ? prev : { sshSessionId: reqSshId, jobs: [], processes: [], scheduler: null, jobsError: "", loaded: false });
    getJson("global/ssh", reqSshId ? { sshSessionId: reqSshId } : {}, controller.signal).then((data) => {
      if (!active || latestSshIdRef.current !== reqSshId || schedulerRequestRef.current !== schedulerRequest) return;
      setSshData(data);
      const respSshId = data?.sshSessionId ?? data?.selectedSessionId ?? reqSshId;
      if (!reqSshId || !respSshId || respSshId === reqSshId) {
        setClusterJobsState({
          sshSessionId: reqSshId,
          jobs: Array.isArray(data?.jobs) ? data.jobs : [],
          processes: Array.isArray(data?.processes) ? data.processes : [],
          scheduler: data?.scheduler || null,
          jobsError: data?.jobsError ? text(data.jobsError) : "",
          loaded: Boolean(reqSshId)
        });
      }
      setSshLoading(false);
    }).catch((error) => {
      if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId && schedulerRequestRef.current === schedulerRequest) {
        const msg = errText(error);
        setSshError(msg);
        setClusterJobsState({
          sshSessionId: reqSshId,
          jobs: [],
          processes: [],
          scheduler: null,
          jobsError: msg,
          loaded: false
        });
        setSshLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [bridgeInfo.phase, resolvedSshId, clusterRev, manualRefresh]);
  (0, import_react4.useEffect)(() => {
    if (bridgeInfo.phase !== "ready") return void 0;
    let active = true;
    const controller = new AbortController();
    setLocalLoading(true);
    setLocalError("");
    const query = localViewMode === "trash" ? { mode: "trash" } : { mode: "list", dir: localDir || void 0 };
    getJson("global/local-files", query, controller.signal).then((data) => {
      if (!active) return;
      if (localViewMode === "trash") {
        setLocalTrashData(data);
      } else {
        setLocalData(data);
        if (data?.dir && !localDir) {
          setLocalDir(data.dir);
          setLocalDirDraft(data.dir);
        }
      }
      setLocalLoading(false);
    }).catch((error) => {
      if (active && !controller.signal.aborted) {
        setLocalError(errText(error));
        setLocalLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [bridgeInfo.phase, localViewMode, localDir, filesRev, manualRefresh]);
  (0, import_react4.useEffect)(() => {
    let active = true;
    const controller = new AbortController();
    setFilesError("");
    setFilesLoading(false);
    if (filesMode === "batch") {
      if (!effectiveBatchId) {
        return () => {
          active = false;
          controller.abort();
        };
      }
      const reqBatchId = effectiveBatchId;
      setFilesLoading(true);
      getJson("global/files", { batchId: reqBatchId }, controller.signal).then((data) => {
        if (!active || latestBatchIdRef.current !== reqBatchId) return;
        setBatchListing({ batchId: reqBatchId, files: data?.files || [] });
        setFilesLoading(false);
      }).catch((error) => {
        if (active && !controller.signal.aborted && latestBatchIdRef.current === reqBatchId) {
          setFilesError(errText(error));
          setFilesLoading(false);
        }
      });
    } else {
      if (bridgeInfo.phase !== "ready" || !resolvedSshId) {
        setRemoteListing(null);
        return () => {
          active = false;
          controller.abort();
        };
      }
      const reqSshId = resolvedSshId;
      const reqPath = remotePath || "";
      setFilesLoading(true);
      getJson("global/files", {
        sshSessionId: reqSshId,
        path: reqPath || void 0,
        preview: "0"
      }, controller.signal).then((data) => {
        if (!active || latestSshIdRef.current !== reqSshId) return;
        const stamped = { ...data, mode: "remote", sshSessionId: reqSshId, requestedPath: reqPath };
        setRemoteListing(stamped);
        if (data?.path && !remotePath) {
          setRemotePath(data.path);
          setRemotePathDraft(data.path);
        }
        setFilesLoading(false);
      }).catch((error) => {
        if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId) {
          setFilesError(errText(error));
          setFilesLoading(false);
        }
      });
    }
    return () => {
      active = false;
      controller.abort();
    };
  }, [bridgeInfo.phase, filesMode, effectiveBatchId, resolvedSshId, remotePath, filesRev, manualRefresh]);
  (0, import_react4.useEffect)(() => {
    setPreviewError("");
    setFilesData(null);
    const batchMode = filesMode === "batch";
    const requestedPath = batchMode ? batchFilePath : remotePreviewPath;
    const batchId = batchMode ? effectiveBatchId : "";
    const sshSessionId = batchMode ? "" : resolvedSshId;
    if (!requestedPath || (batchMode ? !batchId : !sshSessionId || bridgeInfo.phase !== "ready")) return void 0;
    const controller = new AbortController();
    const params = batchMode ? { batchId, path: requestedPath } : { sshSessionId, path: requestedPath, preview: "1" };
    getJson("global/files", params, controller.signal).then((data) => {
      if (!controller.signal.aborted) setFilesData({ ...data, mode: filesMode, batchId, sshSessionId, requestedPath });
    }).catch((error) => {
      if (!controller.signal.aborted) setPreviewError(errText(error));
    });
    return () => controller.abort();
  }, [bridgeInfo.phase, filesMode, effectiveBatchId, resolvedSshId, batchFilePath, remotePreviewPath, filesRev, manualRefresh]);
  (0, import_react4.useEffect)(() => {
    if (bridgeInfo.phase !== "ready" || !resolvedSshId) {
      setTransfersState({ sshSessionId: "", items: [], loaded: false, error: "" });
      setTransfersLoading(false);
      setTransfersError("");
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    const reqSshId = resolvedSshId;
    setTransfersLoading(true);
    setTransfersError("");
    setTransfersState((prev) => prev.sshSessionId === reqSshId ? prev : { sshSessionId: reqSshId, items: [], loaded: false, error: "" });
    getJson("global/transfers", { sshSessionId: reqSshId }, controller.signal).then((data) => {
      if (!active || latestSshIdRef.current !== reqSshId) return;
      if (data?.sshSessionId && data.sshSessionId !== reqSshId) return;
      const items = Array.isArray(data?.transfers) ? data.transfers.filter((item) => item && (!item.sessionId || item.sessionId === reqSshId)) : [];
      setTransfersState({ sshSessionId: reqSshId, items, loaded: true, error: "" });
      setTransfersLoading(false);
    }).catch((error) => {
      if (active && !controller.signal.aborted && latestSshIdRef.current === reqSshId) {
        const msg = errText(error);
        setTransfersError(msg);
        setTransfersState({ sshSessionId: reqSshId, items: [], loaded: false, error: msg });
        setTransfersLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [bridgeInfo.phase, resolvedSshId, transfersRev, manualRefresh]);
  (0, import_react4.useEffect)(() => {
    const reqBatchId = effectiveBatchId;
    const reqSessionId = selectedBatch?.sessionId || "";
    setTerminalState({ batchId: reqBatchId, sessionId: reqSessionId, entries: [], receipt: null });
    if (!terminalOpen || !reqBatchId) {
      setTerminalError("");
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    setTerminalError("");
    getJson("global/terminal", { batchId: reqBatchId }, controller.signal).then((data) => {
      if (!active || latestBatchIdRef.current !== reqBatchId) return;
      if (data?.batchId && data.batchId !== reqBatchId) return;
      setTerminalState({
        batchId: reqBatchId,
        sessionId: reqSessionId,
        entries: Array.isArray(data?.entries) ? data.entries : [],
        receipt: data?.receipt ?? null
      });
    }).catch((error) => {
      if (active && !controller.signal.aborted && latestBatchIdRef.current === reqBatchId) {
        setTerminalState({ batchId: reqBatchId, sessionId: reqSessionId, entries: [], receipt: null });
        setTerminalError(errText(error));
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [terminalOpen, effectiveBatchId, selectedBatch?.sessionId, filesRev, manualRefresh]);
  async function runSshAction(payload, { successText = "", closeModalOnSuccess = false } = {}) {
    const actionOwnerSshId = payload.sshSessionId ? null : latestSshIdRef.current;
    const schedulerChange = ["set-scheduler", "redetect-scheduler"].includes(payload.action);
    if (schedulerChange) {
      schedulerRequestRef.current++;
      if (latestSshIdRef.current === payload.sshSessionId) {
        setClusterJobsState((previous) => ({ ...previous, jobs: [], processes: [], loaded: false, jobsError: "" }));
        jobLogAbortRef.current?.abort();
        jobLogReqSeqRef.current++;
        setClusterJobLog((previous) => ({ ...previous, sshSessionId: "", data: null, loading: false }));
      }
    }
    setSshBusy(true);
    setSshNotice(null);
    setSshError("");
    sshActionControllerRef.current?.abort();
    const controller = new AbortController();
    sshActionControllerRef.current = controller;
    try {
      const { ok, status, data } = await postRawJson("global/ssh", payload, controller.signal);
      if (controller.signal.aborted || !mountedRef.current || actionOwnerSshId !== null && latestSshIdRef.current !== actionOwnerSshId) return null;
      if (status === 428 && data?.code === "HOST_FINGERPRINT_REQUIRED" || status === 409 && data?.code === "HOST_FINGERPRINT_MISMATCH") {
        setHostKeyPrompt({
          mismatch: data.code === "HOST_FINGERPRINT_MISMATCH",
          fingerprint: data.actual || data.fingerprint || "",
          expected: data.expected || "",
          error: data.error || "\u9700\u8981\u786E\u8BA4 SSH \u4E3B\u673A\u6307\u7EB9\u3002",
          payload
        });
        return null;
      }
      if (!ok) throw new Error(data?.error || "SSH \u64CD\u4F5C\u5931\u8D25");
      if (schedulerChange) {
        schedulerRequestRef.current++;
        if (Array.isArray(data.sessions)) setSshData((previous) => ({ ...previous, sessions: data.sessions }));
      }
      if (data?.session?.sessionId) {
        researchStore.setSelectedSshSession(data.session.sessionId);
        if (data.session.home) {
          setRemotePath(data.session.home);
          setRemotePathDraft(data.session.home);
        }
      }
      if (data?.disconnected && shared.selectedSshSessionId === data.disconnected) {
        researchStore.setSelectedSshSession("");
      }
      const msg = successText || "SSH \u64CD\u4F5C\u5DF2\u5B8C\u6210\u3002";
      setSshNotice({ tone: "ok", message: msg });
      onShowToast("ok", msg);
      if (closeModalOnSuccess) researchStore.setSshModalOpen(false);
      researchStore.bumpRevision({ topic: "ssh" });
      return data;
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current || actionOwnerSshId !== null && latestSshIdRef.current !== actionOwnerSshId) return null;
      const msg = errText(error);
      if (schedulerChange) {
        schedulerRequestRef.current++;
        researchStore.bumpRevision({ topic: "ssh" });
      }
      setSshError(msg);
      if (schedulerChange || !shared.sshModalOpen) onShowToast("error", msg);
      return null;
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setSshBusy(false);
    }
  }
  async function handleAcceptHostKey() {
    if (!hostKeyPrompt) return;
    const orig = hostKeyPrompt.payload || {};
    const acceptPayload = {
      action: "accept-host-key",
      fingerprint: hostKeyPrompt.fingerprint,
      ...orig.profileId ? { profileId: orig.profileId } : {},
      ...orig.host ? { host: orig.host } : {},
      ...orig.port ? { port: Number(orig.port) || 22 } : {},
      ...orig.username ? { username: orig.username } : {},
      ...orig.password ? { password: orig.password } : {},
      ...orig.verificationCode ? { verificationCode: orig.verificationCode } : {},
      ...orig.totpSecret ? { totpSecret: orig.totpSecret } : {},
      ...orig.saveProfile !== void 0 ? { saveProfile: orig.saveProfile } : {},
      ...orig.name ? { name: orig.name } : {},
      ...orig.group ? { group: orig.group } : {},
      ...orig.defaultRemotePath ? { defaultRemotePath: orig.defaultRemotePath } : {},
      connect: orig.action !== "test"
    };
    setHostKeyPrompt(null);
    const result = await runSshAction(acceptPayload, {
      successText: orig.action === "test" ? "\u5DF2\u9A8C\u8BC1\u4E3B\u673A\u6307\u7EB9\uFF0C\u8FDE\u63A5\u6D4B\u8BD5\u901A\u8FC7\u3002" : "\u4E3B\u673A\u6307\u7EB9\u5DF2\u4FE1\u4EFB\u5E76\u5EFA\u7ACB\u96C6\u7FA4\u8FDE\u63A5\u3002",
      closeModalOnSuccess: orig.action !== "test"
    });
    if (result?.accepted && orig.action === "test" && !orig.profileId) {
      trustedTestHost.current = {
        host: String(orig.host).toLowerCase(),
        port: Number(orig.port) || 22,
        username: orig.username,
        fingerprint: hostKeyPrompt.fingerprint
      };
    }
  }
  function buildAdhocPayload(action) {
    const host = profileForm.host.trim();
    const username = profileForm.username.trim();
    const portNum = Number(profileForm.port) || 22;
    const trimmedName = profileForm.name.trim();
    const trimmedGroup = profileForm.group.trim();
    const trimmedDir = profileForm.defaultRemotePath.trim();
    if (action === "save-profile") {
      return {
        action: "save-profile",
        profile: {
          ...profileForm.profileId ? { id: profileForm.profileId } : {},
          name: trimmedName || `${username}@${host}`,
          group: trimmedGroup || void 0,
          host,
          port: portNum,
          username,
          ...profileForm.password ? { password: profileForm.password } : {},
          ...profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {},
          ...trimmedDir ? { defaultRemotePath: trimmedDir } : {}
        }
      };
    }
    const canonicalProfileId = `${host.toLowerCase()}:${portNum}:${username}`;
    const savedMatch = profileForm.profileId ? sshProfiles.find((item) => item.id === profileForm.profileId) : null;
    const reuseSavedProfile = Boolean(
      profileForm.profileId && (profileForm.profileId === canonicalProfileId || savedMatch && String(savedMatch.host || "").toLowerCase() === host.toLowerCase() && (Number(savedMatch.port) || 22) === portNum && savedMatch.username === username)
    );
    if (reuseSavedProfile) {
      return {
        action,
        profileId: profileForm.profileId,
        ...trimmedName ? { name: trimmedName } : {},
        ...trimmedGroup ? { group: trimmedGroup } : {},
        ...trimmedDir ? { defaultRemotePath: trimmedDir } : {},
        ...profileForm.password ? { password: profileForm.password } : {},
        ...profileForm.verificationCode.trim() ? { verificationCode: profileForm.verificationCode.trim() } : {},
        ...profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {}
      };
    }
    const trusted = trustedTestHost.current;
    return {
      action,
      host,
      port: portNum,
      username,
      password: profileForm.password,
      ...trusted && trusted.host === host.toLowerCase() && trusted.port === portNum && trusted.username === username ? { expectedFingerprint: trusted.fingerprint } : {},
      ...profileForm.verificationCode.trim() ? { verificationCode: profileForm.verificationCode.trim() } : {},
      ...profileForm.totpSecret ? { totpSecret: profileForm.totpSecret } : {},
      ...action === "connect" && profileForm.saveProfile ? {
        saveProfile: true,
        name: trimmedName || void 0,
        group: trimmedGroup || void 0,
        ...trimmedDir ? { defaultRemotePath: trimmedDir } : {}
      } : {}
    };
  }
  async function handleClusterDropdownChange(value) {
    if (!value) return;
    if (value.startsWith("session:")) {
      const sid = value.slice("session:".length);
      const sess = allSshSessions.find((s) => s.sessionId === sid);
      researchStore.setSelectedSshSession(sid);
      setFilesMode("remote");
      if (sess?.home) {
        setRemotePath(sess.home);
        setRemotePathDraft(sess.home);
      }
      return;
    }
    if (value.startsWith("profile:")) {
      const pid = value.slice("profile:".length);
      const profile = sshProfiles.find((p) => p.id === pid);
      if (!profile) return;
      if (!profile.hasSavedPassword) {
        setProfileForm({
          ...EMPTY_PROFILE_FORM,
          profileId: profile.id,
          name: profile.name || "",
          group: profile.group || "",
          host: profile.host || "",
          port: String(profile.port || 22),
          username: profile.username || "",
          defaultRemotePath: profile.defaultRemotePath || ""
        });
        setShowAddForm(true);
        researchStore.setSshModalOpen(true);
        return;
      }
      const ready = await ensureBackendNow();
      if (!ready) return;
      const result = await runSshAction(
        { action: "connect", profileId: profile.id },
        { successText: `\u5DF2\u8FDE\u63A5\u5230 ${profile.name || profile.host}` }
      );
      if (result) setFilesMode("remote");
    }
  }
  async function handleInspectClusterJobLog(job, mode = "tail") {
    const jobId = String(job?.jobId || "");
    const reqSshId = resolvedSshId;
    if (!jobId || !reqSshId || !jobsReadyForSession || clusterJobsState.sshSessionId !== reqSshId || latestSshIdRef.current !== reqSshId) {
      return;
    }
    const jobBelongsToCurrentSession = jobs.some((item) => String(item?.jobId || "") === jobId) || activeClusterJobLog && activeClusterJobLog.sshSessionId === reqSshId && activeClusterJobLog.jobId === jobId;
    if (!jobBelongsToCurrentSession) return;
    jobLogAbortRef.current?.abort();
    const controller = new AbortController();
    jobLogAbortRef.current = controller;
    const reqSeq = ++jobLogReqSeqRef.current;
    setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || "", mode, loading: true, error: "", data: null });
    try {
      const data = await onFetchJobLog({ jobId, mode, sshSessionId: reqSshId, signal: controller.signal });
      if (jobLogReqSeqRef.current !== reqSeq || controller.signal.aborted || latestSshIdRef.current !== reqSshId) {
        return;
      }
      if (data?.sshSessionId && data.sshSessionId !== reqSshId || data?.jobId && String(data.jobId) !== jobId) {
        return;
      }
      setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || "", mode, loading: false, error: "", data });
    } catch (error) {
      if (jobLogReqSeqRef.current !== reqSeq || controller.signal.aborted || latestSshIdRef.current !== reqSshId) {
        return;
      }
      setClusterJobLog({ sshSessionId: reqSshId, jobId, jobName: job?.name || "", mode, loading: false, error: errText(error), data: null });
    }
  }
  async function handlePickLocalDirectory() {
    setLocalBusy(true);
    setLocalError("");
    try {
      const res = await postJson("global/local-files", { action: "pickDirectory" });
      if (!mountedRef.current) return;
      if (!res?.cancelled && res?.path) {
        setLocalViewMode("list");
        setLocalDir(res.path);
        setLocalDirDraft(res.path);
        setSelectedLocalEntry(null);
        researchStore.bumpRevision({ topic: "files" });
        onShowToast("ok", `\u5DF2\u6388\u6743\u5E76\u6253\u5F00\u672C\u5730\u76EE\u5F55\uFF1A${res.path}`);
      }
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast("error", `\u9009\u62E9\u672C\u5730\u76EE\u5F55\u5931\u8D25\uFF1A${errText(error)}`);
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }
  async function handleLocalPreview(entry) {
    if (!entry?.path) return;
    localPreviewControllerRef.current?.abort();
    const controller = new AbortController();
    localPreviewControllerRef.current = controller;
    setLocalBusy(true);
    setLocalError("");
    try {
      const data = await getJson("global/local-files", { mode: "preview", path: entry.path, ensure: "true" }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      setLocalPreview(data?.preview || null);
      setPreviewSource("local");
      setTerminalOpen(false);
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      setLocalError(errText(error));
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setLocalBusy(false);
    }
  }
  async function handleLocalInlineSubmit(event) {
    event.preventDefault();
    if (!localInlineOp) return;
    const nameVal = localInlineOp.draft.trim();
    if (!nameVal) return;
    setLocalBusy(true);
    setLocalError("");
    try {
      const currentDir = localData?.dir || localDir || "";
      if (localInlineOp.kind === "mkdir") {
        await postJson("global/local-files", { action: "mkdir", parentDir: currentDir, name: nameVal });
        if (!mountedRef.current) return;
        onShowToast("ok", `\u5DF2\u521B\u5EFA\u672C\u5730\u76EE\u5F55\uFF1A${nameVal}`);
      } else if (localInlineOp.kind === "rename" && localInlineOp.targetPath) {
        const parent = parentLocalPath(localInlineOp.targetPath);
        const to = joinLocalPath(parent, nameVal);
        await postJson("global/local-files", { action: "rename", from: localInlineOp.targetPath, to });
        if (!mountedRef.current) return;
        onShowToast("ok", `\u5DF2\u91CD\u547D\u540D\u4E3A\uFF1A${nameVal}`);
      }
      if (!mountedRef.current) return;
      setLocalInlineOp(null);
      researchStore.bumpRevision({ topic: "files" });
    } catch (error) {
      if (!mountedRef.current) return;
      setLocalError(errText(error));
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }
  async function handleRestoreTrash(id) {
    setLocalBusy(true);
    setLocalError("");
    try {
      const res = await postJson("global/local-files", { action: "restoreTrash", id });
      if (!mountedRef.current) return;
      onShowToast("ok", `\u5DF2\u8FD8\u539F\u5230\u672C\u5730\u8DEF\u5F84\uFF1A${res?.path || "\u539F\u4F4D\u7F6E"}`);
      researchStore.bumpRevision({ topic: "files" });
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast("error", `\u8FD8\u539F\u5931\u8D25\uFF1A${errText(error)}`);
    } finally {
      if (mountedRef.current) setLocalBusy(false);
    }
  }
  async function handleRemoteInlineSubmit(event) {
    event.preventDefault();
    if (!remoteInlineOp || !resolvedSshId) return;
    const nameVal = remoteInlineOp.draft.trim();
    if (!nameVal) return;
    setFilesError("");
    try {
      const currentRemote = remoteListing?.path || filesData?.path || remotePath || "/";
      if (remoteInlineOp.kind === "mkdir") {
        await postJson("global/remote-files", { action: "mkdir", sshSessionId: resolvedSshId, parentPath: currentRemote, name: nameVal });
        if (!mountedRef.current) return;
        onShowToast("ok", `\u5DF2\u521B\u5EFA\u8FDC\u7AEF\u76EE\u5F55\uFF1A${nameVal}`);
      } else if (remoteInlineOp.kind === "rename" && remoteInlineOp.targetPath) {
        const parent = parentRemotePath(remoteInlineOp.targetPath);
        const to = joinRemotePath(parent, nameVal);
        await postJson("global/remote-files", { action: "rename", sshSessionId: resolvedSshId, from: remoteInlineOp.targetPath, to });
        if (!mountedRef.current) return;
        onShowToast("ok", `\u5DF2\u5C06\u8FDC\u7AEF\u6761\u76EE\u91CD\u547D\u540D\u4E3A\uFF1A${nameVal}`);
      }
      if (!mountedRef.current) return;
      setRemoteInlineOp(null);
      researchStore.bumpRevision({ topic: "files" });
    } catch (error) {
      if (!mountedRef.current) return;
      setFilesError(errText(error));
    }
  }
  async function requestTransferWithPreflight({ direction, localPath, remotePath: remotePath2, fileName, totalBytes }) {
    const reqSshId = resolvedSshId;
    if (!reqSshId || !localPath || !remotePath2) return;
    const reqSeq = ++preflightSeqRef.current;
    const fallbackCluster = {
      sshSessionId: reqSshId,
      host: selectedSession?.host || "",
      port: Number(selectedSession?.port) || 22,
      username: selectedSession?.username || "",
      hostKeyFingerprint: selectedSession?.hostKeyFingerprint || ""
    };
    preflightControllerRef.current?.abort();
    const controller = new AbortController();
    preflightControllerRef.current = controller;
    setTransferBusy(true);
    setTransfersError("");
    try {
      const preflight = await postJson("global/transfers", {
        action: "preflight",
        direction,
        sshSessionId: reqSshId,
        localPath,
        remotePath: remotePath2
      }, controller.signal);
      if (preflightSeqRef.current !== reqSeq || latestSshIdRef.current !== reqSshId) return;
      if (controller.signal.aborted || !mountedRef.current) return;
      setTransferConfirmModal({
        direction,
        sshSessionId: preflight?.sshSessionId || reqSshId,
        profileId: selectedSession?.profileId || "",
        localPath: preflight?.localPath || localPath,
        remotePath: preflight?.remotePath || remotePath2,
        totalBytes,
        fileName,
        cluster: {
          ...fallbackCluster,
          ...preflight?.cluster && typeof preflight.cluster === "object" ? preflight.cluster : {}
        },
        exists: Boolean(preflight?.exists),
        existingEntry: preflight?.existingEntry || null,
        suggestedRenamePath: preflight?.suggestedRenamePath || null,
        conflictPolicy: "skip",
        // ALWAYS default to preserve existing target!
        busy: false
      });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && preflightSeqRef.current === reqSeq && latestSshIdRef.current === reqSshId) {
        onShowToast("error", `\u4F20\u8F93\u9884\u68C0\u5931\u8D25\uFF1A${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted && preflightSeqRef.current === reqSeq) {
        setTransferBusy(false);
      }
    }
  }
  async function handleEnqueueUpload() {
    if (!resolvedSshId || !selectedLocalEntry?.path) return;
    const targetDir = remoteListing?.path || filesData?.path || remotePath || selectedSession?.home || "/";
    const fileName = selectedLocalEntry.name || selectedLocalEntry.path.split(/[\\/]/).at(-1);
    const remoteTarget = joinRemotePath(targetDir, fileName);
    await requestTransferWithPreflight({
      direction: "upload",
      localPath: selectedLocalEntry.path,
      remotePath: remoteTarget,
      fileName,
      totalBytes: Number.isFinite(selectedLocalEntry.size) ? selectedLocalEntry.size : void 0
    });
  }
  async function listLocalDirEntries(dirPath) {
    const data = await getJson("global/local-files", { mode: "list", dir: dirPath });
    return Array.isArray(data?.entries) ? data.entries : [];
  }
  async function handleEnqueueUploadFolder() {
    const reqSshId = resolvedSshId;
    const startDir = localData?.dir || localDir;
    if (!reqSshId || !startDir) {
      onShowToast("error", "\u8BF7\u5148\u5728\u5DE6\u4FA7\u9009\u62E9\u8981\u4E0A\u4F20\u7684\u672C\u5730\u6587\u4EF6\u5939\u3002");
      return;
    }
    const targetDir = remoteListing?.path || filesData?.path || remotePath || selectedSession?.home || "/";
    const baseName = String(startDir).split(/[\\/]/).filter(Boolean).at(-1) || "folder";
    const remoteBase = joinRemotePath(targetDir, baseName);
    const MAX_FILES = 500;
    const MAX_DEPTH = 8;
    let enqueued = 0;
    let failed = 0;
    let seen = 0;
    setTransferBusy(true);
    setTransfersError("");
    const walk = async (dirPath, rel, depth) => {
      if (depth > MAX_DEPTH) return;
      const entries = await listLocalDirEntries(dirPath);
      for (const entry of entries) {
        if (seen >= MAX_FILES) return;
        const isDir = entry?.kind === "directory" || entry?.type === "directory";
        const name2 = entry?.name || String(entry?.path || "").split(/[\\/]/).at(-1);
        if (!name2) continue;
        const childRel = rel ? rel + "/" + name2 : name2;
        if (isDir) {
          await walk(entry.path, childRel, depth + 1);
        } else {
          seen += 1;
          try {
            await postJson("global/transfers", {
              action: "upload",
              sshSessionId: reqSshId,
              ...selectedSession?.profileId ? { profileId: selectedSession.profileId } : {},
              localPath: entry.path,
              remotePath: joinRemotePath(remoteBase, childRel),
              conflictPolicy: "skip",
              ...Number.isFinite(entry.size) ? { totalBytes: entry.size } : {}
            });
            enqueued += 1;
          } catch {
            failed += 1;
          }
          if (mountedRef.current && seen % 10 === 0) onShowToast("ok", `\u6587\u4EF6\u5939\u4E0A\u4F20\uFF1A\u5DF2\u5165\u961F ${enqueued}/${seen}`);
        }
      }
    };
    try {
      await walk(startDir, "", 0);
    } catch (error) {
      if (mountedRef.current) setTransfersError(errText(error));
    } finally {
      if (mountedRef.current) {
        setTransferBusy(false);
        researchStore.bumpRevision({ topic: "transfers" });
        if (failed > 0) onShowToast("error", `\u6587\u4EF6\u5939\u4E0A\u4F20\uFF1A\u5165\u961F ${enqueued} \u4E2A\uFF0C\u5931\u8D25 ${failed} \u4E2A\uFF08\u4E0A\u9650 ${MAX_FILES}\uFF09`);
        else onShowToast("ok", `\u6587\u4EF6\u5939\u4E0A\u4F20\uFF1A\u5DF2\u5165\u961F ${enqueued} \u4E2A\u6587\u4EF6 \u2192 ${remoteBase}`);
      }
    }
  }
  async function handleEnqueueDownload() {
    if (!resolvedSshId || !selectedRemoteEntry?.path) return;
    const targetLocalDir = localData?.dir || localDir || localData?.defaultRoot || "";
    if (!targetLocalDir) {
      onShowToast("error", "\u8BF7\u5148\u5728\u5DE6\u4FA7\u672C\u5730\u5DE5\u4F5C\u533A\u9009\u62E9\u76EE\u6807\u76EE\u5F55\u3002");
      return;
    }
    const fileName = selectedRemoteEntry.name || selectedRemoteEntry.path.split("/").at(-1);
    const localTarget = joinLocalPath(targetLocalDir, fileName);
    await requestTransferWithPreflight({
      direction: "download",
      localPath: localTarget,
      remotePath: selectedRemoteEntry.path,
      fileName,
      totalBytes: Number.isFinite(selectedRemoteEntry.size) ? selectedRemoteEntry.size : void 0
    });
  }
  async function handleConfirmTransfer() {
    const modal = transferConfirmModal;
    if (!modal || modal.busy) return;
    if (!modal.sshSessionId || latestSshIdRef.current !== modal.sshSessionId) {
      setTransferConfirmModal(null);
      return;
    }
    const policy = ["skip", "rename", "overwrite"].includes(modal.conflictPolicy) ? modal.conflictPolicy : "skip";
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferConfirmModal((prev) => prev ? { ...prev, busy: true } : null);
    setTransferBusy(true);
    setTransfersError("");
    try {
      const res = await postJson("global/transfers", {
        action: modal.direction,
        sshSessionId: modal.sshSessionId,
        ...modal.profileId ? { profileId: modal.profileId } : {},
        localPath: modal.localPath,
        remotePath: modal.remotePath,
        conflictPolicy: policy,
        ...policy === "overwrite" ? { confirmOverwrite: true } : {},
        ...Number.isFinite(modal.totalBytes) ? { totalBytes: modal.totalBytes } : {}
      }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      const finalTarget = modal.direction === "upload" ? res?.transfer?.remotePath || modal.remotePath : res?.transfer?.localPath || modal.localPath;
      const verb = modal.direction === "upload" ? "\u4E0A\u4F20" : "\u4E0B\u8F7D";
      setTransferConfirmModal(null);
      onShowToast("ok", `\u5DF2\u52A0\u5165${verb}\u961F\u5217\uFF1A${modal.fileName} \u2192 ${finalTarget}`);
      researchStore.bumpRevision({ topic: "transfers" });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current) {
        setTransferConfirmModal((prev) => prev ? { ...prev, busy: false } : null);
        onShowToast("error", `\u53D1\u8D77${modal.direction === "upload" ? "\u4E0A\u4F20" : "\u4E0B\u8F7D"}\u5931\u8D25\uFF1A${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }
  async function handleTransferControl(action, taskOrId = null) {
    const reqSshId = resolvedSshId;
    if (!reqSshId || !transfersReadyForSession || transfersState.sshSessionId !== reqSshId || latestSshIdRef.current !== reqSshId) {
      return;
    }
    let payload;
    if (action === "clearCompleted") {
      const completedIds = transfers.filter((item) => item && ["completed", "cancelled"].includes(item.state) && (!item.sessionId || item.sessionId === reqSshId)).map((item) => item.id).filter(Boolean);
      if (completedIds.length === 0) return;
      payload = {
        action: "clearCompleted",
        sshSessionId: reqSshId,
        transferIds: completedIds
      };
    } else {
      const targetId = typeof taskOrId === "string" ? taskOrId : taskOrId?.id;
      if (!targetId) return;
      const ownedTask = transfers.find((item) => item && item.id === targetId);
      if (!ownedTask || ownedTask.sessionId && ownedTask.sessionId !== reqSshId) return;
      payload = {
        action,
        sshSessionId: reqSshId,
        transferId: ownedTask.id
      };
    }
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    try {
      await postJson("global/transfers", payload, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      if (latestSshIdRef.current !== reqSshId) return;
      researchStore.bumpRevision({ topic: "transfers" });
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && latestSshIdRef.current === reqSshId) {
        onShowToast("error", `\u4F20\u8F93\u64CD\u4F5C\u5931\u8D25\uFF1A${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }
  async function handleTransferBatch(batchAction) {
    const reqSshId = resolvedSshId;
    if (!reqSshId || !transfersReadyForSession || transferBusy || transferBatchLabel || transfersState.sshSessionId !== reqSshId || latestSshIdRef.current !== reqSshId) {
      return;
    }
    if (batchAction === "clearCompleted") {
      await handleTransferControl("clearCompleted");
      return;
    }
    const action = batchAction === "retryAll" ? "retry" : "cancel";
    const targets = transfers.filter((task) => task && task.id && (!task.sessionId || task.sessionId === reqSshId) && (action === "retry" ? ["failed", "cancelled"].includes(task.state) : ["queued", "running", "paused", "retrying"].includes(task.state)));
    if (targets.length === 0) return;
    const label = action === "retry" ? "\u5168\u90E8\u91CD\u8BD5" : "\u5168\u90E8\u53D6\u6D88";
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    setTransferBatchLabel(`${label} 0/${targets.length}`);
    setTransfersError("");
    let done = 0;
    let failed = 0;
    let firstError = "";
    try {
      for (let index = 0; index < targets.length; index += 1) {
        if (controller.signal.aborted || !mountedRef.current) break;
        if (latestSshIdRef.current !== reqSshId) break;
        try {
          await postJson("global/transfers", {
            action,
            sshSessionId: reqSshId,
            transferId: targets[index].id
          }, controller.signal);
          done += 1;
        } catch (error) {
          failed += 1;
          if (!firstError) firstError = errText(error);
        }
        if (mountedRef.current && !controller.signal.aborted) {
          setTransferBatchLabel(`${label} ${index + 1}/${targets.length}`);
        }
      }
    } finally {
      if (mountedRef.current) {
        setTransferBusy(false);
        setTransferBatchLabel("");
      }
    }
    if (!mountedRef.current || controller.signal.aborted) return;
    if (done > 0) researchStore.bumpRevision({ topic: "transfers" });
    if (failed > 0) {
      onShowToast("error", `${label}\uFF1A\u6210\u529F ${done} \u9879\uFF0C\u5931\u8D25 ${failed} \u9879${firstError ? `\uFF08${firstError}\uFF09` : ""}`);
    } else {
      onShowToast("ok", `${label}\uFF1A\u5DF2\u5904\u7406 ${done} \u9879\u4F20\u8F93\u4EFB\u52A1\u3002`);
    }
  }
  async function handleTransferConflictResolve(task, resolution) {
    const reqSshId = resolvedSshId;
    if (!task || !task.id || !reqSshId || !transfersReadyForSession || transferBusy) return;
    if (transfersState.sshSessionId !== reqSshId || latestSshIdRef.current !== reqSshId) return;
    if (task.sessionId && task.sessionId !== reqSshId) return;
    const active = ["queued", "running", "paused", "retrying"].includes(task.state);
    transferActionControllerRef.current?.abort();
    const controller = new AbortController();
    transferActionControllerRef.current = controller;
    setTransferBusy(true);
    setTransfersError("");
    try {
      if (resolution === "skip") {
        if (active) {
          await postJson("global/transfers", {
            action: "cancel",
            sshSessionId: reqSshId,
            transferId: task.id
          }, controller.signal);
          if (controller.signal.aborted || !mountedRef.current) return;
          researchStore.bumpRevision({ topic: "transfers" });
          onShowToast("ok", "\u5DF2\u8DF3\u8FC7\u8BE5\u4F20\u8F93\uFF1A\u76EE\u6807\u4F4D\u7F6E\u7684\u539F\u6587\u4EF6\u4FDD\u6301\u4E0D\u53D8\u3002");
        } else if (["failed", "cancelled"].includes(task.state)) {
          await postJson("global/transfers", {
            action: "remove",
            sshSessionId: reqSshId,
            transferId: task.id
          }, controller.signal);
          if (controller.signal.aborted || !mountedRef.current) return;
          researchStore.bumpRevision({ topic: "transfers" });
          onShowToast("ok", "\u5DF2\u4FDD\u7559\u76EE\u6807\u4F4D\u7F6E\u7684\u539F\u6587\u4EF6\uFF0C\u5E76\u6E05\u7406\u8FD9\u6761\u51B2\u7A81\u4EFB\u52A1\u8BB0\u5F55\u3002");
        } else {
          onShowToast("ok", "\u5DF2\u4FDD\u7559\u76EE\u6807\u4F4D\u7F6E\u7684\u539F\u6587\u4EF6\uFF0C\u672A\u8986\u76D6\u4EFB\u4F55\u5185\u5BB9\u3002");
        }
        return;
      }
      const direction = task.direction === "upload" ? "upload" : task.direction === "download" ? "download" : "";
      if (!direction || !task.localPath || !task.remotePath) {
        onShowToast("error", "\u8BE5\u4EFB\u52A1\u7F3A\u5C11\u53EF\u91CD\u65B0\u53D1\u8D77\u7684\u8DEF\u5F84\u4FE1\u606F\uFF0C\u65E0\u6CD5\u6267\u884C\u8986\u76D6\uFF1B\u8BF7\u5148\u79FB\u9664\u8BB0\u5F55\u540E\u91CD\u65B0\u53D1\u8D77\u4F20\u8F93\u3002");
        return;
      }
      if (active) {
        try {
          await postJson("global/transfers", {
            action: "cancel",
            sshSessionId: reqSshId,
            transferId: task.id
          }, controller.signal);
        } catch {
        }
      }
      const totalBytes = Number(task.totalBytes);
      await postJson("global/transfers", {
        action: direction,
        sshSessionId: reqSshId,
        localPath: task.localPath,
        remotePath: task.remotePath,
        conflictPolicy: "overwrite",
        confirmOverwrite: true,
        ...Number.isFinite(totalBytes) && totalBytes > 0 ? { totalBytes } : {}
      }, controller.signal);
      if (controller.signal.aborted || !mountedRef.current) return;
      researchStore.bumpRevision({ topic: "transfers" });
      const nameHint = String(direction === "upload" ? task.localPath : task.remotePath || "").split(/[\\/]/).at(-1) || task.id;
      onShowToast("ok", `\u5DF2\u6309\u300C\u8986\u76D6\u300D\u7B56\u7565\u91CD\u65B0\u53D1\u8D77${direction === "upload" ? "\u4E0A\u4F20" : "\u4E0B\u8F7D"}\uFF1A${nameHint}`);
    } catch (error) {
      if (!controller.signal.aborted && mountedRef.current && latestSshIdRef.current === reqSshId) {
        onShowToast("error", `\u51B2\u7A81\u5904\u7406\u5931\u8D25\uFF1A${errText(error)}`);
      }
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setTransferBusy(false);
    }
  }
  const jobsReadyForSession = Boolean(
    resolvedSshId && !sshLoading && clusterJobsState.loaded && clusterJobsState.sshSessionId === resolvedSshId
  );
  const jobs = jobsReadyForSession ? clusterJobsState.jobs : [];
  const processes = jobsReadyForSession ? clusterJobsState.processes : [];
  const jobsError = resolvedSshId && clusterJobsState.sshSessionId === resolvedSshId ? clusterJobsState.jobsError : "";
  const activeClusterJobLog = resolvedSshId && clusterJobLog.jobId && clusterJobLog.sshSessionId === resolvedSshId ? clusterJobLog : null;
  const jobLogText = activeClusterJobLog?.data?.output || activeClusterJobLog?.data?.log || "";
  const connectedKeys = new Set(
    allSshSessions.map((s) => `${String(s.host || "").toLowerCase()}:${Number(s.port) || 22}:${s.username}`)
  );
  const unconnectedProfiles = sshProfiles.filter(
    (p) => !connectedKeys.has(`${String(p.host || "").toLowerCase()}:${Number(p.port) || 22}:${p.username}`)
  );
  const drives = Array.isArray(localData?.drives) ? localData.drives : Array.isArray(localTrashData?.drives) ? localTrashData.drives : [];
  const localEntries = sortFileEntries(Array.isArray(localData?.entries) ? localData.entries : []);
  const localFileQuery = localFileSearch.trim().toLowerCase();
  const visibleLocalEntries = localFileQuery ? localEntries.filter((entry) => String(entry?.name || "").toLowerCase().includes(localFileQuery) || String(entry?.path || "").toLowerCase().includes(localFileQuery)) : localEntries;
  const trashEntries = Array.isArray(localTrashData?.trash) ? localTrashData.trash : [];
  const currentLocalDir = localData?.dir || localDir || localData?.defaultRoot || "";
  const fallbackBatchScopeFiles = (Array.isArray(selectedBatch?.steps) ? selectedBatch.steps : []).flatMap((step) => (Array.isArray(step?.plan?.outputScope) ? step.plan.outputScope : []).map((file) => ({ path: file, step: step.id || "" })));
  const batchFiles = batchListing?.batchId === effectiveBatchId && batchListing.files.length ? batchListing.files : fallbackBatchScopeFiles;
  const currentListing = remoteListing?.sshSessionId === resolvedSshId ? remoteListing : null;
  const remoteEntries = sortFileEntries(Array.isArray(currentListing?.entries) ? currentListing.entries : []);
  const remoteFileQuery = remoteFileSearch.trim().toLowerCase();
  const visibleRemoteEntries = remoteFileQuery ? remoteEntries.filter((entry) => String(entry?.name || "").toLowerCase().includes(remoteFileQuery) || String(entry?.path || "").toLowerCase().includes(remoteFileQuery)) : remoteEntries;
  const currentRemoteDir = currentListing?.path || remotePath || "/";
  (0, import_react4.useEffect)(() => setListLimit(LIST_PAGE_SIZE), [resolvedSshId, currentLocalDir, currentRemoteDir, filesMode, effectiveBatchId]);
  const remoteHome = currentListing?.home || selectedSession?.home || "/";
  const remoteOrBatchPreview = filesMode === "batch" ? batchFilePath && filesData?.mode === "batch" && filesData.batchId === effectiveBatchId && filesData.requestedPath === batchFilePath ? filesData.preview || null : null : remotePreviewPath && filesData?.mode === "remote" && filesData.sshSessionId === resolvedSshId && filesData.requestedPath === remotePreviewPath ? filesData.preview || null : null;
  const showLocalPreview = previewSource === "local" && Boolean(localPreview);
  const activePreview = showLocalPreview ? localPreview : remoteOrBatchPreview || localPreview;
  const activePreviewTitle = showLocalPreview ? localPreview?.path || "\u672C\u5730\u6587\u4EF6\u9884\u89C8" : remoteOrBatchPreview ? filesMode === "batch" ? batchFilePath : remotePreviewPath : localPreview?.path || "\u6587\u4EF6\u9884\u89C8";
  const verifiedTerminalEntries = effectiveBatchId && terminalState.batchId === effectiveBatchId ? terminalState.entries : [];
  const verifiedTerminalReceipt = effectiveBatchId && terminalState.batchId === effectiveBatchId ? terminalState.receipt : null;
  const transfersReadyForSession = Boolean(
    resolvedSshId && !transfersLoading && !transfersError && transfersState.loaded && transfersState.sshSessionId === resolvedSshId
  );
  const transfers = transfersReadyForSession ? transfersState.items.filter((t) => t && (!t.sessionId || t.sessionId === resolvedSshId)) : [];
  const activeTransfers = transfers.filter((t) => ["queued", "running", "retrying"].includes(t.state));
  const pausedTransfers = transfers.filter((t) => t.state === "paused");
  const retryableTransfers = transfers.filter((t) => ["failed", "cancelled"].includes(t.state));
  const cancellableTransfers = transfers.filter((t) => ["queued", "running", "paused", "retrying"].includes(t.state));
  const completedTransfers = transfers.filter((t) => ["completed", "cancelled"].includes(t.state));
  const leadTransfer = activeTransfers[0] || pausedTransfers[0] || transfers[0] || null;
  const hasCompletedTransfers = transfersReadyForSession && transfers.some((t) => ["completed", "cancelled"].includes(t.state));
  const transferBatchBusy = transferBusy || Boolean(transferBatchLabel);
  const renderClusterStrip = () => h4(
    "div",
    { className: "bioeyes-cluster-strip", "aria-label": "\u96C6\u7FA4\u5FEB\u6377\u680F" },
    h4(
      "div",
      { className: "bioeyes-row" },
      h4("span", { className: "bioeyes-muted" }, "\u5F53\u524D\u96C6\u7FA4"),
      h4(
        "select",
        {
          value: resolvedSshId ? `session:${resolvedSshId}` : "",
          "aria-label": "\u9009\u62E9\u96C6\u7FA4",
          disabled: sshBusy || ensuringBackend,
          onChange: (e) => handleClusterDropdownChange(e.target.value)
        },
        !resolvedSshId && h4(
          "option",
          { value: "" },
          allSshSessions.length === 0 && unconnectedProfiles.length === 0 ? "\u672A\u8FDE\u63A5\u96C6\u7FA4\uFF08\u70B9\u51FB\u53F3\u4FA7\u6DFB\u52A0\uFF09" : "\u9009\u62E9\u8981\u5207\u6362\u6216\u8FDE\u63A5\u7684\u96C6\u7FA4\u2026"
        ),
        ...allSshSessions.map((sess) => h4("option", {
          key: `s-${sess.sessionId}`,
          value: `session:${sess.sessionId}`
        }, `\u25CF ${text(sess.username)}@${text(sess.host)}:${sess.port || 22}${sess.scheduler ? ` (${String(sess.scheduler).toUpperCase()})` : ""} \xB7 \u5DF2\u8FDE\u63A5`)),
        ...unconnectedProfiles.map((prof) => h4("option", {
          key: `p-${prof.id}`,
          value: `profile:${prof.id}`
        }, `\u25CB ${text(prof.name || `${prof.username}@${prof.host}`)} (${text(prof.host)} \xB7 \u672A\u8FDE\u63A5)`))
      ),
      selectedSession?.hostKeyFingerprint && h4("span", {
        className: "bioeyes-badge bioeyes-mono",
        title: selectedSession.hostKeyFingerprint
      }, `\u6307\u7EB9 ${shortHash(selectedSession.hostKeyFingerprint, 14)}\u2026`),
      h4("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: () => {
          setSshNotice(null);
          setSshError("");
          setShowAddForm(sshProfiles.length === 0);
          researchStore.setSshModalOpen(true);
        }
      }, "+ \u6DFB\u52A0/\u7BA1\u7406\u96C6\u7FA4"),
      (ensuringBackend || sshLoading) && h4(
        "span",
        { className: "bioeyes-row bioeyes-muted", role: "status" },
        h4("span", { className: "bioeyes-spinner", "aria-hidden": true }),
        ensuringBackend ? "\u6B63\u5728\u6309\u9700\u542F\u52A8\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u2026" : "\u6B63\u5728\u540C\u6B65\u96C6\u7FA4\u72B6\u6001\u2026"
      )
    ),
    h4(
      "div",
      { className: "bioeyes-row" },
      h4("button", {
        type: "button",
        className: jobsDrawerOpen ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
        "aria-expanded": jobsDrawerOpen,
        onClick: () => setJobsDrawerOpen((open) => !open)
      }, `\u8FD0\u884C\u4E2D\u4F5C\u4E1A (${jobs.length})`),
      h4("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: onRefresh
      }, "\u5237\u65B0"),
      jobs.length > listLimit && h4("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        onClick: () => setListLimit((value) => value + LIST_PAGE_SIZE)
      }, `\u663E\u793A\u66F4\u591A\u4F5C\u4E1A\uFF08${jobs.length - listLimit}\uFF09`)
    )
  );
  const renderJobsMonitorBar = () => {
    const totalCount = jobs.length;
    const runningCount = jobs.filter((job) => isRunningJobStatus(job?.status)).length;
    const recentJob = jobs[0] || null;
    const hasJobs = totalCount > 0;
    const summary = hasJobs ? `\u8FD0\u884C\u4E2D ${runningCount} / \u5171 ${totalCount}${recentJob ? ` \xB7 \u6700\u8FD1\uFF1A${rawText(recentJob.name || recentJob.jobId)} \xB7 ${humanizeJobStatus(recentJob.status)}` : ""}` : "\u6682\u65E0\u4F5C\u4E1A";
    return h4(
      "div",
      {
        className: "bioeyes-cluster-strip",
        role: "button",
        tabIndex: 0,
        "aria-label": "\u4F5C\u4E1A\u5E38\u9A7B\u76D1\u63A7\u6761",
        "aria-expanded": jobsDrawerOpen,
        style: { cursor: "pointer" },
        title: "\u70B9\u51FB\u6253\u5F00\u4F5C\u4E1A\u62BD\u5C49",
        onClick: () => setJobsDrawerOpen(true),
        onKeyDown: (event) => {
          if (event?.key === "Enter" || event?.key === " ") {
            event.preventDefault();
            setJobsDrawerOpen(true);
          }
        }
      },
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "8px" } },
        h4("span", { className: "bioeyes-muted" }, "\u4F5C\u4E1A\u76D1\u63A7"),
        jobsError ? h4("span", { role: "alert" }, text(jobsError)) : h4("span", {}, summary)
      ),
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "6px" } },
        hasJobs && h4(Badge, { tone: runningCount > 0 ? "info" : "neutral" }, `\u8FD0\u884C\u4E2D ${runningCount}`),
        hasJobs && h4(Badge, { tone: "neutral" }, `\u5171 ${totalCount}`),
        h4("span", { className: "bioeyes-muted" }, jobsDrawerOpen ? "\u62BD\u5C49\u5DF2\u5C55\u5F00" : "\u70B9\u51FB\u67E5\u770B\u4F5C\u4E1A")
      )
    );
  };
  const renderJobsDrawer = () => {
    if (!jobsDrawerOpen) return null;
    const activeScheduler = (jobsReadyForSession ? clusterJobsState.scheduler : null) || selectedSession?.scheduler || null;
    return h4(
      "div",
      { className: "bioeyes-inline-drawer", "aria-label": "\u96C6\u7FA4\u8FD0\u884C\u4E2D\u4F5C\u4E1A" },
      h4(
        "div",
        { className: "bioeyes-row-between" },
        h4(
          "div",
          { className: "bioeyes-row" },
          h4("strong", {}, "\u8FD0\u884C\u4E2D\u4F5C\u4E1A"),
          selectedSession && h4("span", { className: "bioeyes-muted" }, `${text(selectedSession.username)}@${text(selectedSession.host)}`),
          activeScheduler && h4(Badge, { tone: "info" }, String(activeScheduler).toUpperCase())
        ),
        h4(
          "div",
          { className: "bioeyes-row" },
          selectedSession && h4(
            "select",
            {
              "aria-label": "\u8C03\u5EA6\u5668\u9009\u62E9",
              value: selectedSession.schedulerMode || "auto",
              disabled: sshBusy || !jobsReadyForSession,
              onChange: (event) => {
                if (latestSshIdRef.current !== selectedSession.sessionId) return;
                const mode = event.target.value;
                void runSshAction({
                  action: mode === "auto" ? "redetect-scheduler" : "set-scheduler",
                  sshSessionId: selectedSession.sessionId,
                  mode
                }, { successText: "\u5DF2\u66F4\u65B0\u5F53\u524D\u96C6\u7FA4\u8D26\u53F7\u7684\u8C03\u5EA6\u5668\u9009\u62E9\u3002" });
              }
            },
            h4("option", { value: "auto" }, "\u81EA\u52A8\u68C0\u6D4B"),
            h4("option", { value: "lsf" }, "LSF"),
            h4("option", { value: "slurm" }, "Slurm"),
            h4("option", { value: "pbs" }, "PBS")
          ),
          selectedSession && h4("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: sshBusy || !jobsReadyForSession,
            onClick: () => runSshAction({ action: "redetect-scheduler", sshSessionId: selectedSession.sessionId }, { successText: "\u5DF2\u91CD\u65B0\u68C0\u6D4B\u8C03\u5EA6\u5668\u3002" })
          }, "\u91CD\u68C0\u8C03\u5EA6\u5668"),
          h4("button", { type: "button", className: "bioeyes-btn-compact", onClick: onRefresh }, "\u5237\u65B0\u4F5C\u4E1A"),
          h4("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setJobsDrawerOpen(false) }, "\u6536\u8D77")
        )
      ),
      !resolvedSshId && h4("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u8FDE\u63A5\u5E76\u9009\u62E9\u4E00\u4E2A\u96C6\u7FA4\u4F1A\u8BDD\u540E\uFF0C\u5373\u53EF\u67E5\u770B\u8C03\u5EA6\u5668\u5B9E\u65F6\u4F5C\u4E1A\u961F\u5217\u3002"),
      resolvedSshId && sshLoading && !jobsReadyForSession && h4("p", { role: "status", className: "bioeyes-muted", style: { margin: 0 } }, "\u6B63\u5728\u540C\u6B65\u5F53\u524D\u96C6\u7FA4\u7684\u8C03\u5EA6\u5668\u4F5C\u4E1A\u2026"),
      resolvedSshId && jobsError && h4("p", { role: "alert", style: { margin: 0 } }, text(jobsError)),
      resolvedSshId && jobsReadyForSession && !jobsError && (jobs.length === 0 ? h4("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5F53\u524D\u8C03\u5EA6\u961F\u5217\u4E2D\u6CA1\u6709\u6D3B\u52A8\u4F5C\u4E1A\u3002") : h4(
        "div",
        { className: "bioeyes-table-wrap" },
        h4(
          "table",
          { className: "bioeyes-table", "aria-label": "\u96C6\u7FA4\u4F5C\u4E1A\u5217\u8868" },
          h4("thead", {}, h4("tr", {}, h4("th", {}, "\u4F5C\u4E1A ID"), h4("th", {}, "\u540D\u79F0"), h4("th", {}, "\u72B6\u6001"), h4("th", {}, "\u961F\u5217"), h4("th", {}, "\u64CD\u4F5C"))),
          h4("tbody", {}, ...jobs.slice(0, listLimit).map((job, idx) => {
            const failed = isFailedJobStatus(job.status);
            return h4(
              "tr",
              { key: job.jobId || idx },
              h4("td", { className: "bioeyes-mono" }, rawText(job.jobId)),
              h4("td", {}, rawText(job.name)),
              h4("td", {}, h4(Badge, { tone: statusTone(job.status) }, humanizeJobStatus(job.status))),
              h4("td", {}, rawText(job.queue)),
              h4("td", {}, h4(
                "div",
                { className: "bioeyes-row" },
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: !jobsReadyForSession || activeClusterJobLog?.loading && activeClusterJobLog.jobId === String(job.jobId),
                  onClick: () => handleInspectClusterJobLog(job, "tail")
                }, "\u67E5\u770B\u65E5\u5FD7"),
                sessionId && h4("button", {
                  type: "button",
                  className: failed ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
                  disabled: requestBusy || !jobsReadyForSession,
                  onClick: () => {
                    if (!jobsReadyForSession || latestSshIdRef.current !== resolvedSshId) return;
                    return onSendToChat({
                      kind: "cluster-job",
                      title: `\u96C6\u7FA4\u4F5C\u4E1A ${rawText(job.jobId)}\uFF08${humanizeJobStatus(job.status)}\uFF09`,
                      summary: `\u4F5C\u4E1A ${rawText(job.name)} \xB7 \u961F\u5217 ${rawText(job.queue)} \xB7 \u72B6\u6001 ${humanizeJobStatus(job.status)}`,
                      content: clipUtf8([
                        `\u96C6\u7FA4\uFF1A${selectedSession ? `${selectedSession.username}@${selectedSession.host}` : "\u5F53\u524D\u96C6\u7FA4"}`,
                        `\u8C03\u5EA6\u5668\uFF1A${activeScheduler || "\u672A\u77E5"}`,
                        `\u4F5C\u4E1A ID\uFF1A${rawText(job.jobId)}`,
                        `\u4F5C\u4E1A\u540D\uFF1A${rawText(job.name)}`,
                        `\u72B6\u6001\uFF1A${humanizeJobStatus(job.status)}`,
                        `\u961F\u5217\uFF1A${rawText(job.queue)}`,
                        activeClusterJobLog?.jobId === String(job.jobId) && jobLogText ? `
--- \u4F5C\u4E1A\u65E5\u5FD7 ---
${jobLogText}` : ""
                      ].filter(Boolean).join("\n"), 1e4),
                      prompt: failed ? `\u96C6\u7FA4\u4F5C\u4E1A ${rawText(job.jobId)}\uFF08${rawText(job.name)}\uFF09\u5F02\u5E38\uFF0C\u8BF7\u534F\u52A9\u6392\u67E5\u5931\u8D25\u539F\u56E0\u4E0E\u8D44\u6E90\u914D\u7F6E\u95EE\u9898\u3002` : `\u8BF7\u67E5\u770B\u96C6\u7FA4\u4F5C\u4E1A ${rawText(job.jobId)}\uFF08${rawText(job.name)}\uFF09\u7684\u8FD0\u884C\u72B6\u6001\u4E0E\u65E5\u5FD7\u3002`
                    });
                  }
                }, failed ? "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u6392\u67E5" : "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u5206\u6790")
              ))
            );
          }))
        )
      )),
      activeClusterJobLog && h4(
        "div",
        { className: "bioeyes-card-subtle bioeyes-stack", "aria-label": "\u4F5C\u4E1A\u65E5\u5FD7\u67E5\u770B\u5668" },
        h4(
          "div",
          { className: "bioeyes-row-between" },
          h4(
            "div",
            { className: "bioeyes-row" },
            h4("strong", {}, `\u96C6\u7FA4\u4F5C\u4E1A\u65E5\u5FD7\uFF1A${rawText(activeClusterJobLog.jobId)}${activeClusterJobLog.jobName ? `\uFF08${rawText(activeClusterJobLog.jobName)}\uFF09` : ""}`),
            activeClusterJobLog.data?.scheduler && h4(Badge, { tone: "info" }, String(activeClusterJobLog.data.scheduler).toUpperCase()),
            activeClusterJobLog.data?.truncated && h4(Badge, { tone: "warn" }, "\u5DF2\u622A\u65AD")
          ),
          h4(
            "div",
            { className: "bioeyes-row" },
            h4("button", {
              type: "button",
              className: activeClusterJobLog.mode === "tail" ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
              disabled: activeClusterJobLog.loading || !jobsReadyForSession,
              onClick: () => handleInspectClusterJobLog({ jobId: activeClusterJobLog.jobId, name: activeClusterJobLog.jobName }, "tail")
            }, "\u5C3E\u90E8\u8F93\u51FA"),
            h4("button", {
              type: "button",
              className: activeClusterJobLog.mode === "detail" ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
              disabled: activeClusterJobLog.loading || !jobsReadyForSession,
              onClick: () => handleInspectClusterJobLog({ jobId: activeClusterJobLog.jobId, name: activeClusterJobLog.jobName }, "detail")
            }, "\u8C03\u5EA6\u5668\u8BE6\u60C5"),
            sessionId && jobLogText && h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              disabled: requestBusy || !jobsReadyForSession,
              onClick: () => {
                if (!activeClusterJobLog || latestSshIdRef.current !== activeClusterJobLog.sshSessionId) return;
                return onSendToChat({
                  kind: "cluster-job",
                  title: `\u4F5C\u4E1A\u65E5\u5FD7 ${activeClusterJobLog.jobId}`,
                  summary: `${activeClusterJobLog.data?.scheduler || "\u96C6\u7FA4"} ${activeClusterJobLog.mode === "detail" ? "\u4F5C\u4E1A\u8BE6\u60C5" : "\u5C3E\u90E8\u8F93\u51FA"}`,
                  content: clipUtf8(jobLogText, 1e4),
                  prompt: `\u8BF7\u5206\u6790\u96C6\u7FA4\u4F5C\u4E1A ${activeClusterJobLog.jobId} \u7684\u65E5\u5FD7\u8F93\u51FA\uFF0C\u6392\u67E5\u62A5\u9519\u6216\u8D44\u6E90\u74F6\u9888\u3002`
                });
              }
            }, "\u53D1\u9001\u65E5\u5FD7\u7ED9\u5F53\u524D\u4F1A\u8BDD"),
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              onClick: () => setClusterJobLog({ sshSessionId: "", jobId: "", jobName: "", mode: "tail", loading: false, error: "", data: null })
            }, "\u5173\u95ED")
          )
        ),
        activeClusterJobLog.data?.command && h4("div", { className: "bioeyes-muted bioeyes-mono" }, `\u67E5\u8BE2\u547D\u4EE4\uFF1A${rawText(activeClusterJobLog.data.command)}`),
        (activeClusterJobLog.error || activeClusterJobLog.data?.error) && h4("p", { role: "alert", style: { margin: 0 } }, rawText(activeClusterJobLog.error || activeClusterJobLog.data?.error)),
        activeClusterJobLog.loading && h4("p", { role: "status", style: { margin: 0 } }, "\u6B63\u5728\u8BFB\u53D6\u96C6\u7FA4\u4F5C\u4E1A\u65E5\u5FD7\u2026"),
        jobLogText && h4("pre", { className: "bioeyes-pre" }, rawText(jobLogText))
      ),
      processes.length > 0 && h4(
        "div",
        { className: "bioeyes-stack" },
        h4("strong", {}, `\u8FDC\u7AEF\u6D3B\u52A8\u8FDB\u7A0B\uFF08${processes.length}\uFF09`),
        h4(
          "div",
          { className: "bioeyes-table-wrap" },
          h4(
            "table",
            { className: "bioeyes-table", "aria-label": "\u8FDC\u7AEF\u8FDB\u7A0B\u5217\u8868" },
            h4("thead", {}, h4("tr", {}, h4("th", {}, "PID"), h4("th", {}, "\u72B6\u6001"), h4("th", {}, "\u65F6\u957F"), h4("th", {}, "CPU/MEM"), h4("th", {}, "\u547D\u4EE4"))),
            h4("tbody", {}, ...processes.slice(0, listLimit).map((proc, idx) => h4(
              "tr",
              { key: proc.pid || idx },
              h4("td", { className: "bioeyes-mono" }, rawText(proc.pid)),
              h4("td", {}, rawText(proc.stat)),
              h4("td", {}, rawText(proc.etime)),
              h4("td", { className: "bioeyes-mono" }, `${rawText(proc.cpu)} / ${rawText(proc.mem)}`),
              h4("td", { className: "bioeyes-mono" }, rawText(proc.command))
            )))
          )
        )
      )
    );
  };
  const renderLocalPane = () => h4(
    "section",
    { className: "bioeyes-files-pane", "aria-label": "\u672C\u5730\u5DE5\u4F5C\u533A" },
    h4(
      "div",
      { className: "bioeyes-row-between" },
      h4("strong", {}, "\u672C\u5730\u5DE5\u4F5C\u533A"),
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "4px" } },
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: localBusy || ensuringBackend,
          onClick: () => handlePickLocalDirectory()
        }, "\u9009\u76EE\u5F55"),
        h4("button", {
          type: "button",
          className: localViewMode === "trash" ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
          onClick: () => setLocalViewMode((m) => m === "trash" ? "list" : "trash")
        }, localViewMode === "trash" ? "\u8FD4\u56DE\u76EE\u5F55" : `\u56DE\u6536\u7AD9${trashEntries.length > 0 ? `(${trashEntries.length})` : ""}`)
      )
    ),
    localViewMode === "trash" ? h4(
      "div",
      { className: "bioeyes-files-pane-list" },
      localError && h4("p", { role: "alert", style: { margin: 0 } }, localError),
      localLoading && h4("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u8BFB\u53D6\u672C\u5730\u56DE\u6536\u7AD9\u2026"),
      !localLoading && trashEntries.length === 0 ? h4("p", { className: "bioeyes-muted" }, "\u672C\u5730\u56DE\u6536\u7AD9\u4E3A\u7A7A\u3002") : trashEntries.map((item) => h4(
        "div",
        { key: item.id, className: "bioeyes-file-row" },
        h4(
          "div",
          { className: "bioeyes-stack", style: { gap: "2px" } },
          h4("strong", { className: "bioeyes-mono" }, rawText(item.name)),
          h4("span", { className: "bioeyes-muted bioeyes-mono" }, rawText(item.originalPath)),
          item.trashedAt && h4("span", { className: "bioeyes-muted" }, formatDateTime(item.trashedAt))
        ),
        h4("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: localBusy,
          onClick: () => handleRestoreTrash(item.id)
        }, "\u4E00\u952E\u8FD8\u539F")
      ))
    ) : h4(
      import_react4.default.Fragment,
      {},
      drives.length > 0 && h4("select", {
        value: drives.find((d) => currentLocalDir.startsWith(d)) || drives[0] || "",
        "aria-label": "\u672C\u5730\u5DF2\u6388\u6743\u6839\u76EE\u5F55",
        onChange: (e) => {
          setLocalDir(e.target.value);
          setLocalDirDraft(e.target.value);
          setSelectedLocalEntry(null);
        }
      }, ...drives.map((rootPath) => h4("option", { key: rootPath, value: rootPath }, rootPath))),
      h4(
        "form",
        {
          className: "bioeyes-row",
          style: { gap: "4px" },
          onSubmit: (event) => {
            event.preventDefault();
            const targetDir = localDirDraft.trim() || currentLocalDir;
            if (targetDir) {
              setLocalDir(targetDir);
              setLocalDirDraft(targetDir);
              setSelectedLocalEntry(null);
            }
          }
        },
        h4("input", {
          className: "bioeyes-grow bioeyes-mono",
          value: localDirDraft,
          onChange: (e) => setLocalDirDraft(e.target.value),
          placeholder: currentLocalDir || "\u672C\u5730\u5DE5\u4F5C\u533A\u76EE\u5F55",
          "aria-label": "\u672C\u5730\u76EE\u5F55\u8DEF\u5F84"
        }),
        h4("button", { type: "submit", className: "bioeyes-btn-compact" }, "\u524D\u5F80"),
        localData?.parentDir && h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => {
            setLocalDir(localData.parentDir);
            setLocalDirDraft(localData.parentDir);
            setSelectedLocalEntry(null);
          }
        }, "\u4E0A\u7EA7"),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: ensuringBackend || bridgeInfo.phase !== "ready",
          onClick: () => setLocalInlineOp({ kind: "mkdir", draft: "" })
        }, "\u65B0\u5EFA\u76EE\u5F55")
      ),
      localInlineOp && h4(
        "form",
        { className: "bioeyes-row bioeyes-card-subtle", onSubmit: handleLocalInlineSubmit },
        h4("input", {
          className: "bioeyes-grow",
          value: localInlineOp.draft,
          onChange: (e) => setLocalInlineOp((prev) => prev ? { ...prev, draft: e.target.value } : null),
          placeholder: localInlineOp.kind === "mkdir" ? "\u65B0\u672C\u5730\u6587\u4EF6\u5939\u540D\u79F0" : "\u65B0\u540D\u79F0",
          "aria-label": localInlineOp.kind === "mkdir" ? "\u65B0\u672C\u5730\u6587\u4EF6\u5939\u540D\u79F0" : "\u91CD\u547D\u540D\u672C\u5730\u6761\u76EE"
        }),
        h4(
          "button",
          { type: "submit", className: "bioeyes-research-primary bioeyes-btn-compact", disabled: localBusy || !localInlineOp.draft.trim() },
          localInlineOp.kind === "mkdir" ? "\u521B\u5EFA" : "\u786E\u8BA4"
        ),
        h4("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setLocalInlineOp(null) }, "\u53D6\u6D88")
      ),
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "4px" } },
        h4("input", {
          className: "bioeyes-grow bioeyes-mono",
          type: "search",
          value: localFileSearch,
          onChange: (e) => setLocalFileSearch(e.target.value),
          placeholder: "\u641C\u7D22\u672C\u5730\u6587\u4EF6\u540D/\u8DEF\u5F84",
          "aria-label": "\u641C\u7D22\u672C\u5730\u6587\u4EF6"
        }),
        localFileSearch && h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => setLocalFileSearch("")
        }, "\u6E05\u9664")
      ),
      localError && h4("p", { role: "alert", style: { margin: 0 } }, localError),
      h4(
        "div",
        { className: "bioeyes-files-pane-list" },
        (ensuringBackend || localLoading) && visibleLocalEntries.length === 0 && h4(
          "p",
          { role: "status", className: "bioeyes-muted" },
          ensuringBackend ? "\u6B63\u5728\u521D\u59CB\u5316\u672C\u5730\u5DE5\u4F5C\u533A\u2026" : "\u6B63\u5728\u8BFB\u53D6\u672C\u5730\u76EE\u5F55\u2026"
        ),
        !ensuringBackend && !localLoading && visibleLocalEntries.length === 0 && h4(
          "p",
          { className: "bioeyes-muted" },
          localEntries.length > 0 ? "\u6CA1\u6709\u5339\u914D\u7684\u672C\u5730\u6587\u4EF6\u3002" : bridgeInfo.phase === "ready" ? "\u5F53\u524D\u672C\u5730\u76EE\u5F55\u4E3A\u7A7A\u3002" : "\u70B9\u51FB\u4E0A\u65B9\u300C\u9009\u76EE\u5F55\u300D\u6388\u6743\u672C\u5730\u9879\u76EE\u76EE\u5F55\u3002"
        ),
        ...visibleLocalEntries.slice(0, listLimit).map((entry, idx) => {
          const isDir = entry.kind === "directory" || entry.type === "directory";
          const isSelected = selectedLocalEntry?.path === entry.path;
          return h4(
            "div",
            {
              key: entry.path || idx,
              className: `bioeyes-file-row ${isSelected ? "bioeyes-file-row-selected" : ""}`
            },
            h4(
              "div",
              { className: "bioeyes-row", style: { gap: "6px" } },
              h4(Badge, { tone: isDir ? "info" : "neutral" }, isDir ? "\u76EE\u5F55" : "\u6587\u4EF6"),
              h4("span", { className: "bioeyes-mono" }, rawText(entry.name || entry.path)),
              !isDir && Number.isFinite(entry.size) && h4("span", { className: "bioeyes-muted" }, formatBytes(entry.size))
            ),
            h4(
              "div",
              { className: "bioeyes-row", style: { gap: "4px" } },
              !isDir && h4("button", {
                type: "button",
                className: isSelected ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
                onClick: () => setSelectedLocalEntry(isSelected ? null : entry)
              }, isSelected ? "\u5DF2\u9009\u4E2D" : "\u9009\u4E2D"),
              isDir ? h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => {
                  setLocalDir(entry.path);
                  setLocalDirDraft(entry.path);
                  setSelectedLocalEntry(null);
                }
              }, "\u8FDB\u5165") : h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                disabled: localBusy,
                onClick: () => handleLocalPreview(entry)
              }, "\u672C\u5730\u9884\u89C8"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => setLocalInlineOp({ kind: "rename", targetPath: entry.path, draft: entry.name || "" })
              }, "\u91CD\u547D\u540D"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-danger bioeyes-btn-compact",
                onClick: () => onRequestConfirm({
                  kind: "local-trash",
                  targetPath: entry.path,
                  title: "\u786E\u8BA4\u79FB\u5165\u672C\u5730\u56DE\u6536\u7AD9",
                  description: "\u6587\u4EF6\u5C06\u79FB\u5165\u672C\u5730\u5DE5\u4F5C\u533A\u56DE\u6536\u7AD9\uFF0C\u53EF\u968F\u65F6\u5728\u300C\u56DE\u6536\u7AD9\u300D\u89C6\u56FE\u4E2D\u4E00\u952E\u9632\u8986\u76D6\u8FD8\u539F\u3002",
                  details: entry.path,
                  confirmLabel: "\u786E\u8BA4\u79FB\u5165\u56DE\u6536\u7AD9",
                  danger: true,
                  successMessage: `\u5DF2\u5C06 ${entry.name} \u79FB\u5165\u672C\u5730\u56DE\u6536\u7AD9\u3002`,
                  onSuccess: () => {
                    if (selectedLocalEntry?.path === entry.path) setSelectedLocalEntry(null);
                    if (localPreview?.path === entry.path) setLocalPreview(null);
                  }
                })
              }, "\u79FB\u5165\u56DE\u6536\u7AD9")
            )
          );
        }),
        renderListMore(visibleLocalEntries.length, listLimit, () => setListLimit((value) => value + LIST_PAGE_SIZE))
      ),
      h4(
        "div",
        { className: "bioeyes-files-pane-footer" },
        h4("span", { className: "bioeyes-muted" }, selectedLocalEntry ? `\u5DF2\u9009\uFF1A${rawText(selectedLocalEntry.name)}` : "\u52FE\u9009\u6587\u4EF6\u540E\u53EF\u4E0A\u4F20"),
        h4("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: transferBusy || !selectedLocalEntry || !resolvedSshId,
          onClick: () => handleEnqueueUpload()
        }, "\u4E0A\u4F20\u9009\u4E2D\u6587\u4EF6 \u2192 \u96C6\u7FA4"),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: transferBusy || !resolvedSshId || !(localData?.dir || localDir),
          onClick: () => {
            void handleEnqueueUploadFolder();
          }
        }, "\u4E0A\u4F20\u5F53\u524D\u6587\u4EF6\u5939\uFF08\u9012\u5F52\uFF09")
      )
    )
  );
  const renderRemotePane = () => h4(
    "section",
    { className: "bioeyes-files-pane", "aria-label": "\u8FDC\u7AEF\u96C6\u7FA4\u6587\u4EF6" },
    h4(
      "div",
      { className: "bioeyes-row-between" },
      h4("strong", {}, "\u8FDC\u7AEF\u96C6\u7FA4\u6587\u4EF6"),
      h4(
        "div",
        { className: "bioeyes-seg-pill", role: "group", "aria-label": "\u8FDC\u7AEF\u6D4F\u89C8\u6A21\u5F0F" },
        h4("button", {
          type: "button",
          "aria-pressed": filesMode === "remote",
          onClick: () => switchFilesMode("remote")
        }, "\u5168\u76EE\u5F55"),
        h4("button", {
          type: "button",
          "aria-pressed": filesMode === "batch",
          onClick: () => switchFilesMode("batch")
        }, "\u4EC5\u6279\u6B21\u8F93\u51FA")
      )
    ),
    filesMode === "batch" ? h4(
      import_react4.default.Fragment,
      {},
      h4(
        "select",
        {
          value: effectiveBatchId,
          "aria-label": "\u9009\u62E9\u6279\u6B21\u6587\u4EF6\u8303\u56F4",
          onChange: (e) => {
            const nextId = e.target.value;
            const targetBatch = allBatches.find((b) => (b.batchId || b.id) === nextId);
            researchStore.setSelectedBatch(nextId, targetBatch?.sessionId || "");
            setBatchFileDraft("");
            setBatchFilePath("");
          }
        },
        h4("option", { value: "" }, "\u9009\u62E9\u5B9E\u9A8C\u6279\u6B21\u2026"),
        ...allBatches.map((b, i) => h4("option", { key: b.batchId || i, value: b.batchId || b.id || "" }, safeBatchLabel(b, i)))
      ),
      effectiveBatchId && h4(
        "form",
        {
          className: "bioeyes-row",
          style: { gap: "4px" },
          onSubmit: (event) => {
            event.preventDefault();
            const p = batchFileDraft.trim();
            setLocalPreview(null);
            setPreviewSource("remote");
            setTerminalOpen(false);
            if (p === batchFilePath) onRefresh();
            else setBatchFilePath(p);
          }
        },
        h4("input", {
          className: "bioeyes-grow bioeyes-mono",
          value: batchFileDraft,
          onChange: (e) => setBatchFileDraft(e.target.value),
          placeholder: "\u8F93\u51FA\u76F8\u5BF9\u8DEF\u5F84\uFF08\u7559\u7A7A\u5217\u51FA\u5168\u90E8\uFF09",
          "aria-label": "\u8F93\u51FA\u6587\u4EF6\u76F8\u5BF9\u8DEF\u5F84"
        }),
        h4("button", { type: "submit", className: "bioeyes-btn-compact" }, batchFileDraft.trim() ? "\u9884\u89C8" : "\u5217\u51FA")
      ),
      filesError && h4("p", { role: "alert", style: { margin: 0 } }, filesError),
      h4(
        "div",
        { className: "bioeyes-files-pane-list" },
        !effectiveBatchId && h4("p", { className: "bioeyes-muted" }, "\u9009\u62E9\u4E00\u4E2A\u5B9E\u9A8C\u6279\u6B21\u4EE5\u67E5\u770B\u5176\u53D7\u5BA1\u6279\u8F93\u51FA\u8303\u56F4\u7684\u6587\u4EF6\u3002"),
        filesLoading && h4("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u8BFB\u53D6\u6279\u6B21\u8F93\u51FA\u6587\u4EF6\u2026"),
        effectiveBatchId && !filesLoading && batchFiles.length === 0 && h4("p", { className: "bioeyes-muted" }, "\u5F53\u524D\u6279\u6B21\u6682\u65E0\u53EF\u5217\u51FA\u7684\u8F93\u51FA\u6587\u4EF6\u3002"),
        ...batchFiles.slice(0, listLimit).map((file, idx) => {
          const p = file.path || file.name || "";
          const isSelected = batchFilePath === p && previewSource === "remote";
          return h4(
            "div",
            {
              key: p || idx,
              className: `bioeyes-file-row ${isSelected ? "bioeyes-file-row-selected" : ""}`
            },
            h4(
              "div",
              { className: "bioeyes-row", style: { gap: "6px" } },
              h4("span", { className: "bioeyes-mono" }, rawText(p)),
              file.step && h4(Badge, { tone: "neutral" }, rawText(file.step))
            ),
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              onClick: () => {
                setLocalPreview(null);
                setPreviewSource("remote");
                setTerminalOpen(false);
                setBatchFileDraft(p);
                if (p === batchFilePath) onRefresh();
                else setBatchFilePath(p);
              }
            }, "\u9884\u89C8")
          );
        }),
        renderListMore(batchFiles.length, listLimit, () => setListLimit((value) => value + LIST_PAGE_SIZE))
      )
    ) : !resolvedSshId ? h4(
      "div",
      { className: "bioeyes-files-pane-list" },
      h4(
        "div",
        { className: "bioeyes-card-subtle bioeyes-stack" },
        h4("strong", {}, "\u5C1A\u672A\u8FDE\u63A5\u8FDC\u7AEF\u96C6\u7FA4"),
        h4(
          "p",
          { className: "bioeyes-muted", style: { margin: 0 } },
          "\u5728\u9876\u90E8\u4E0B\u62C9\u6846\u9009\u62E9\u5DF2\u4FDD\u5B58\u96C6\u7FA4\u4E00\u952E\u8FDE\u63A5\uFF0C\u6216\u70B9\u51FB\u4E0B\u65B9\u6309\u94AE\u6DFB\u52A0\u65B0\u7684 SSH \u96C6\u7FA4\u914D\u7F6E\u3002"
        ),
        h4(
          "div",
          { className: "bioeyes-row" },
          h4("button", {
            type: "button",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            onClick: () => {
              setShowAddForm(sshProfiles.length === 0);
              researchStore.setSshModalOpen(true);
            }
          }, "+ \u6DFB\u52A0/\u7BA1\u7406\u96C6\u7FA4")
        )
      )
    ) : h4(
      import_react4.default.Fragment,
      {},
      h4(
        "form",
        {
          className: "bioeyes-row",
          style: { gap: "4px" },
          onSubmit: (event) => {
            event.preventDefault();
            setRemotePreviewPath("");
            setSelectedRemoteEntry(null);
            setRemotePath(remotePathDraft.trim() || remoteHome);
          }
        },
        h4("input", {
          className: "bioeyes-grow bioeyes-mono",
          value: remotePathDraft,
          onChange: (e) => setRemotePathDraft(e.target.value),
          placeholder: remoteHome,
          "aria-label": "\u8FDC\u7A0B\u76EE\u5F55\u8DEF\u5F84"
        }),
        h4("button", { type: "submit", className: "bioeyes-btn-compact" }, "\u524D\u5F80"),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => {
            const up = parentRemotePath(currentRemoteDir);
            setRemotePreviewPath("");
            setSelectedRemoteEntry(null);
            setRemotePath(up);
            setRemotePathDraft(up);
          }
        }, "\u4E0A\u7EA7"),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => {
            setRemotePreviewPath("");
            setSelectedRemoteEntry(null);
            setRemotePath(remoteHome);
            setRemotePathDraft(remoteHome);
          }
        }, "\u4E3B\u76EE\u5F55"),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => setRemoteInlineOp({ kind: "mkdir", draft: "" })
        }, "\u65B0\u5EFA\u76EE\u5F55")
      ),
      remoteInlineOp && h4(
        "form",
        { className: "bioeyes-row bioeyes-card-subtle", onSubmit: handleRemoteInlineSubmit },
        h4("input", {
          className: "bioeyes-grow",
          value: remoteInlineOp.draft,
          onChange: (e) => setRemoteInlineOp((prev) => prev ? { ...prev, draft: e.target.value } : null),
          placeholder: remoteInlineOp.kind === "mkdir" ? "\u65B0\u8FDC\u7AEF\u76EE\u5F55\u540D\u79F0" : "\u65B0\u8FDC\u7AEF\u540D\u79F0",
          "aria-label": remoteInlineOp.kind === "mkdir" ? "\u65B0\u8FDC\u7AEF\u76EE\u5F55\u540D\u79F0" : "\u91CD\u547D\u540D\u8FDC\u7AEF\u6761\u76EE"
        }),
        h4(
          "button",
          { type: "submit", className: "bioeyes-research-primary bioeyes-btn-compact", disabled: !remoteInlineOp.draft.trim() },
          remoteInlineOp.kind === "mkdir" ? "\u521B\u5EFA" : "\u786E\u8BA4"
        ),
        h4("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setRemoteInlineOp(null) }, "\u53D6\u6D88")
      ),
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "4px" } },
        h4("input", {
          className: "bioeyes-grow bioeyes-mono",
          type: "search",
          value: remoteFileSearch,
          onChange: (e) => setRemoteFileSearch(e.target.value),
          placeholder: "\u641C\u7D22\u8FDC\u7AEF\u6587\u4EF6\u540D/\u8DEF\u5F84",
          "aria-label": "\u641C\u7D22\u8FDC\u7AEF\u6587\u4EF6"
        }),
        remoteFileSearch && h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => setRemoteFileSearch("")
        }, "\u6E05\u9664")
      ),
      filesError && h4("p", { role: "alert", style: { margin: 0 } }, filesError),
      h4(
        "div",
        { className: "bioeyes-files-pane-list" },
        filesLoading && visibleRemoteEntries.length === 0 && h4("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u8BFB\u53D6\u8FDC\u7AEF\u76EE\u5F55\u2026"),
        !filesLoading && visibleRemoteEntries.length === 0 && h4("p", { className: "bioeyes-muted" }, remoteEntries.length > 0 ? "\u6CA1\u6709\u5339\u914D\u7684\u8FDC\u7AEF\u6587\u4EF6\u3002" : "\u5F53\u524D\u8FDC\u7AEF\u76EE\u5F55\u4E3A\u7A7A\u3002"),
        ...visibleRemoteEntries.slice(0, listLimit).map((entry, idx) => {
          const isDir = entry.kind === "directory" || entry.type === "directory";
          const isSelected = selectedRemoteEntry?.path === entry.path;
          return h4(
            "div",
            {
              key: entry.path || idx,
              className: `bioeyes-file-row ${isSelected ? "bioeyes-file-row-selected" : ""}`
            },
            h4(
              "div",
              { className: "bioeyes-row", style: { gap: "6px" } },
              h4(Badge, { tone: isDir ? "info" : "neutral" }, isDir ? "\u76EE\u5F55" : "\u6587\u4EF6"),
              h4("span", { className: "bioeyes-mono" }, rawText(entry.name || entry.path)),
              !isDir && Number.isFinite(entry.size) && h4("span", { className: "bioeyes-muted" }, formatBytes(entry.size))
            ),
            h4(
              "div",
              { className: "bioeyes-row", style: { gap: "4px" } },
              !isDir && h4("button", {
                type: "button",
                className: isSelected ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
                onClick: () => setSelectedRemoteEntry(isSelected ? null : entry)
              }, isSelected ? "\u5DF2\u9009\u4E2D" : "\u9009\u4E2D"),
              isDir ? h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => {
                  setRemotePreviewPath("");
                  setSelectedRemoteEntry(null);
                  setRemotePath(entry.path);
                  setRemotePathDraft(entry.path);
                }
              }, "\u8FDB\u5165") : h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => {
                  setLocalPreview(null);
                  setPreviewSource("remote");
                  setTerminalOpen(false);
                  setRemotePreviewPath(entry.path);
                }
              }, "\u9884\u89C8"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => setRemoteInlineOp({ kind: "rename", targetPath: entry.path, draft: entry.name || "" })
              }, "\u91CD\u547D\u540D"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-danger bioeyes-btn-compact",
                onClick: () => onRequestConfirm({
                  kind: "remote-remove",
                  sshSessionId: resolvedSshId,
                  path: entry.path,
                  recursive: isDir,
                  title: isDir ? "\u786E\u8BA4\u5220\u9664\u8FDC\u7AEF\u76EE\u5F55" : "\u786E\u8BA4\u5220\u9664\u8FDC\u7AEF\u6587\u4EF6",
                  description: "\u5220\u9664\u8FDC\u7AEF\u96C6\u7FA4\u4E0A\u7684\u6587\u4EF6\u6216\u76EE\u5F55\u4E0D\u53EF\u64A4\u9500\uFF0C\u8BF7\u4ED4\u7EC6\u6838\u5BF9\u8DEF\u5F84\uFF08\u7CFB\u7EDF\u76EE\u5F55\u4E0E\u7528\u6237\u4E3B\u76EE\u5F55\u5DF2\u81EA\u52A8\u53D7\u4FDD\u62A4\uFF09\u3002",
                  details: entry.path,
                  confirmLabel: "\u786E\u8BA4\u5220\u9664\u8FDC\u7AEF\u6761\u76EE",
                  danger: true,
                  successMessage: `\u5DF2\u5220\u9664\u8FDC\u7AEF\u6761\u76EE ${entry.name || entry.path}\u3002`,
                  onSuccess: () => {
                    if (selectedRemoteEntry?.path === entry.path) setSelectedRemoteEntry(null);
                    if (remotePreviewPath === entry.path) setRemotePreviewPath("");
                  }
                })
              }, "\u5220\u9664")
            )
          );
        }),
        renderListMore(visibleRemoteEntries.length, listLimit, () => setListLimit((value) => value + LIST_PAGE_SIZE))
      ),
      h4(
        "div",
        { className: "bioeyes-files-pane-footer" },
        h4("button", {
          type: "button",
          className: "bioeyes-research-primary bioeyes-btn-compact",
          disabled: transferBusy || !selectedRemoteEntry,
          onClick: () => handleEnqueueDownload()
        }, "\u2190 \u4E0B\u8F7D\u5230\u672C\u5730"),
        h4("span", { className: "bioeyes-muted" }, selectedRemoteEntry ? rawText(selectedRemoteEntry.name) : "\u9009\u4E2D\u6587\u4EF6\u53EF\u4E0B\u8F7D")
      )
    )
  );
  const renderPreviewPane = () => h4(
    "section",
    { className: "bioeyes-files-pane", "aria-label": "\u4FA7\u8FB9\u5B89\u5168\u9884\u89C8\u533A" },
    h4(
      "div",
      { className: "bioeyes-row-between" },
      h4("strong", {}, terminalOpen ? "\u7EC8\u7AEF\u8BB0\u5F55\u4E0E\u547D\u4EE4\u5BA1\u6279" : "\u5B89\u5168\u9884\u89C8"),
      h4(
        "div",
        { className: "bioeyes-row", style: { gap: "4px" } },
        activePreview && !terminalOpen && h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: () => {
            setLocalPreview(null);
            setRemotePreviewPath("");
            if (filesMode === "batch") setBatchFilePath("");
          }
        }, "\u6E05\u7A7A"),
        h4("button", {
          type: "button",
          className: terminalOpen ? "bioeyes-research-primary bioeyes-btn-compact" : "bioeyes-btn-compact",
          "aria-expanded": terminalOpen,
          onClick: () => setTerminalOpen((open) => !open)
        }, terminalOpen ? "\u8FD4\u56DE\u6587\u4EF6\u9884\u89C8" : "\u7EC8\u7AEF\u8BB0\u5F55\u4E0E\u547D\u4EE4\u5BA1\u6279")
      )
    ),
    h4(
      "div",
      { className: "bioeyes-files-pane-list" },
      terminalOpen ? h4(
        "div",
        { className: "bioeyes-stack" },
        h4(
          "form",
          {
            className: "bioeyes-card-subtle bioeyes-stack",
            onSubmit: (event) => {
              event.preventDefault();
              const cmd = terminalCommand.trim();
              if (batchBelongsToCurrentResearch && effectiveBatchId && cmd) {
                void onSubmitAgentRequest({ action: "exec", batchId: effectiveBatchId, command: cmd });
                setTerminalCommand("");
              }
            }
          },
          h4("label", { htmlFor: "bioeyes-files-cmd", className: "bioeyes-muted" }, "\u5411\u5F53\u524D\u79D1\u7814\u4F1A\u8BDD\u4E3B Agent \u63D0\u4EA4\u5F85\u5BA1\u6279\u8FDC\u7AEF\u547D\u4EE4"),
          h4("textarea", {
            id: "bioeyes-files-cmd",
            style: { minHeight: "64px", resize: "vertical" },
            value: terminalCommand,
            onChange: (e) => setTerminalCommand(e.target.value),
            placeholder: batchBelongsToCurrentResearch ? "\u8F93\u5165\u8981\u5728\u8BE5\u6279\u6B21\u8FDC\u7AEF\u5DE5\u4F5C\u76EE\u5F55\u4E2D\u7ECF DSH \u539F\u751F\u5BA1\u6279\u6267\u884C\u7684\u547D\u4EE4\u2026" : "\u9700\u6253\u5F00\u8BE5\u6279\u6B21\u6240\u5C5E\u7684\u79D1\u7814\u4F1A\u8BDD\u540E\u65B9\u53EF\u63D0\u4EA4\u4E3B Agent \u547D\u4EE4\u5BA1\u6279",
            "aria-label": "\u4EA4\u7ED9\u4E3B Agent \u7684\u4EFB\u52A1\u8BF7\u6C42",
            disabled: !batchBelongsToCurrentResearch
          }),
          h4(
            "div",
            { className: "bioeyes-row-between" },
            !batchBelongsToCurrentResearch && h4(
              "span",
              { className: "bioeyes-muted" },
              effectiveBatchId ? "\u5F53\u524D\u6279\u6B21\u4E0D\u5C5E\u4E8E\u6D3B\u52A8\u79D1\u7814\u4F1A\u8BDD\u3002" : "\u8BF7\u5148\u5728\u300C\u4EC5\u6279\u6B21\u8F93\u51FA\u300D\u6216\u300C\u5B9E\u9A8C\u53F0\u300D\u9009\u62E9\u6279\u6B21\u3002"
            ),
            h4("button", {
              type: "submit",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: !batchBelongsToCurrentResearch || !terminalCommand.trim() || requestBusy
            }, "\u63D0\u4EA4\u5BA1\u6279\u6267\u884C")
          )
        ),
        terminalError && h4("p", { role: "alert", style: { margin: 0 } }, terminalError),
        effectiveBatchId ? h4(TerminalEntriesList, {
          entries: verifiedTerminalEntries,
          receipt: verifiedTerminalReceipt,
          canSendToChat: Boolean(sessionId),
          requestBusy,
          onSendToChat
        }) : h4("p", { className: "bioeyes-muted" }, "\u9009\u62E9\u5B9E\u9A8C\u6279\u6B21\u4EE5\u67E5\u770B\u5BF9\u5E94\u7684\u6807\u51C6\u8F93\u51FA\u3001\u9519\u8BEF\u65E5\u5FD7\u4E0E\u547D\u4EE4\u56DE\u6267\u3002")
      ) : previewError && previewSource !== "local" ? h4("p", { role: "alert", style: { margin: 0 } }, previewError) : activePreview ? h4(RichFilePreview, {
        preview: activePreview,
        fallbackTitle: activePreviewTitle,
        canSendToChat: Boolean(sessionId),
        requestBusy,
        onSendToChat
      }) : h4(
        "div",
        { className: "bioeyes-card-subtle bioeyes-stack" },
        h4("strong", {}, "\u70B9\u51FB\u4EFB\u610F\u6587\u4EF6\u5373\u53EF\u5B89\u5168\u9884\u89C8"),
        h4(
          "p",
          { className: "bioeyes-muted", style: { margin: 0 } },
          "\u652F\u6301\u6587\u672C\u3001Markdown\u3001JSON\u3001CSV/TSV \u8868\u683C\u4E0E PNG/JPEG/WebP/\u5B89\u5168 SVG \u56FE\u50CF\uFF1B\u6587\u672C\u4E0A\u9650 256 KiB\uFF0C\u81EA\u52A8\u9632\u7B26\u53F7\u94FE\u63A5\u7A7F\u8D8A\u3002"
        ),
        h4(
          "p",
          { className: "bioeyes-muted", style: { margin: 0 } },
          "\u9884\u89C8\u540E\u53EF\u4E00\u952E\u300C\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD\u5206\u6790\u300D\uFF0C\u8BA9\u4E3B Agent \u76F4\u63A5\u89E3\u8BFB\u56FE\u8868\u3001\u6307\u6807\u6216\u65E5\u5FD7\u3002"
        )
      )
    )
  );
  const renderTransferBatchBar = () => {
    if (!transfersReadyForSession) return null;
    const disabled = transferBatchBusy;
    return h4(
      "div",
      {
        className: "bioeyes-row",
        style: { gap: "6px", flexWrap: "wrap" },
        role: "toolbar",
        "aria-label": "\u4F20\u8F93\u961F\u5217\u6279\u91CF\u64CD\u4F5C"
      },
      h4("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        disabled: disabled || retryableTransfers.length === 0,
        title: retryableTransfers.length === 0 ? "\u5F53\u524D\u6CA1\u6709\u5931\u8D25\u6216\u5DF2\u53D6\u6D88\u7684\u4F20\u8F93\u4EFB\u52A1" : `\u4F9D\u6B21\u91CD\u8BD5 ${retryableTransfers.length} \u9879\u5931\u8D25/\u5DF2\u53D6\u6D88\u4EFB\u52A1`,
        onClick: () => {
          void handleTransferBatch("retryAll");
        }
      }, `\u5168\u90E8\u91CD\u8BD5${retryableTransfers.length > 0 ? ` (${retryableTransfers.length})` : ""}`),
      h4("button", {
        type: "button",
        className: "bioeyes-btn-danger bioeyes-btn-compact",
        disabled: disabled || cancellableTransfers.length === 0,
        title: cancellableTransfers.length === 0 ? "\u5F53\u524D\u6CA1\u6709\u6392\u961F\u3001\u4F20\u8F93\u4E2D\u3001\u91CD\u8BD5\u4E2D\u6216\u5DF2\u6682\u505C\u7684\u4EFB\u52A1" : `\u4F9D\u6B21\u53D6\u6D88 ${cancellableTransfers.length} \u9879\u8FDB\u884C\u4E2D\u7684\u4EFB\u52A1`,
        onClick: () => setBatchCancelConfirm(true)
      }, `\u5168\u90E8\u53D6\u6D88${cancellableTransfers.length > 0 ? ` (${cancellableTransfers.length})` : ""}`),
      h4("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        disabled: disabled || completedTransfers.length === 0,
        title: completedTransfers.length === 0 ? "\u5F53\u524D\u6CA1\u6709\u5DF2\u5B8C\u6210\u6216\u5DF2\u53D6\u6D88\u7684\u8BB0\u5F55" : `\u4ECE\u961F\u5217\u4E2D\u79FB\u9664 ${completedTransfers.length} \u9879\u5DF2\u5B8C\u6210/\u5DF2\u53D6\u6D88\u8BB0\u5F55`,
        onClick: () => {
          void handleTransferBatch("clearCompleted");
        }
      }, `\u6E05\u7A7A\u5DF2\u5B8C\u6210${completedTransfers.length > 0 ? ` (${completedTransfers.length})` : ""}`),
      transferBatchLabel && h4("span", { className: "bioeyes-muted", role: "status" }, `${transferBatchLabel}\u2026`)
    );
  };
  const renderTransferStrip = () => {
    const leadTotal = Number(leadTransfer?.totalBytes) || 0;
    const leadDone = Number(leadTransfer?.transferredBytes) || 0;
    const leadPct = leadTransfer?.state === "completed" ? 100 : leadTotal > 0 ? Math.min(100, Math.round(leadDone / leadTotal * 100)) : 0;
    const leadName = leadTransfer ? String(leadTransfer.direction === "download" ? leadTransfer.remotePath : leadTransfer.localPath || "").split(/[\\/]/).at(-1) : "";
    const leadSpeed = leadTransfer ? formatSpeed(leadTransfer.bytesPerSecond) : "";
    return h4(
      "div",
      { className: "bioeyes-transfer-strip", "aria-label": "\u6587\u4EF6\u4F20\u8F93\u961F\u5217" },
      h4(
        "div",
        { className: "bioeyes-transfer-summary" },
        h4(
          "div",
          { className: "bioeyes-row" },
          h4("strong", {}, "\u4F20\u8F93\u961F\u5217"),
          transfers.length > 0 && h4(
            Badge,
            { tone: activeTransfers.length > 0 ? "info" : "neutral" },
            activeTransfers.length > 0 ? `\u8FDB\u884C\u4E2D ${activeTransfers.length}` : `\u5171 ${transfers.length}`
          ),
          leadTransfer ? h4(
            import_react4.default.Fragment,
            {},
            h4(
              "span",
              { className: "bioeyes-muted bioeyes-mono" },
              `${rawText(leadName)} ${leadTransfer.direction === "download" ? "\u4E0B\u8F7D" : "\u4E0A\u4F20"}${humanizeTransferState(leadTransfer.state)} ${leadPct}%${leadSpeed ? ` \xB7 ${leadSpeed}` : ""}`
            ),
            h4(
              "div",
              { className: "bioeyes-progress-bar", style: { width: "120px" } },
              h4("div", {
                className: `bioeyes-progress-fill ${leadTransfer.state === "completed" ? "bioeyes-progress-fill-ok" : leadTransfer.state === "failed" ? "bioeyes-progress-fill-error" : leadTransfer.state === "paused" ? "bioeyes-progress-fill-warn" : ""}`,
                style: { width: `${leadPct}%` }
              })
            )
          ) : h4(
            "span",
            { className: "bioeyes-muted" },
            !resolvedSshId ? "\u8FDE\u63A5\u96C6\u7FA4\u540E\u652F\u6301\u672C\u5730\u2194\u8FDC\u7AEF\u65AD\u70B9\u7EED\u4F20" : transfersLoading && !transfersReadyForSession ? "\u6B63\u5728\u540C\u6B65\u5F53\u524D\u96C6\u7FA4\u4F20\u8F93\u961F\u5217\u2026" : transfersError && !transfersReadyForSession ? "\u5F53\u524D\u96C6\u7FA4\u4F20\u8F93\u961F\u5217\u6682\u4E0D\u53EF\u7528" : "\u7A7A\u95F2 \xB7 \u9009\u4E2D\u672C\u5730\u6216\u8FDC\u7AEF\u6587\u4EF6\u5373\u53EF\u4E0A\u4F20/\u4E0B\u8F7D\uFF08\u652F\u6301\u65AD\u70B9\u7EED\u4F20\uFF09"
          )
        ),
        h4(
          "div",
          { className: "bioeyes-row", style: { gap: "6px" } },
          transfersReadyForSession && leadTransfer && ["running", "queued"].includes(leadTransfer.state) && h4("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl("pause", leadTransfer)
          }, "\u6682\u505C"),
          transfersReadyForSession && leadTransfer && leadTransfer.state === "paused" && h4("button", {
            type: "button",
            className: "bioeyes-research-primary bioeyes-btn-compact",
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl("resume", leadTransfer)
          }, "\u7EE7\u7EED"),
          resolvedSshId && transfersReadyForSession && hasCompletedTransfers && h4("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: transferBusy || !transfersReadyForSession,
            onClick: () => handleTransferControl("clearCompleted")
          }, "\u6E05\u7A7A\u5DF2\u5B8C\u6210"),
          h4("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            "aria-expanded": transfersExpanded,
            onClick: () => setTransfersExpanded((open) => !open)
          }, transfersExpanded ? "\u6536\u8D77\u961F\u5217" : `\u5C55\u5F00\u961F\u5217 (${transfers.length})`)
        )
      ),
      transfersExpanded && h4(
        "div",
        { className: "bioeyes-stack" },
        transfersError && h4("p", { role: "alert", style: { margin: 0 } }, transfersError),
        transfersLoading && !transfersReadyForSession && h4("p", { role: "status", className: "bioeyes-muted", style: { margin: 0 } }, "\u6B63\u5728\u540C\u6B65\u5F53\u524D\u96C6\u7FA4\u4F20\u8F93\u961F\u5217\u2026"),
        transfersReadyForSession && transfers.length === 0 && h4("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5F53\u524D\u6CA1\u6709\u4F20\u8F93\u8BB0\u5F55\u3002"),
        renderTransferBatchBar(),
        ...transfers.slice(0, listLimit).map((task) => {
          const total = Number(task.totalBytes) || 0;
          const done = Number(task.transferredBytes) || 0;
          const pct = task.state === "completed" ? 100 : total > 0 ? Math.min(100, Math.round(done / total * 100)) : 0;
          const fillClass = task.state === "completed" ? "bioeyes-progress-fill-ok" : task.state === "failed" ? "bioeyes-progress-fill-error" : task.state === "paused" ? "bioeyes-progress-fill-warn" : "";
          const speedStr = formatSpeed(task.bytesPerSecond);
          const dirLabel = task.direction === "download" ? "\u4E0B\u8F7D" : task.direction === "remote-copy" ? "\u8FDC\u7AEF\u590D\u5236" : "\u4E0A\u4F20";
          const conflict = transferConflictInfo(task);
          return h4(
            "div",
            { key: task.id, className: "bioeyes-card-subtle bioeyes-stack" },
            h4(
              "div",
              { className: "bioeyes-row-between" },
              h4(
                "div",
                { className: "bioeyes-row" },
                h4(Badge, { tone: "info" }, dirLabel),
                h4(Badge, { tone: statusTone(task.state) }, humanizeTransferState(task.state)),
                conflict && h4(Badge, { tone: "warn" }, "\u51B2\u7A81"),
                h4("span", { className: "bioeyes-mono" }, rawText(task.direction === "download" ? task.remotePath : task.localPath))
              ),
              h4(
                "div",
                { className: "bioeyes-row" },
                h4("span", { className: "bioeyes-muted bioeyes-mono" }, `${formatBytes(done)} / ${total > 0 ? formatBytes(total) : "\u2014"} (${pct}%)${speedStr ? ` \xB7 ${speedStr}` : ""}`),
                ["running", "queued"].includes(task.state) && h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl("pause", task)
                }, "\u6682\u505C"),
                task.state === "paused" && h4("button", {
                  type: "button",
                  className: "bioeyes-research-primary bioeyes-btn-compact",
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl("resume", task)
                }, "\u7EE7\u7EED"),
                ["failed", "cancelled"].includes(task.state) && h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl("retry", task)
                }, "\u91CD\u8BD5"),
                ["queued", "running", "paused", "retrying"].includes(task.state) && h4("button", {
                  type: "button",
                  className: "bioeyes-btn-danger bioeyes-btn-compact",
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl("cancel", task)
                }, "\u53D6\u6D88"),
                ["completed", "failed", "cancelled"].includes(task.state) && h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: transferBusy || !transfersReadyForSession,
                  onClick: () => handleTransferControl("remove", task)
                }, "\u79FB\u9664")
              )
            ),
            h4(
              "div",
              { className: "bioeyes-progress-bar" },
              h4("div", { className: `bioeyes-progress-fill ${fillClass}`, style: { width: `${pct}%` } })
            ),
            h4("div", { className: "bioeyes-muted bioeyes-mono" }, `${rawText(task.localPath)} \u2194 ${rawText(task.remotePath)}`),
            conflict && h4(
              "div",
              { className: "bioeyes-notice bioeyes-stack", style: { gap: "4px" } },
              h4("strong", {}, "\u540C\u540D\u6587\u4EF6\u51B2\u7A81\uFF1A\u76EE\u6807\u4F4D\u7F6E\u5DF2\u5B58\u5728\u6587\u4EF6"),
              h4("p", { className: "bioeyes-muted", style: { margin: 0 } }, rawText(conflict.summary)),
              h4(
                "div",
                { className: "bioeyes-row", style: { gap: "6px" } },
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: transferBatchBusy,
                  title: "\u4FDD\u7559\u76EE\u6807\u4F4D\u7F6E\u7684\u539F\u6587\u4EF6\uFF0C\u653E\u5F03\u8FD9\u6761\u4F20\u8F93",
                  onClick: () => {
                    void handleTransferConflictResolve(task, "skip");
                  }
                }, "\u8DF3\u8FC7"),
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-danger bioeyes-btn-compact",
                  disabled: transferBatchBusy || !canOverwriteTransferConflict(task),
                  title: canOverwriteTransferConflict(task) ? "\u7528\u672C\u6B21\u4F20\u8F93\u8986\u76D6\u76EE\u6807\u4F4D\u7F6E\u7684\u540C\u540D\u6587\u4EF6\uFF08\u4E0D\u53EF\u64A4\u9500\uFF09" : "\u4EC5\u4E0A\u4F20/\u4E0B\u8F7D\u4EFB\u52A1\u53EF\u91CD\u65B0\u53D1\u8D77\u8986\u76D6\uFF1B\u8BF7\u79FB\u9664\u8BB0\u5F55\u540E\u91CD\u65B0\u53D1\u8D77",
                  onClick: () => {
                    void handleTransferConflictResolve(task, "overwrite");
                  }
                }, "\u8986\u76D6")
              )
            ),
            task.error && h4("p", { role: "alert", style: { margin: 0 } }, rawText(task.error))
          );
        }),
        renderListMore(transfers.length, listLimit, () => setListLimit((value) => value + LIST_PAGE_SIZE))
      )
    );
  };
  const renderSshModal = () => {
    if (!shared.sshModalOpen) return null;
    return h4(
      "div",
      {
        className: "bioeyes-modal-backdrop",
        role: "presentation",
        onClick: (event) => {
          if (event.target === event.currentTarget && !sshBusy) {
            researchStore.setSshModalOpen(false);
          }
        }
      },
      h4(
        "div",
        {
          className: "bioeyes-modal bioeyes-modal-lg",
          role: "dialog",
          "aria-modal": true,
          "aria-label": "\u6DFB\u52A0\u4E0E\u7BA1\u7406 SSH \u96C6\u7FA4"
        },
        h4(
          "div",
          { className: "bioeyes-modal-header" },
          h4(
            "div",
            { className: "bioeyes-row" },
            h4("strong", {}, "\u6DFB\u52A0 / \u7BA1\u7406 HPC \u96C6\u7FA4"),
            h4(Badge, { tone: "neutral" }, "DPAPI \u52A0\u5BC6\u4FDD\u7BA1\u5E93")
          ),
          h4(
            "div",
            { className: "bioeyes-row" },
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              onClick: () => {
                setProfileForm(EMPTY_PROFILE_FORM);
                setShowAddForm((v) => !v);
              }
            }, showAddForm ? "\u6536\u8D77\u65B0\u5EFA\u8868\u5355" : "+ \u65B0\u589E\u96C6\u7FA4\u914D\u7F6E"),
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              "aria-label": "\u5173\u95ED\u96C6\u7FA4\u7BA1\u7406\u5F39\u7A97",
              onClick: () => researchStore.setSshModalOpen(false)
            }, "\u2715")
          )
        ),
        h4(
          "p",
          { className: "bioeyes-muted", style: { margin: 0 } },
          "\u5BC6\u7801\u4E0E TOTP \u4EC5\u901A\u8FC7\u672C\u673A\u53D7\u8BA4\u8BC1\u63A5\u53E3\u4FDD\u5B58\u81F3 Windows DPAPI \u52A0\u5BC6\u5E93\uFF0C\u7EDD\u4E0D\u5199\u5165\u6D4F\u89C8\u5668\u5B58\u50A8\uFF1B\u9996\u6B21\u8FDE\u63A5\u9700\u4EBA\u5DE5\u6838\u5BF9\u4E3B\u673A\u6307\u7EB9\u3002"
        ),
        sshNotice && h4(ToastBanner, { toast: sshNotice, onDismiss: () => setSshNotice(null) }),
        (sshError || sshData?.error) && h4("p", { role: "alert", style: { margin: 0 } }, sshError || text(sshData?.error)),
        showAddForm && h4(
          "form",
          {
            className: "bioeyes-card-subtle bioeyes-stack",
            "aria-label": "SSH \u914D\u7F6E\u4E0E\u8FDE\u63A5\u8868\u5355",
            onSubmit: (event) => {
              event.preventDefault();
              void runSshAction(buildAdhocPayload("connect"), {
                successText: "\u96C6\u7FA4 SSH \u8FDE\u63A5\u5DF2\u5EFA\u7ACB\u3002",
                closeModalOnSuccess: true
              });
            }
          },
          h4("strong", {}, profileForm.profileId ? "\u7F16\u8F91\u52A0\u5BC6\u96C6\u7FA4\u914D\u7F6E" : "\u6DFB\u52A0 / \u8FDE\u63A5 SSH \u96C6\u7FA4"),
          h4(
            "div",
            { className: "bioeyes-form-grid" },
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-name" }, "\u96C6\u7FA4\u540D\u79F0"),
              h4("input", {
                id: "bioeyes-ssh-name",
                value: profileForm.name,
                onChange: (e) => setProfileForm((f) => ({ ...f, name: e.target.value })),
                placeholder: "\u4F8B\u5982\uFF1AHPC-GPU01"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-group" }, "\u5206\u7EC4"),
              h4("input", {
                id: "bioeyes-ssh-group",
                value: profileForm.group,
                onChange: (e) => setProfileForm((f) => ({ ...f, group: e.target.value })),
                placeholder: "\u53EF\u9009\u5206\u7EC4\u540D"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-host" }, "\u4E3B\u673A\u5730\u5740 *"),
              h4("input", {
                id: "bioeyes-ssh-host",
                required: true,
                value: profileForm.host,
                onChange: (e) => setProfileForm((f) => ({ ...f, host: e.target.value })),
                placeholder: "login.cluster.edu"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-port" }, "\u7AEF\u53E3"),
              h4("input", {
                id: "bioeyes-ssh-port",
                value: profileForm.port,
                onChange: (e) => setProfileForm((f) => ({ ...f, port: e.target.value })),
                placeholder: "22"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-user" }, "\u7528\u6237\u540D *"),
              h4("input", {
                id: "bioeyes-ssh-user",
                required: true,
                value: profileForm.username,
                onChange: (e) => setProfileForm((f) => ({ ...f, username: e.target.value })),
                placeholder: "researcher"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-pass" }, "\u5BC6\u7801\uFF08\u7559\u7A7A\u6CBF\u7528\u5DF2\u5B58\u51ED\u636E\uFF09"),
              h4("input", {
                id: "bioeyes-ssh-pass",
                type: "password",
                autoComplete: "off",
                value: profileForm.password,
                onChange: (e) => setProfileForm((f) => ({ ...f, password: e.target.value })),
                placeholder: "\u5BC6\u7801\u6216\u7559\u7A7A"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-code" }, "\u4E00\u6B21\u6027\u52A8\u6001\u9A8C\u8BC1\u7801\uFF08\u53EF\u9009\uFF09"),
              h4("input", {
                id: "bioeyes-ssh-code",
                autoComplete: "off",
                value: profileForm.verificationCode,
                onChange: (e) => setProfileForm((f) => ({ ...f, verificationCode: e.target.value })),
                placeholder: "6 \u4F4D OTP"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-totp" }, "TOTP \u5BC6\u94A5\uFF08\u52A0\u5BC6\u4FDD\u5B58\uFF0C\u53EF\u9009\uFF09"),
              h4("input", {
                id: "bioeyes-ssh-totp",
                type: "password",
                autoComplete: "off",
                value: profileForm.totpSecret,
                onChange: (e) => setProfileForm((f) => ({ ...f, totpSecret: e.target.value })),
                placeholder: "Base32 TOTP \u5BC6\u94A5"
              })
            ),
            h4(
              "div",
              { className: "bioeyes-field" },
              h4("label", { htmlFor: "bioeyes-ssh-dir" }, "\u9ED8\u8BA4\u8FDC\u7AEF\u76EE\u5F55"),
              h4("input", {
                id: "bioeyes-ssh-dir",
                value: profileForm.defaultRemotePath,
                onChange: (e) => setProfileForm((f) => ({ ...f, defaultRemotePath: e.target.value })),
                placeholder: "/gpfs/work"
              })
            )
          ),
          h4(
            "label",
            { className: "bioeyes-row bioeyes-muted" },
            h4("input", {
              type: "checkbox",
              checked: profileForm.saveProfile,
              onChange: (e) => setProfileForm((f) => ({ ...f, saveProfile: e.target.checked })),
              style: { minHeight: "auto", width: "auto" }
            }),
            "\u76F4\u8FDE\u6210\u529F\u65F6\u4FDD\u5B58\u5230\u52A0\u5BC6\u96C6\u7FA4\u6863\u6848"
          ),
          h4(
            "div",
            { className: "bioeyes-row", style: { justifyContent: "flex-end" } },
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim(),
              onClick: () => runSshAction(buildAdhocPayload("save-profile"), { successText: "\u96C6\u7FA4\u914D\u7F6E\u5DF2\u52A0\u5BC6\u4FDD\u5B58\u3002" }).then((ok) => {
                if (ok) {
                  setProfileForm(EMPTY_PROFILE_FORM);
                  setShowAddForm(false);
                }
              })
            }, "\u4FDD\u5B58\u914D\u7F6E"),
            h4("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim(),
              onClick: () => runSshAction(buildAdhocPayload("test"), { successText: "\u8FDE\u63A5\u6D4B\u8BD5\u901A\u8FC7\u3002" })
            }, "\u6D4B\u8BD5\u8FDE\u63A5"),
            h4("button", {
              type: "submit",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: sshBusy || !profileForm.host.trim() || !profileForm.username.trim()
            }, sshBusy ? "\u5904\u7406\u4E2D\u2026" : "\u7ACB\u5373\u8FDE\u63A5")
          )
        ),
        // Saved DPAPI Profiles
        h4(
          "div",
          { className: "bioeyes-stack" },
          h4("strong", {}, `\u5DF2\u4FDD\u5B58\u96C6\u7FA4\u914D\u7F6E\uFF08${sshProfiles.length}\uFF09`),
          sshProfiles.length === 0 ? h4("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5C1A\u65E0\u5DF2\u4FDD\u5B58\u96C6\u7FA4\u914D\u7F6E\uFF0C\u8BF7\u4F7F\u7528\u4E0A\u65B9\u8868\u5355\u65B0\u589E\u3002") : sshProfiles.map((profile) => h4(
            "div",
            { key: profile.id, className: "bioeyes-card-subtle bioeyes-stack" },
            h4(
              "div",
              { className: "bioeyes-row-between" },
              h4(
                "div",
                { className: "bioeyes-row" },
                h4("strong", {}, text(profile.name || `${profile.username}@${profile.host}`)),
                profile.group && h4(Badge, { tone: "neutral" }, text(profile.group))
              ),
              h4(
                "div",
                { className: "bioeyes-row" },
                profile.hasSavedPassword && h4(Badge, { tone: "ok" }, "\u5DF2\u5B58\u5BC6\u7801"),
                profile.hasSavedTotp && h4(Badge, { tone: "info" }, "\u5DF2\u5B58 TOTP"),
                profile.fingerprint && h4(Badge, { tone: "neutral", title: profile.fingerprint }, "\u5DF2\u7ED1\u5B9A\u6307\u7EB9")
              )
            ),
            h4("div", { className: "bioeyes-mono bioeyes-muted" }, `${text(profile.username)}@${text(profile.host)}:${profile.port || 22}`),
            h4(
              "div",
              { className: "bioeyes-row" },
              !profile.hasSavedPassword && h4("input", {
                type: "password",
                autoComplete: "off",
                style: { width: "112px" },
                value: profileConnectPasswords[profile.id] || "",
                onChange: (e) => setProfileConnectPasswords((prev) => ({ ...prev, [profile.id]: e.target.value })),
                placeholder: "\u4E34\u65F6\u5BC6\u7801",
                "aria-label": `${profile.name || profile.host} \u4E34\u65F6\u5BC6\u7801`
              }),
              h4("input", {
                style: { width: "112px" },
                value: profileConnectCodes[profile.id] || "",
                onChange: (e) => setProfileConnectCodes((prev) => ({ ...prev, [profile.id]: e.target.value })),
                placeholder: "\u52A8\u6001\u7801(\u53EF\u9009)",
                "aria-label": `${profile.name || profile.host} \u52A8\u6001\u9A8C\u8BC1\u7801`
              }),
              h4("button", {
                type: "button",
                className: "bioeyes-research-primary bioeyes-btn-compact",
                disabled: sshBusy,
                onClick: () => {
                  const tempPassword = profileConnectPasswords[profile.id] || "";
                  const tempCode = profileConnectCodes[profile.id]?.trim() || "";
                  setProfileConnectPasswords((prev) => ({ ...prev, [profile.id]: "" }));
                  return runSshAction({
                    action: "connect",
                    profileId: profile.id,
                    ...tempPassword ? { password: tempPassword } : {},
                    ...tempCode ? { verificationCode: tempCode } : {}
                  }, { successText: `\u5DF2\u8FDE\u63A5\u5230 ${profile.host}`, closeModalOnSuccess: true });
                }
              }, "\u8FDE\u63A5"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                disabled: sshBusy,
                onClick: () => runSshAction({ action: "test", profileId: profile.id }, { successText: `${profile.host} \u8FDE\u63A5\u6D4B\u8BD5\u901A\u8FC7\u3002` })
              }, "\u6D4B\u8BD5"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => {
                  setProfileForm({
                    ...EMPTY_PROFILE_FORM,
                    profileId: profile.id,
                    name: profile.name || "",
                    group: profile.group || "",
                    host: profile.host || "",
                    port: String(profile.port || 22),
                    username: profile.username || "",
                    defaultRemotePath: profile.defaultRemotePath || ""
                  });
                  setShowAddForm(true);
                }
              }, "\u7F16\u8F91"),
              h4("button", {
                type: "button",
                className: "bioeyes-btn-danger bioeyes-btn-compact",
                disabled: sshBusy,
                onClick: () => onRequestConfirm({
                  kind: "ssh-delete",
                  profileId: profile.id,
                  title: "\u786E\u8BA4\u5220\u9664\u96C6\u7FA4\u914D\u7F6E",
                  description: "\u5220\u9664\u540E\u5C06\u79FB\u9664\u8BE5\u96C6\u7FA4\u7684\u5DF2\u4FDD\u5B58\u914D\u7F6E\u4E0E\u52A0\u5BC6\u51ED\u636E\uFF0C\u4E0D\u5F71\u54CD\u8FDC\u7AEF\u670D\u52A1\u5668\u6587\u4EF6\u3002",
                  details: `${profile.username}@${profile.host}:${profile.port || 22}`,
                  confirmLabel: "\u786E\u8BA4\u5220\u9664",
                  danger: true,
                  onSuccess: () => setSshNotice({ tone: "ok", message: "\u5DF2\u5220\u9664\u96C6\u7FA4\u914D\u7F6E\u3002" })
                })
              }, "\u5220\u9664")
            )
          ))
        ),
        // Active SSH Sessions
        allSshSessions.length > 0 && h4(
          "div",
          { className: "bioeyes-status-section" },
          h4("strong", {}, `\u6D3B\u52A8\u96C6\u7FA4\u8FDE\u63A5\uFF08${allSshSessions.length}\uFF09`),
          ...allSshSessions.map((sess) => {
            const isSelected = sess.sessionId === resolvedSshId;
            return h4(
              "div",
              {
                key: sess.sessionId,
                className: "bioeyes-card-subtle bioeyes-stack",
                style: isSelected ? { borderColor: "var(--research-accent)" } : void 0
              },
              h4(
                "div",
                { className: "bioeyes-row-between" },
                h4("strong", {}, `${text(sess.username)}@${text(sess.host)}:${sess.port || 22}`),
                h4(
                  "div",
                  { className: "bioeyes-row" },
                  sess.scheduler && h4(Badge, { tone: "info" }, String(sess.scheduler).toUpperCase()),
                  h4(Badge, { tone: statusTone(sess.state || "connected") }, humanizeSshState(sess.state))
                )
              ),
              sess.home && h4(Line, { label: "\u4E3B\u76EE\u5F55", raw: true, value: sess.home }),
              sess.hostKeyFingerprint && h4(
                "span",
                { className: "bioeyes-mono bioeyes-muted", title: sess.hostKeyFingerprint },
                `\u6307\u7EB9\uFF1A${shortHash(sess.hostKeyFingerprint, 20)}\u2026`
              ),
              h4(
                "div",
                { className: "bioeyes-row" },
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  onClick: () => {
                    researchStore.setSelectedSshSession(sess.sessionId);
                    setFilesMode("remote");
                    if (sess.home) {
                      setRemotePath(sess.home);
                      setRemotePathDraft(sess.home);
                    }
                    researchStore.setSshModalOpen(false);
                  }
                }, isSelected ? "\u5F53\u524D\u6D4F\u89C8\u4E2D" : "\u5207\u6362\u6D4F\u89C8"),
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: sshBusy,
                  onClick: () => runSshAction({ action: "redetect-scheduler", sshSessionId: sess.sessionId }, { successText: "\u5DF2\u91CD\u65B0\u68C0\u6D4B\u8C03\u5EA6\u5668\u3002" })
                }, "\u91CD\u68C0\u8C03\u5EA6\u5668"),
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: sshBusy,
                  onClick: () => runSshAction({ action: "reconnect", sshSessionId: sess.sessionId }, { successText: "\u5DF2\u53D1\u8D77\u91CD\u8FDE\u3002" })
                }, "\u91CD\u8FDE"),
                h4("button", {
                  type: "button",
                  className: "bioeyes-btn-danger bioeyes-btn-compact",
                  disabled: sshBusy,
                  onClick: () => runSshAction({ action: "disconnect", sshSessionId: sess.sessionId }, { successText: "\u5DF2\u65AD\u5F00 SSH \u8FDE\u63A5\u3002" })
                }, "\u65AD\u5F00")
              )
            );
          })
        )
      )
    );
  };
  const renderTransferConfirmModal = () => {
    if (!transferConfirmModal) return null;
    const modal = transferConfirmModal;
    const isUpload = modal.direction === "upload";
    const clusterHost = modal.cluster?.host || "\u5F53\u524D\u96C6\u7FA4";
    const clusterPort = modal.cluster?.port || 22;
    const clusterUser = modal.cluster?.username || "";
    const clusterEndpoint = clusterUser ? `${clusterUser}@${clusterHost}:${clusterPort}` : `${clusterHost}:${clusterPort}`;
    const fingerprintText = modal.cluster?.hostKeyFingerprint || "\u672A\u8BB0\u5F55\u4E3B\u673A\u6307\u7EB9";
    const policyOptions = [
      {
        value: "skip",
        label: "\u4FDD\u7559\u539F\u6587\u4EF6\uFF08\u4E0D\u8986\u76D6\uFF0C\u9ED8\u8BA4\uFF09",
        hint: "\u76EE\u6807\u4F4D\u7F6E\u5B58\u5728\u540C\u540D\u6587\u4EF6\u65F6\u4FDD\u7559\u539F\u59CB\u5B57\u8282\u4E0D\u53D8\uFF0C\u4E0D\u6267\u884C\u8986\u76D6\u3002"
      },
      {
        value: "rename",
        label: "\u81EA\u52A8\u6539\u540D\u4FDD\u5B58",
        hint: modal.suggestedRenamePath ? `\u82E5\u5B58\u5728\u540C\u540D\u6587\u4EF6\uFF0C\u5C06\u6539\u540D\u4FDD\u5B58\u4E3A ${modal.suggestedRenamePath}\uFF0C\u540C\u65F6\u4FDD\u7559\u539F\u6587\u4EF6\u3002` : "\u82E5\u5B58\u5728\u540C\u540D\u6587\u4EF6\uFF0C\u81EA\u52A8\u751F\u6210\u65B0\u6587\u4EF6\u540D\u4FDD\u5B58\uFF0C\u540C\u65F6\u4FDD\u7559\u539F\u6587\u4EF6\u3002"
      },
      {
        value: "overwrite",
        label: "\u663E\u5F0F\u8986\u76D6\u76EE\u6807\u6587\u4EF6",
        hint: "\u4EC5\u5728\u60A8\u4E3B\u52A8\u9009\u62E9\u5E76\u786E\u8BA4\u540E\u66FF\u6362\u76EE\u6807\u4F4D\u7F6E\u7684\u540C\u540D\u6587\u4EF6\uFF08\u4E0D\u53EF\u64A4\u9500\uFF09\u3002"
      }
    ];
    return h4(
      "div",
      {
        className: "bioeyes-modal-backdrop",
        role: "presentation",
        onClick: (event) => {
          if (event.target === event.currentTarget && !modal.busy) {
            setTransferConfirmModal(null);
          }
        }
      },
      h4(
        "div",
        {
          className: "bioeyes-modal",
          role: "dialog",
          "aria-modal": true,
          "aria-label": isUpload ? "\u786E\u8BA4\u4E0A\u4F20\u6587\u4EF6\u4E0E\u51B2\u7A81\u7B56\u7565" : "\u786E\u8BA4\u4E0B\u8F7D\u6587\u4EF6\u4E0E\u51B2\u7A81\u7B56\u7565"
        },
        h4("h3", {}, isUpload ? "\u786E\u8BA4\u4E0A\u4F20\u6587\u4EF6\u5230\u96C6\u7FA4" : "\u786E\u8BA4\u4E0B\u8F7D\u6587\u4EF6\u5230\u672C\u5730"),
        h4("p", {}, isUpload ? "\u8BF7\u6838\u5BF9\u672C\u5730\u8DEF\u5F84\u3001\u76EE\u6807\u96C6\u7FA4\u8EAB\u4EFD\u4E0E\u8FDC\u7AEF\u8DEF\u5F84\uFF0C\u5E76\u9009\u62E9\u9047\u5230\u540C\u540D\u76EE\u6807\u6587\u4EF6\u65F6\u7684\u5904\u7406\u65B9\u5F0F\u3002" : "\u8BF7\u6838\u5BF9\u8FDC\u7AEF\u8DEF\u5F84\u3001\u6765\u6E90\u96C6\u7FA4\u8EAB\u4EFD\u4E0E\u672C\u5730\u4FDD\u5B58\u8DEF\u5F84\uFF0C\u5E76\u9009\u62E9\u9047\u5230\u540C\u540D\u76EE\u6807\u6587\u4EF6\u65F6\u7684\u5904\u7406\u65B9\u5F0F\u3002"),
        h4("div", { className: "bioeyes-card-subtle bioeyes-mono bioeyes-modal-details" }, [
          `\u672C\u5730\u8DEF\u5F84\uFF1A${rawText(modal.localPath)}`,
          `\u96C6\u7FA4\u8EAB\u4EFD\uFF1A${rawText(clusterEndpoint)}`,
          `\u4E3B\u673A\u6307\u7EB9\uFF1A${rawText(fingerprintText)}`,
          `\u8FDC\u7AEF\u8DEF\u5F84\uFF1A${rawText(modal.remotePath)}`
        ].join("\n")),
        modal.exists ? h4(
          "div",
          { className: "bioeyes-notice", role: "status" },
          h4("strong", {}, "\u68C0\u6D4B\u5230\u76EE\u6807\u4F4D\u7F6E\u5DF2\u5B58\u5728\u540C\u540D\u6587\u4EF6"),
          modal.existingEntry && h4(
            "div",
            { className: "bioeyes-muted bioeyes-mono", style: { marginTop: "4px" } },
            [
              modal.existingEntry.path ? `\u5DF2\u6709\u76EE\u6807\uFF1A${rawText(modal.existingEntry.path)}` : "",
              Number.isFinite(modal.existingEntry.size) ? `\u5927\u5C0F\uFF1A${formatBytes(modal.existingEntry.size)}` : "",
              modal.existingEntry.modifiedAt || modal.existingEntry.mtime ? `\u4FEE\u6539\u65F6\u95F4\uFF1A${formatDateTime(modal.existingEntry.modifiedAt || modal.existingEntry.mtime)}` : ""
            ].filter(Boolean).join(" \xB7 ")
          )
        ) : h4(
          "p",
          { className: "bioeyes-muted", style: { margin: 0 } },
          "\u9884\u68C0\u672A\u53D1\u73B0\u540C\u540D\u76EE\u6807\uFF1B\u82E5\u6B63\u5F0F\u5199\u5165\u524D\u51FA\u73B0\u540C\u540D\u6587\u4EF6\uFF0C\u4E5F\u5C06\u4E25\u683C\u6309\u4EE5\u4E0B\u7B56\u7565\u5904\u7406\u3002"
        ),
        h4(
          "fieldset",
          {
            className: "bioeyes-transfer-policy-group",
            "aria-label": "\u540C\u540D\u6587\u4EF6\u5904\u7406\u7B56\u7565"
          },
          h4("legend", { className: "bioeyes-muted" }, "\u540C\u540D\u6587\u4EF6\u5904\u7406\u7B56\u7565"),
          ...policyOptions.map((opt) => h4(
            "label",
            {
              key: opt.value,
              className: `bioeyes-transfer-policy-option ${modal.conflictPolicy === opt.value ? "bioeyes-transfer-policy-option-active" : ""}`
            },
            h4("input", {
              type: "radio",
              name: "bioeyes-transfer-conflict-policy",
              value: opt.value,
              checked: modal.conflictPolicy === opt.value,
              disabled: modal.busy,
              onChange: () => setTransferConfirmModal((prev) => prev ? { ...prev, conflictPolicy: opt.value } : null),
              style: { minHeight: "auto", width: "auto" }
            }),
            h4(
              "div",
              { className: "bioeyes-stack", style: { gap: "2px" } },
              h4("strong", {}, opt.label),
              h4("span", { className: "bioeyes-muted" }, opt.hint)
            )
          ))
        ),
        h4(
          "div",
          { className: "bioeyes-row", style: { justifyContent: "flex-end", marginTop: "4px" } },
          h4("button", {
            type: "button",
            disabled: modal.busy,
            onClick: () => setTransferConfirmModal(null)
          }, "\u53D6\u6D88"),
          h4("button", {
            type: "button",
            className: modal.conflictPolicy === "overwrite" ? "bioeyes-btn-danger" : "bioeyes-research-primary",
            disabled: modal.busy,
            onClick: () => handleConfirmTransfer()
          }, modal.busy ? "\u6B63\u5728\u52A0\u5165\u961F\u5217\u2026" : modal.conflictPolicy === "overwrite" ? isUpload ? "\u786E\u8BA4\u8986\u76D6\u5E76\u4E0A\u4F20" : "\u786E\u8BA4\u8986\u76D6\u5E76\u4E0B\u8F7D" : isUpload ? "\u786E\u8BA4\u4E0A\u4F20" : "\u786E\u8BA4\u4E0B\u8F7D")
        )
      )
    );
  };
  return h4(
    "section",
    {
      className: "bioeyes-workbench-page",
      "aria-label": "\u96C6\u7FA4\u4E0E\u6587\u4EF6",
      "data-workbench-page": "files"
    },
    renderClusterStrip(),
    renderJobsMonitorBar(),
    ensureError && h4(
      "div",
      { className: "bioeyes-inline-drawer" },
      h4(
        "div",
        { className: "bioeyes-row-between" },
        h4("span", { role: "alert" }, `\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u542F\u52A8\u5F02\u5E38\uFF1A${ensureError}`),
        h4("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: ensuringBackend,
          onClick: () => {
            ensureAttemptedRef.current = true;
            return ensureBackendNow();
          }
        }, ensuringBackend ? "\u91CD\u8BD5\u4E2D\u2026" : "\u91CD\u8BD5\u8FDE\u63A5")
      )
    ),
    renderJobsDrawer(),
    h4(
      "div",
      { className: "bioeyes-files-grid" },
      renderLocalPane(),
      renderRemotePane(),
      renderPreviewPane()
    ),
    renderTransferStrip(),
    renderSshModal(),
    renderTransferConfirmModal(),
    h4(ConfirmModal, {
      open: batchCancelConfirm,
      title: "\u786E\u8BA4\u53D6\u6D88\u5168\u90E8\u8FDB\u884C\u4E2D\u7684\u4F20\u8F93\uFF1F",
      description: "\u5C06\u9010\u6761\u53D6\u6D88\u5F53\u524D\u96C6\u7FA4\u961F\u5217\u4E2D\u6392\u961F\u3001\u4F20\u8F93\u4E2D\u3001\u91CD\u8BD5\u4E2D\u4E0E\u5DF2\u6682\u505C\u7684\u4EFB\u52A1\uFF1B\u5DF2\u4F20\u8F93\u7684\u5B57\u8282\u4F1A\u4FDD\u7559\u5728\u4E34\u65F6\u6587\u4EF6\u91CC\uFF0C\u4F46\u4E0D\u4F1A\u7EE7\u7EED\u4F20\u8F93\u3002",
      details: `${cancellableTransfers.length} \u9879\u4EFB\u52A1\u5F85\u53D6\u6D88`,
      confirmLabel: "\u5168\u90E8\u53D6\u6D88",
      danger: true,
      busy: transferBatchBusy,
      onConfirm: () => {
        setBatchCancelConfirm(false);
        void handleTransferBatch("cancelAll");
      },
      onCancel: () => {
        if (!transferBatchBusy) setBatchCancelConfirm(false);
      }
    }),
    h4(ConfirmModal, {
      open: Boolean(hostKeyPrompt),
      title: hostKeyPrompt?.mismatch ? "\u8B66\u544A\uFF1ASSH \u4E3B\u673A\u6307\u7EB9\u53D1\u751F\u53D8\u5316" : "\u9996\u6B21\u8FDE\u63A5\uFF1A\u8BF7\u6838\u5BF9 SSH \u4E3B\u673A\u6307\u7EB9",
      description: hostKeyPrompt?.error || "\u8BF7\u4E0E\u96C6\u7FA4\u7BA1\u7406\u5458\u6838\u5BF9\u4EE5\u4E0B SHA-256 \u4E3B\u673A\u6307\u7EB9\u540E\u518D\u786E\u8BA4\u4FE1\u4EFB\u3002",
      details: hostKeyPrompt?.mismatch ? `\u539F\u8BB0\u5F55\u6307\u7EB9\uFF1A${hostKeyPrompt.expected}
\u5F53\u524D\u670D\u52A1\u5668\u6307\u7EB9\uFF1A${hostKeyPrompt.fingerprint}` : `\u670D\u52A1\u5668\u6307\u7EB9\uFF1A${hostKeyPrompt?.fingerprint || ""}`,
      confirmLabel: "\u4FE1\u4EFB\u6307\u7EB9\u5E76\u7EE7\u7EED",
      danger: Boolean(hostKeyPrompt?.mismatch),
      busy: sshBusy,
      onConfirm: handleAcceptHostKey,
      onCancel: () => setHostKeyPrompt(null)
    })
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-library.mjs
var import_react6 = __toESM(require("react"), 1);

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-locator.mjs
function researchLocatorParts(locator = {}) {
  const parts = [];
  if (locator.page) parts.push(`\u7B2C ${locator.page} \u9875`);
  if (locator.heading) parts.push(`\u7AE0\u8282\uFF1A${locator.heading}`);
  if (locator.symbol) parts.push(`\u7B26\u53F7\uFF1A${locator.symbol}`);
  if (locator.cell !== void 0 && locator.cell !== null) parts.push(`\u5355\u5143\u683C #${locator.cell}`);
  if (locator.lineStart) parts.push(`\u884C\u53F7 ${locator.lineStart}\u2013${locator.lineEnd ?? locator.lineStart}`);
  return parts;
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-icons.mjs
var import_react5 = __toESM(require("react"), 1);
var h5 = import_react5.default.createElement;
var GLYPHS = Object.freeze({
  workbench: [
    ["path", { d: "M9 3h6" }],
    ["path", { d: "M10 3v4.2L5.7 16a2.8 2.8 0 0 0 2.5 4h7.6a2.8 2.8 0 0 0 2.5-4L14 7.2V3" }],
    ["path", { d: "M8.1 14h7.8" }]
  ],
  experiments: [
    ["path", { d: "M9 3h6" }],
    ["path", { d: "M10 3v4.2L5.7 16a2.8 2.8 0 0 0 2.5 4h7.6a2.8 2.8 0 0 0 2.5-4L14 7.2V3" }],
    ["path", { d: "M8.1 14h7.8" }]
  ],
  files: [
    ["path", { d: "M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5v8A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z" }],
    ["path", { d: "M4 10h16" }]
  ],
  library: [
    ["path", { d: "M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21z" }],
    ["path", { d: "M5 5.5v13" }],
    ["path", { d: "M9 7h6" }],
    ["path", { d: "M9 10h6" }]
  ],
  starter: [
    ["path", { d: "m12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4z" }],
    ["path", { d: "m19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6z" }]
  ],
  skills: [
    ["path", { d: "M14.5 5.5a3.2 3.2 0 0 0-4.1 4.1L4 16v4h4l6.4-6.4a3.2 3.2 0 0 0 4.1-4.1l-2.2 2.2-2.2-2.2z" }],
    ["path", { d: "m5 19 2-2" }]
  ],
  templates: [
    ["rect", { x: "6", y: "3", width: "12", height: "16", rx: "1.5" }],
    ["path", { d: "M9 7h6M9 10h6M9 13h4" }],
    ["path", { d: "M4 6v14a1 1 0 0 0 1 1h11" }]
  ],
  corpus: [
    ["path", { d: "M4 5.5A2.5 2.5 0 0 1 6.5 3H19v17H6.5A2.5 2.5 0 0 0 4 22z" }],
    ["path", { d: "M4 5.5v14" }],
    ["path", { d: "M8 7h7M8 10h7M8 13h5" }]
  ],
  update: [
    ["path", { d: "M20 11a8 8 0 0 0-14.9-4M4 4v4h4" }],
    ["path", { d: "M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4" }]
  ]
});
function ResearchIcon({ kind = "workbench", size = 18, className = "bioeyes-native-icon", ...props }) {
  const children = GLYPHS[kind] || GLYPHS.workbench;
  return h5("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    focusable: "false",
    "aria-hidden": true,
    className,
    ...props
  }, ...children.map(([tag, attrs], index) => h5(tag, { ...attrs, key: `${kind}-${index}` })));
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-library.mjs
var h6 = import_react6.default.createElement;
var SKILL_STATUSES = [
  ["", "\u5168\u90E8\u72B6\u6001"],
  ["active", "\u5DF2\u6DFB\u52A0"],
  ["inactive", "\u672A\u6DFB\u52A0"]
];
function buildSearchScopeKey({ sessionId, projectId, query, scope, includePublic, includeWeb }) {
  return JSON.stringify([
    String(sessionId || ""),
    String(projectId || ""),
    String(query || ""),
    String(scope || ""),
    Boolean(includePublic),
    Boolean(includeWeb)
  ]);
}
function LibraryPage({
  sessionId,
  overview,
  bridge,
  activeResearchEnabled,
  activeProjectId,
  activeSessionCwd,
  shared,
  resourcesRev,
  manualRefresh,
  actionBusy,
  requestBusy,
  onBridgeUpdated,
  onRefresh,
  onShowToast,
  onRequestConfirm,
  onSendToChat
}) {
  const mountedRef = useMountedRef();
  const bridgeInfo = backendStatusInfo(bridge);
  const sources = Array.isArray(overview?.sources) ? overview.sources : [];
  const resSummary = overview?.resources || {};
  const retrievalStatus = overview?.retrieval || null;
  const [category, setCategory] = (0, import_react6.useState)(() => ["starter", "skills", "templates", "corpus"].includes(shared.libraryCategory) ? shared.libraryCategory : "starter");
  const [skillCategory, setSkillCategory] = (0, import_react6.useState)("");
  const [skillSubcategory, setSkillSubcategory] = (0, import_react6.useState)("");
  const [skillStatus, setSkillStatus] = (0, import_react6.useState)("");
  const [searchDrafts, setSearchDrafts] = (0, import_react6.useState)({ skills: "", templates: "", corpus: "" });
  const searchSection = category === "starter" ? "skills" : category;
  const searchDraft = searchDrafts[searchSection];
  const setSearchDraft = (value) => setSearchDrafts((prev) => ({ ...prev, [searchSection]: value }));
  const [includePublicApi, setIncludePublicApi] = (0, import_react6.useState)(false);
  const [officialWebSearch, setOfficialWebSearch] = (0, import_react6.useState)(false);
  const [corpusScopeFilter, setCorpusScopeFilter] = (0, import_react6.useState)("");
  const [resourceQuery, setResourceQuery] = (0, import_react6.useState)("");
  const [catalogPage, setCatalogPage] = (0, import_react6.useState)(null);
  const [catalogFacets, setCatalogFacets] = (0, import_react6.useState)(null);
  const catalogRequest = (0, import_react6.useRef)(null);
  const pendingSkillJumpRef = (0, import_react6.useRef)("");
  const [resourcesLoading, setResourcesLoading] = (0, import_react6.useState)(false);
  const [loadingMore, setLoadingMore] = (0, import_react6.useState)(false);
  const [resourcesError, setResourcesError] = (0, import_react6.useState)("");
  const [selectedResourceId, setSelectedResourceId] = (0, import_react6.useState)("");
  const [resourceDetail, setResourceDetail] = (0, import_react6.useState)(null);
  const [detailViewMode, setDetailViewMode] = (0, import_react6.useState)("zh");
  const [templatesQuery, setTemplatesQuery] = (0, import_react6.useState)("");
  const [templatesCategory, setTemplatesCategory] = (0, import_react6.useState)("");
  const [templatesData, setTemplatesData] = (0, import_react6.useState)(null);
  const [templatesStage, setTemplatesStage] = (0, import_react6.useState)("");
  const [templatesError, setTemplatesError] = (0, import_react6.useState)("");
  const [selectedTemplateId, setSelectedTemplateId] = (0, import_react6.useState)("");
  const [templateViewMode, setTemplateViewMode] = (0, import_react6.useState)("zh");
  const templatesBackendReady = bridgeInfo.phase === "ready";
  const [wfRunParams, setWfRunParams] = (0, import_react6.useState)({});
  const [wfRunJson, setWfRunJson] = (0, import_react6.useState)({});
  const [wfRunOp, setWfRunOp] = (0, import_react6.useState)({ templateId: "", busy: "", error: "", preflightText: "", run: null, status: null, statusError: "", log: null });
  const [retrievalSearch, setRetrievalSearch] = (0, import_react6.useState)({ query: "", official: false, scope: "", api: false });
  const [retrievalRefresh, setRetrievalRefresh] = (0, import_react6.useState)(0);
  const [retrievalState, setRetrievalState] = (0, import_react6.useState)(null);
  const [retrievalLoading, setRetrievalLoading] = (0, import_react6.useState)(false);
  const [retrievalError, setRetrievalError] = (0, import_react6.useState)("");
  const [selectedHitKey, setSelectedHitKey] = (0, import_react6.useState)("");
  const resultPreviewRef = (0, import_react6.useRef)(null);
  const overviewAwaitingSession = Boolean(
    sessionId && overview?.activeSession && overview.activeSession.sessionId !== sessionId
  );
  const hasProjectScope = Boolean(activeResearchEnabled && sessionId && activeProjectId && !overviewAwaitingSession);
  const submittedScope = {
    sessionId: sessionId || "",
    projectId: activeProjectId || "",
    query: retrievalSearch.query,
    scope: retrievalSearch.scope,
    includePublic: retrievalSearch.api,
    includeWeb: retrievalSearch.official
  };
  const currentSearchScopeKey = buildSearchScopeKey(submittedScope);
  const latestSearchContextRef = (0, import_react6.useRef)(null);
  latestSearchContextRef.current = { ...submittedScope, scopeKey: currentSearchScopeKey };
  const filtersChanged = Boolean(retrievalSearch.query && (retrievalSearch.official !== officialWebSearch || !officialWebSearch && (retrievalSearch.scope !== corpusScopeFilter || retrievalSearch.api !== includePublicApi)));
  const [addCorpusOpen, setAddCorpusOpen] = (0, import_react6.useState)(false);
  const [corpusSourcesExpanded, setCorpusSourcesExpanded] = (0, import_react6.useState)(false);
  const [corpusRootDraft, setCorpusRootDraft] = (0, import_react6.useState)("");
  const [corpusScopeDraft, setCorpusScopeDraft] = (0, import_react6.useState)(() => hasProjectScope ? "project" : "public");
  const [pickingDir, setPickingDir] = (0, import_react6.useState)(false);
  const [mediaImportModal, setMediaImportModal] = (0, import_react6.useState)(null);
  (0, import_react6.useEffect)(() => {
    if (sources.length > 0) setCorpusSourcesExpanded(true);
  }, [sources.length]);
  (0, import_react6.useEffect)(() => {
    if (shared.libraryCategory && ["starter", "skills", "templates", "corpus"].includes(shared.libraryCategory)) {
      setCategory(shared.libraryCategory);
      researchStore.setLibraryCategory("");
    }
  }, [shared.libraryCategory]);
  (0, import_react6.useEffect)(() => {
    setCorpusRootDraft("");
  }, [sessionId]);
  (0, import_react6.useEffect)(() => {
    if (overviewAwaitingSession) return;
    if (hasProjectScope && activeSessionCwd && !corpusRootDraft) {
      setCorpusScopeDraft("project");
    } else if (!hasProjectScope) {
      setCorpusScopeDraft("public");
      setCorpusScopeFilter((previous) => previous === "project" ? "" : previous);
    }
  }, [hasProjectScope, activeSessionCwd, overviewAwaitingSession]);
  (0, import_react6.useEffect)(() => {
    setMediaImportModal((prev) => {
      if (!prev) return prev;
      if (prev.boundSessionId && prev.boundSessionId !== sessionId) return null;
      if (prev.boundProjectId && (!sessionId || overview?.activeSession?.sessionId === sessionId && prev.boundProjectId !== activeProjectId)) {
        return null;
      }
      return prev;
    });
  }, [sessionId, activeProjectId, overview?.activeSession?.sessionId]);
  (0, import_react6.useEffect)(() => {
    if (!mediaImportModal) return void 0;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape" && !mediaImportModal.busy) {
        event.preventDefault?.();
        setMediaImportModal(null);
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
    };
  }, [mediaImportModal]);
  const skillSection = category === "starter" || category === "skills";
  const recommended = category === "starter";
  const catalogScope = JSON.stringify([category, resourceQuery, skillCategory, skillSubcategory, skillStatus]);
  const liveCatalogScope = (0, import_react6.useRef)(catalogScope);
  liveCatalogScope.current = catalogScope;
  const catalogQuery = {
    q: resourceQuery || void 0,
    kind: "skill",
    category: skillCategory || void 0,
    subcategory: skillSubcategory || void 0,
    status: skillStatus || void 0,
    recommended: recommended ? "true" : void 0,
    limit: 32
  };
  (0, import_react6.useEffect)(() => {
    if (!skillSection) return void 0;
    const controller = new AbortController();
    const request = { scope: catalogScope, next: null };
    catalogRequest.current = request;
    const isCurrent = () => catalogRequest.current === request && liveCatalogScope.current === request.scope;
    setResourcesLoading(true);
    setLoadingMore(false);
    setResourcesError("");
    getJson("global/resources", { ...catalogQuery, cursor: 0 }, controller.signal).then((data) => {
      if (!isCurrent()) return;
      const items = Array.isArray(data?.resources) ? data.resources : [];
      setCatalogPage({ scope: request.scope, data: { ...data, resources: items } });
      if (data.summary) setCatalogFacets({ category: skillCategory, recommended, data: data.summary });
      const pendingId = pendingSkillJumpRef.current;
      if (pendingId && items.some((i) => i.id === pendingId)) {
        pendingSkillJumpRef.current = "";
        setSelectedResourceId(pendingId);
      } else {
        setSelectedResourceId((prev) => prev && items.some((i) => i.id === prev) ? prev : items[0]?.id || "");
      }
      setResourcesLoading(false);
    }).catch((error) => {
      if (isCurrent() && !controller.signal.aborted) {
        setResourcesError(errText(error));
        setResourcesLoading(false);
      }
    });
    return () => {
      if (catalogRequest.current === request) catalogRequest.current = null;
      controller.abort();
      request.next?.abort();
    };
  }, [skillSection, catalogScope, resourcesRev, manualRefresh]);
  (0, import_react6.useEffect)(() => {
    setDetailViewMode("zh");
  }, [selectedResourceId]);
  (0, import_react6.useEffect)(() => {
    if (category !== "starter" && category !== "skills" || !selectedResourceId) {
      setResourceDetail(null);
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    getJson("global/resources", { id: selectedResourceId }, controller.signal).then((data) => {
      if (active) setResourceDetail(data?.resource || null);
    }).catch(() => {
      if (active) setResourceDetail(null);
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [category, selectedResourceId, resourcesRev]);
  (0, import_react6.useEffect)(() => {
    if (category !== "templates") return void 0;
    let active = true;
    const controller = new AbortController();
    async function loadTemplates() {
      setTemplatesError("");
      setTemplatesStage(templatesBackendReady ? "templates" : "backend");
      try {
        if (!templatesBackendReady) {
          const started = await ensureBackendSilently(bridge);
          if (!active) return;
          if (started?.bridge) onBridgeUpdated?.(started.bridge);
          setTemplatesStage("templates");
        }
        const data = await getJson("global/templates", {
          q: templatesQuery || void 0,
          category: templatesCategory || void 0
        }, controller.signal);
        if (!active) return;
        if (data?.bridgeReady === false) throw new Error("\u5185\u7F6E\u6A21\u677F\u670D\u52A1\u5C1A\u672A\u5C31\u7EEA\uFF0C\u8BF7\u91CD\u8BD5\u52A0\u8F7D\u3002");
        const list = Array.isArray(data?.templates) ? data.templates : [];
        setTemplatesData(data);
        setSelectedTemplateId((prev) => prev && list.some((t) => t.id === prev) ? prev : list[0]?.id || "");
      } catch (error) {
        if (active) setTemplatesError(errText(error));
      } finally {
        if (active) setTemplatesStage("");
      }
    }
    void loadTemplates();
    return () => {
      active = false;
      controller.abort();
    };
  }, [category, templatesQuery, templatesCategory, templatesBackendReady, manualRefresh]);
  (0, import_react6.useEffect)(() => {
    setRetrievalState(null);
    setSelectedHitKey("");
    if (!retrievalSearch.query) {
      setRetrievalError("");
      setRetrievalLoading(false);
      return void 0;
    }
    if ((retrievalSearch.official || retrievalSearch.api) && (retrievalSearch.sessionId !== sessionId || retrievalSearch.projectId !== activeProjectId)) {
      setRetrievalError("");
      setRetrievalLoading(false);
      return void 0;
    }
    if (overviewAwaitingSession) {
      setRetrievalError("");
      setRetrievalLoading(true);
      return void 0;
    }
    if (!retrievalSearch.official && retrievalSearch.scope === "project" && !hasProjectScope) {
      setRetrievalError("\u5728\u5F53\u524D\u4F1A\u8BDD\u7ED1\u5B9A\u79D1\u7814\u4EFB\u52A1\u540E\uFF0C\u5373\u53EF\u68C0\u7D22\u9879\u76EE\u5E93\u3002");
      setRetrievalLoading(false);
      return void 0;
    }
    let active = true;
    const controller = new AbortController();
    const requestScope = {
      sessionId: sessionId || "",
      projectId: activeProjectId || "",
      query: retrievalSearch.query,
      scope: retrievalSearch.scope || "",
      includePublic: Boolean(retrievalSearch.api),
      includeWeb: Boolean(retrievalSearch.official)
    };
    const requestScopeKey = buildSearchScopeKey(requestScope);
    setRetrievalLoading(true);
    setRetrievalError("");
    const route = retrievalSearch.official ? "global/web-search" : "global/search";
    const params = retrievalSearch.official ? { q: retrievalSearch.query } : {
      q: retrievalSearch.query,
      scope: retrievalSearch.scope || void 0,
      projectId: activeProjectId || void 0,
      api: retrievalSearch.api ? "true" : "false"
    };
    getJson(route, params, controller.signal).then((data) => {
      if (!active || latestSearchContextRef.current.scopeKey !== requestScopeKey) return;
      const hits2 = Array.isArray(data?.hits) ? data.hits : [];
      setRetrievalState({
        scopeKey: requestScopeKey,
        projectId: requestScope.projectId,
        sessionId: requestScope.sessionId,
        query: requestScope.query,
        scope: requestScope.scope,
        includePublic: requestScope.includePublic,
        includeWeb: requestScope.includeWeb,
        data
      });
      setSelectedHitKey(hits2[0] ? hits2[0].id || "hit-0" : "");
      setRetrievalLoading(false);
    }).catch((error) => {
      if (active && !controller.signal.aborted && latestSearchContextRef.current.scopeKey === requestScopeKey) {
        setRetrievalState(null);
        setSelectedHitKey("");
        setRetrievalError(errText(error));
        setRetrievalLoading(false);
      }
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [retrievalSearch, sessionId, activeProjectId, overviewAwaitingSession, hasProjectScope, retrievalRefresh]);
  function triggerRetrievalSearch(qText) {
    const clean = String(qText || "").trim();
    const next = {
      query: clean,
      official: officialWebSearch,
      scope: corpusScopeFilter,
      api: includePublicApi,
      sessionId,
      projectId: activeProjectId
    };
    setCategory("corpus");
    if (next.query === retrievalSearch.query && next.official === retrievalSearch.official && next.scope === retrievalSearch.scope && next.api === retrievalSearch.api && next.sessionId === retrievalSearch.sessionId && next.projectId === retrievalSearch.projectId) {
      setRetrievalRefresh((n) => n + 1);
    } else {
      setRetrievalSearch(next);
    }
  }
  function handleUnifiedSearchSubmit(event) {
    event.preventDefault();
    const trimmed = searchDraft.trim();
    if (category === "corpus") {
      if (!trimmed && officialWebSearch) {
        onShowToast("error", "\u8BF7\u8F93\u5165\u8981\u8FDB\u884C\u5B98\u65B9\u8054\u7F51\u68C0\u7D22\u7684\u5173\u952E\u8BCD\u3002");
        return;
      }
      triggerRetrievalSearch(trimmed);
      return;
    }
    if (category === "templates") {
      setTemplatesQuery(trimmed);
      return;
    }
    setResourceQuery(trimmed);
  }
  function clearSearch() {
    setSearchDraft("");
    if (category === "corpus") triggerRetrievalSearch("");
    else if (category === "templates") setTemplatesQuery("");
    else setResourceQuery("");
  }
  function copyPromptText(promptText, label = "\u793A\u4F8B\u6307\u4EE4") {
    const clean = String(promptText || "").trim();
    if (!clean) return;
    try {
      const writeText = globalThis.navigator?.clipboard?.writeText;
      if (typeof writeText === "function") {
        void Promise.resolve(writeText.call(globalThis.navigator.clipboard, clean)).catch(() => {
        });
      }
    } catch {
    }
    onShowToast?.("ok", `\u5DF2\u590D\u5236${label}\uFF0C\u53EF\u76F4\u63A5\u7C98\u8D34\u5230 DSH \u4F1A\u8BDD\u4F7F\u7528\u3002`);
  }
  function handleJumpRelatedSkill(rel) {
    if (!rel?.id) return;
    setDetailViewMode("zh");
    if (resourceItems.some((item) => item.id === rel.id)) {
      setSelectedResourceId(rel.id);
      return;
    }
    const queryText = String(rel.query || rel.ref || "").trim();
    pendingSkillJumpRef.current = rel.id;
    setCategory("skills");
    setSkillCategory("");
    setSkillSubcategory("");
    setSkillStatus("");
    setSearchDrafts((prev) => ({ ...prev, skills: queryText }));
    setResourceQuery(queryText);
  }
  async function handleLoadMoreSkills() {
    const request = catalogRequest.current;
    if (!request || request.scope !== catalogScope || request.next || resourcesLoading || resourcesData?.nextCursor == null) return;
    const controller = new AbortController();
    request.next = controller;
    const isCurrent = () => catalogRequest.current === request && liveCatalogScope.current === request.scope;
    setLoadingMore(true);
    setResourcesError("");
    try {
      const data = await getJson("global/resources", { ...catalogQuery, cursor: resourcesData.nextCursor }, controller.signal);
      if (!isCurrent() || !mountedRef.current) return;
      const appended = Array.isArray(data?.resources) ? data.resources : [];
      setCatalogPage((prev) => {
        if (prev?.scope !== request.scope) return prev;
        const seen = new Set(prev.data.resources.map((i) => i.id));
        const resources = [...prev.data.resources, ...appended.filter((i) => !seen.has(i.id))];
        return { ...prev, data: { ...prev.data, ...data, resources } };
      });
    } catch (error) {
      if (isCurrent() && mountedRef.current) setResourcesError(errText(error));
    } finally {
      if (isCurrent() && mountedRef.current) {
        request.next = null;
        setLoadingMore(false);
      }
    }
  }
  async function handlePickCorpusFolder() {
    setPickingDir(true);
    try {
      if (bridgeInfo.phase !== "ready") {
        const started = await ensureBackendSilently(bridge);
        if (!mountedRef.current) return;
        if (started?.bridge) onBridgeUpdated?.(started.bridge);
      }
      const res = await postJson("global/local-files", { action: "pickDirectory" });
      if (!mountedRef.current) return;
      if (!res?.cancelled && res?.path) {
        setCorpusRootDraft(res.path);
      }
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast("error", `\u9009\u62E9\u76EE\u5F55\u5931\u8D25\uFF1A${errText(error)}`);
    } finally {
      if (mountedRef.current) setPickingDir(false);
    }
  }
  async function handleConfirmMediaImport() {
    if (!mediaImportModal?.source?.id || !mediaImportModal.checked) return;
    const liveCtx = latestSearchContextRef.current;
    if (mediaImportModal.boundSessionId && mediaImportModal.boundSessionId !== liveCtx.sessionId || mediaImportModal.boundProjectId && (!liveCtx.sessionId || mediaImportModal.boundProjectId !== liveCtx.projectId)) {
      setMediaImportModal(null);
      onShowToast("error", "\u5F53\u524D\u4F1A\u8BDD\u6216\u9879\u76EE\u5DF2\u5207\u6362\uFF0C\u5DF2\u53D6\u6D88\u65E7\u76EE\u6807\u7684\u591A\u5A92\u4F53\u6279\u91CF\u5BFC\u5165\u786E\u8BA4\uFF0C\u8BF7\u91CD\u65B0\u64CD\u4F5C\u3002");
      return;
    }
    const src = mediaImportModal.source;
    setMediaImportModal((prev) => prev ? { ...prev, busy: true } : null);
    try {
      await postLocalAction({
        action: "importCorpus",
        sourceId: src.id,
        mediaExplicit: true,
        confirm: true,
        ...src.scope === "project" && activeResearchEnabled && (!src.projectId || src.projectId === activeProjectId) ? { sessionId } : {}
      });
      if (!mountedRef.current) return;
      onShowToast("ok", `\u5DF2\u89E6\u53D1\u300C${sourceLabel(src)}\u300D\u663E\u5F0F\u6279\u91CF\u591A\u5A92\u4F53\u5165\u5E93\u3002`);
      setMediaImportModal(null);
    } catch (error) {
      if (!mountedRef.current) return;
      onShowToast("error", `\u6279\u91CF\u5BFC\u5165\u591A\u5A92\u4F53\u5931\u8D25\uFF1A${errText(error)}`);
      setMediaImportModal(null);
    }
  }
  const resourcesData = catalogPage?.scope === catalogScope ? catalogPage.data : null;
  const resourceItems = resourcesData?.resources || [];
  const selectedSkill = resourceItems.some((item) => item.id === selectedResourceId) && resourceDetail?.id === selectedResourceId ? resourceDetail : resourceItems.find((item) => item.id === selectedResourceId) || null;
  const skillCategories = catalogFacets?.data?.categories || [];
  const skillSubcategories = catalogFacets?.category === skillCategory && catalogFacets?.recommended === recommended ? [...new Map((catalogFacets.data.subcategories || []).map((item) => [item.id, item])).values()] : [];
  const hasMoreSkills = resourcesData?.nextCursor !== null && resourcesData?.nextCursor !== void 0;
  const skillDetailIsMarkdown = Boolean(selectedSkill?.content && /\.(?:md|markdown)$/i.test(String(selectedSkill.path || "")));
  const templatesList = Array.isArray(templatesData?.templates) ? templatesData.templates : [];
  const templateCategories = Array.isArray(templatesData?.categories) ? templatesData.categories : [];
  const templateCategoryLabels = templatesData?.categoryLabelsZh || {};
  const selectedTemplate = templatesList.find((t) => t.id === selectedTemplateId) || templatesList[0] || null;
  const templateOriginal = templateViewMode === "source";
  const retrievalScopeMatches = Boolean(
    retrievalState && !retrievalLoading && !retrievalError && !overviewAwaitingSession && retrievalState.scopeKey === currentSearchScopeKey && retrievalState.sessionId === (sessionId || "") && retrievalState.projectId === (activeProjectId || "") && retrievalState.query === retrievalSearch.query && retrievalState.scope === retrievalSearch.scope && retrievalState.includePublic === retrievalSearch.api && retrievalState.includeWeb === retrievalSearch.official
  );
  const retrievalData = retrievalScopeMatches ? retrievalState.data : null;
  const hits = retrievalScopeMatches && Array.isArray(retrievalData?.hits) ? retrievalData.hits : [];
  const selectedHit = retrievalScopeMatches ? hits.find((hit, idx) => (hit.id || `hit-${idx}`) === selectedHitKey) || hits[0] || null : null;
  const degraded = isRetrievalDegraded(retrievalData);
  const degradedReasons = retrievalDegradedReasons(retrievalData);
  const channels = retrievalChannelsList(retrievalData);
  const renderLeftTree = () => h6(
    "aside",
    { className: "bioeyes-master-rail bioeyes-library-nav", "aria-label": "\u8D44\u6599\u5E93\u5206\u7C7B\u5BFC\u822A" },
    h6(
      "div",
      { className: "bioeyes-stack", style: { gap: "4px" } },
      h6("span", { className: "bioeyes-muted", style: { fontWeight: 600, padding: "2px 6px" } }, "\u6280\u80FD\u4E0E\u65B9\u6CD5"),
      h6(
        "button",
        {
          type: "button",
          className: category === "starter" ? "bioeyes-nav-item bioeyes-nav-item-active" : "bioeyes-nav-item",
          "aria-current": category === "starter" ? "true" : void 0,
          onClick: () => setCategory("starter")
        },
        h6("span", { className: "bioeyes-nav-label" }, h6(ResearchIcon, { kind: "starter", size: 15 }), h6("span", {}, "\u8D77\u6B65\u63A8\u8350")),
        h6("span", {}, String(resSummary.recommendedSkills?.length || 12))
      ),
      h6(
        "button",
        {
          type: "button",
          className: category === "skills" ? "bioeyes-nav-item bioeyes-nav-item-active" : "bioeyes-nav-item",
          "aria-current": category === "skills" ? "true" : void 0,
          onClick: () => setCategory("skills")
        },
        h6("span", { className: "bioeyes-nav-label" }, h6(ResearchIcon, { kind: "skills", size: 15 }), h6("span", {}, "\u5168\u90E8\u79D1\u7814\u6280\u80FD")),
        (resSummary.skillCount ?? catalogFacets?.data?.skills) != null && h6("span", {}, String(resSummary.skillCount ?? catalogFacets.data.skills))
      ),
      h6(
        "button",
        {
          type: "button",
          className: category === "templates" ? "bioeyes-nav-item bioeyes-nav-item-active" : "bioeyes-nav-item",
          "aria-current": category === "templates" ? "true" : void 0,
          onClick: () => setCategory("templates")
        },
        h6("span", { className: "bioeyes-nav-label" }, h6(ResearchIcon, { kind: "templates", size: 15 }), h6("span", {}, "\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F")),
        h6("span", {}, String(templatesData?.allTotal ?? 59))
      )
    ),
    h6(
      "div",
      { className: "bioeyes-status-section", style: { gap: "4px" } },
      h6("span", { className: "bioeyes-muted", style: { fontWeight: 600, padding: "2px 6px" } }, "\u672C\u5730\u6587\u732E\u4E0E\u4EE3\u7801\u5E93"),
      h6(
        "button",
        {
          type: "button",
          className: category === "corpus" ? "bioeyes-nav-item bioeyes-nav-item-active" : "bioeyes-nav-item",
          "aria-current": category === "corpus" ? "true" : void 0,
          onClick: () => setCategory("corpus")
        },
        h6("span", { className: "bioeyes-nav-label" }, h6(ResearchIcon, { kind: "corpus", size: 15 }), h6("span", {}, "\u672C\u5730\u6587\u732E\u4E0E\u4EE3\u7801\u5E93")),
        h6("span", {}, String(sources.length))
      ),
      h6("button", {
        type: "button",
        className: "bioeyes-dashed-btn bioeyes-btn-compact",
        onClick: () => {
          setCategory("corpus");
          setAddCorpusOpen((open) => !open);
        }
      }, "+ \u6DFB\u52A0\u6587\u732E/\u4EE3\u7801\u76EE\u5F55")
    )
  );
  const renderSearchBar = () => h6(
    "form",
    {
      className: "bioeyes-library-search",
      onSubmit: handleUnifiedSearchSubmit
    },
    h6("input", {
      className: "bioeyes-grow",
      value: searchDraft,
      onChange: (e) => setSearchDraft(e.target.value),
      placeholder: skillSection ? "\u641C\u7D22\u6280\u80FD\u540D\u79F0\u3001\u5DE5\u5177\u6216\u5173\u952E\u8BCD" : category === "templates" ? "\u641C\u7D22\u6A21\u677F\u540D\u79F0\u6216\u5173\u952E\u8BCD" : "\u641C\u7D22\u672C\u5730\u6587\u732E\u4E0E\u4EE3\u7801",
      "aria-label": "\u641C\u7D22\u79D1\u7814\u8D44\u6599\u5E93"
    }),
    h6("button", { type: "submit", className: "bioeyes-research-primary bioeyes-btn-compact" }, "\u68C0\u7D22"),
    Boolean(searchDraft || (skillSection ? resourceQuery : category === "templates" ? templatesQuery : retrievalSearch.query)) && h6("button", { type: "button", className: "bioeyes-btn-compact", onClick: clearSearch }, "\u6E05\u9664")
  );
  const selectFilter = (label, ariaLabel, value, onChange, options, disabled = false) => h6(
    "label",
    { className: "bioeyes-library-filter" },
    h6("span", {}, label),
    h6(
      "select",
      { value, "aria-label": ariaLabel, disabled, onChange: (event) => onChange(event.target.value) },
      ...options.map(([id, name2, disabledOption]) => h6("option", { key: id, value: id, disabled: disabledOption }, name2))
    )
  );
  const renderFilters = () => h6("div", { className: "bioeyes-library-filters" }, skillSection ? h6(
    import_react6.default.Fragment,
    {},
    selectFilter(
      "\u5927\u7C7B",
      "\u6280\u80FD\u5927\u7C7B",
      skillCategory,
      (value) => {
        setSkillCategory(value);
        setSkillSubcategory("");
      },
      [["", "\u5168\u90E8\u5927\u7C7B"], ...skillCategories.map((item) => [item.id, item.label || item.id])]
    ),
    selectFilter(
      "\u9886\u57DF",
      "\u6309\u7EC6\u5206\u9886\u57DF\u7B5B\u9009",
      skillSubcategory,
      setSkillSubcategory,
      [["", "\u5168\u90E8\u9886\u57DF"], ...skillSubcategories.map((item) => [item.id, item.label || item.id])],
      !skillSubcategories.length
    ),
    selectFilter("\u72B6\u6001", "\u6280\u80FD\u72B6\u6001", skillStatus, setSkillStatus, SKILL_STATUSES)
  ) : category === "templates" ? selectFilter(
    "\u5206\u7C7B",
    "\u6A21\u677F\u5206\u7C7B",
    templatesCategory,
    setTemplatesCategory,
    [["", "\u5168\u90E8\u6A21\u677F\u5206\u7C7B"], ...templateCategories.map((cat) => [cat, templateCategoryLabels[cat] || cat])]
  ) : h6(
    import_react6.default.Fragment,
    {},
    !officialWebSearch && selectFilter(
      "\u8303\u56F4",
      "\u8BED\u6599\u8303\u56F4",
      corpusScopeFilter,
      setCorpusScopeFilter,
      [
        ["", "\u5168\u90E8\u8303\u56F4"],
        ["public", "\u5171\u4EAB\u516C\u5171\u5E93"],
        ["project", hasProjectScope ? "\u5F53\u524D\u9879\u76EE\u5E93" : "\u5F53\u524D\u9879\u76EE\u5E93\uFF08\u9700\u7ED1\u5B9A\u79D1\u7814\u4EFB\u52A1\uFF09", !hasProjectScope]
      ]
    ),
    h6(
      "label",
      { className: "bioeyes-row bioeyes-muted" },
      h6("input", {
        type: "checkbox",
        checked: includePublicApi,
        disabled: officialWebSearch,
        onChange: (e) => setIncludePublicApi(e.target.checked),
        style: { minHeight: "auto", width: "auto" }
      }),
      "\u542B\u516C\u5F00\u5B66\u672F\u5E93"
    ),
    h6(
      "label",
      { className: "bioeyes-row bioeyes-muted" },
      h6("input", {
        type: "checkbox",
        checked: officialWebSearch,
        onChange: (e) => setOfficialWebSearch(e.target.checked),
        style: { minHeight: "auto", width: "auto" }
      }),
      "\u5B98\u65B9\u8054\u7F51\u68C0\u7D22"
    )
  ));
  const renderSkillsContent = () => h6(
    import_react6.default.Fragment,
    {},
    resourcesData && h6(
      "p",
      { className: "bioeyes-muted", role: "status", style: { margin: 0 } },
      `\u663E\u793A ${resourceItems.length} / \u5171 ${resourcesData.total ?? resourceItems.length} \u9879`,
      resourceQuery && ` \xB7 ${resourceQuery}`
    ),
    resourcesError && h6("p", { role: "alert", style: { margin: 0 } }, resourcesError),
    h6(
      "div",
      { className: "bioeyes-library-split bioeyes-library-skill-split" },
      // Left independently scrollable list
      h6(
        "div",
        { className: "bioeyes-library-list", role: "region", tabIndex: 0, "aria-label": "\u79D1\u7814\u6280\u80FD\u5217\u8868" },
        resourcesLoading && resourceItems.length === 0 && h6("p", { role: "status", className: "bioeyes-muted" }, "\u6B63\u5728\u52A0\u8F7D\u79D1\u7814\u6280\u80FD\u2026"),
        !resourcesLoading && resourceItems.length === 0 && !resourcesError && h6("p", { className: "bioeyes-muted" }, "\u5F53\u524D\u6761\u4EF6\u4E0B\u6CA1\u6709\u5339\u914D\u7684\u79D1\u7814\u6280\u80FD\u3002"),
        ...resourceItems.map((item, idx) => {
          const isSelected = item.id === selectedResourceId;
          const technicalTitle = resourceTitle(item, idx);
          const zhTitle = item.displayZh?.title || technicalTitle;
          const cardSummary = item.displayZh?.summary || rawText(item.description, "");
          const subLabel = item.displayZh?.subcategoryLabel || (item.subcategory ? rawText(item.subcategory) : "");
          return h6(
            "button",
            {
              key: item.id || idx,
              type: "button",
              className: isSelected ? "bioeyes-list-item bioeyes-list-item-active" : "bioeyes-list-item",
              "aria-pressed": isSelected,
              onClick: () => setSelectedResourceId(item.id)
            },
            h6(
              "div",
              { className: "bioeyes-row-between" },
              h6("strong", { className: "bioeyes-truncate", title: zhTitle }, zhTitle),
              h6(Badge, { tone: statusTone(item.status) }, item.active ? "\u5DF2\u6DFB\u52A0" : RESOURCE_LABELS[item.status] || text(item.status))
            ),
            zhTitle !== technicalTitle && h6("span", { className: "bioeyes-mono bioeyes-muted bioeyes-truncate" }, technicalTitle),
            h6(
              "div",
              { className: "bioeyes-row", style: { gap: "5px" } },
              item.recommended && h6(Badge, { tone: "info" }, "\u8D77\u6B65\u63A8\u8350"),
              subLabel && h6(Badge, { tone: "neutral" }, subLabel),
              item.displayZh?.primaryTool && h6(Badge, { tone: "neutral" }, rawText(item.displayZh.primaryTool)),
              item.license?.selected && h6("span", { className: "bioeyes-muted" }, rawText(item.license.selected))
            ),
            cardSummary && h6("span", { className: "bioeyes-muted bioeyes-clamp-2" }, rawText(cardSummary))
          );
        }),
        hasMoreSkills && h6("button", {
          type: "button",
          disabled: loadingMore,
          onClick: () => handleLoadMoreSkills()
        }, loadingMore ? "\u6B63\u5728\u52A0\u8F7D\u66F4\u591A\u2026" : `\u52A0\u8F7D\u66F4\u591A\uFF08\u5269\u4F59 ${Math.max(0, (resourcesData.total ?? 0) - resourceItems.length)} \u9879\uFF09`)
      ),
      // Right fixed-height inspector with internal scroll body + pinned action footer
      h6(
        "article",
        { key: selectedSkill?.id, className: "bioeyes-card bioeyes-library-inspector bioeyes-library-skill-inspector", "aria-label": "\u6280\u80FD\u8BE6\u60C5\u9884\u89C8" },
        !selectedSkill ? h6("p", { className: "bioeyes-muted" }, "\u5728\u5DE6\u4FA7\u9009\u62E9\u4E00\u9879\u79D1\u7814\u6280\u80FD\u4EE5\u67E5\u770B\u4E2D\u6587\u4ECB\u7ECD\u6216\u82F1\u6587\u539F\u7248 SKILL.md \u8BF4\u660E\u5E76\u51B3\u5B9A\u662F\u5426\u91C7\u7528\u3002") : (() => {
          const technicalTitle = resourceTitle(selectedSkill, 0);
          const zh = selectedSkill.displayZh || null;
          const displayTitle = zh?.title || technicalTitle;
          const hasChineseIntro = Boolean(zh?.hasChineseIntro);
          const skillContent = typeof selectedSkill.content === "string" ? selectedSkill.content : "";
          const originalGuideLabel = /[\u4e00-\u9fff]/.test(selectedSkill.description || "") ? "\u539F\u6587\u8C03\u7528\u8BF4\u660E" : "\u82F1\u6587\u8C03\u7528\u8BF4\u660E";
          const effectiveMode = !hasChineseIntro && detailViewMode === "zh" ? "en" : detailViewMode;
          const catDisplay = [zh?.categoryLabel || selectedSkill.category, zh?.subcategoryLabel || selectedSkill.subcategory].filter(Boolean).join(" / ");
          return h6(
            import_react6.default.Fragment,
            {},
            h6(
              "div",
              { className: "bioeyes-library-inspector-head" },
              h6(
                "div",
                { className: "bioeyes-row-between" },
                h6(
                  "div",
                  { className: "bioeyes-stack", style: { gap: "2px" } },
                  h6("h3", { style: { margin: 0 } }, displayTitle),
                  displayTitle !== technicalTitle && h6("span", { className: "bioeyes-mono bioeyes-muted bioeyes-truncate" }, technicalTitle)
                ),
                h6(
                  Badge,
                  { tone: selectedSkill.active ? "ok" : statusTone(selectedSkill.status) },
                  selectedSkill.active ? "\u5DF2\u6DFB\u52A0" : adoptionLabel(selectedSkill) || RESOURCE_LABELS[selectedSkill.status] || "\u5019\u9009"
                )
              ),
              selectedSkill.content && h6(
                "div",
                { className: "bioeyes-seg-pill", role: "group", "aria-label": "\u6280\u80FD\u8BE6\u60C5\u89C6\u56FE\u5207\u6362" },
                hasChineseIntro && h6("button", {
                  type: "button",
                  "aria-pressed": effectiveMode === "zh",
                  onClick: () => setDetailViewMode("zh")
                }, "\u4E2D\u6587\u4ECB\u7ECD"),
                skillDetailIsMarkdown && h6("button", {
                  type: "button",
                  "aria-pressed": effectiveMode === "en",
                  onClick: () => setDetailViewMode("en")
                }, originalGuideLabel),
                h6("button", {
                  type: "button",
                  "aria-pressed": effectiveMode === "raw",
                  onClick: () => setDetailViewMode("raw")
                }, "\u67E5\u770B\u539F\u6587")
              )
            ),
            h6(
              "div",
              { key: effectiveMode, className: "bioeyes-library-inspector-body", role: "region", tabIndex: 0, "aria-label": "\u6280\u80FD\u8BF4\u660E\u6B63\u6587" },
              selectedSkill.contentUnavailableReason && h6("p", { className: "bioeyes-muted", style: { margin: 0 } }, humanizeReason(selectedSkill.contentUnavailableReason)),
              effectiveMode === "zh" && hasChineseIntro ? (() => {
                const capabilities = Array.isArray(zh.capabilities) ? zh.capabilities : [];
                const samplePrompts = Array.isArray(zh.samplePrompts) ? zh.samplePrompts : [];
                const outlineGroups = Array.isArray(zh.outlineGroups) ? zh.outlineGroups : [];
                const fallbackOutline = Array.isArray(zh.outline) ? zh.outline : [];
                const totalGroupedOutline = outlineGroups.reduce((n, g) => n + (Array.isArray(g.items) ? g.items.length : 0), 0);
                const relatedSkills = Array.isArray(zh.relatedSkills) ? zh.relatedSkills : [];
                const sendSkillPrompt = (promptText) => skillContent && onSendToChat({
                  kind: "custom",
                  title: `\u79D1\u7814\u6280\u80FD\u53C2\u8003\uFF1A${technicalTitle}`,
                  summary: selectedSkill.description || selectedSkill.path,
                  content: clipUtf8([
                    `Skill: ${technicalTitle}`,
                    `Path: ${selectedSkill.path}`,
                    selectedSkill.description ? `Description: ${selectedSkill.description}` : "",
                    `
${skillContent}`
                  ].filter(Boolean).join("\n"), 1e4),
                  prompt: promptText
                });
                return h6(
                  import_react6.default.Fragment,
                  {},
                  // Compact metadata strip at top
                  h6(
                    "div",
                    { className: "bioeyes-row bioeyes-intro-meta-bar", style: { gap: "5px" } },
                    zh.primaryTool && h6(Badge, { tone: "info" }, `\u5DE5\u5177\uFF1A${rawText(zh.primaryTool)}`),
                    zh.toolTypeLabel && h6(Badge, { tone: "neutral" }, zh.toolTypeLabel),
                    catDisplay && h6(Badge, { tone: "neutral" }, catDisplay),
                    selectedSkill.license?.selected && h6(Badge, { tone: "neutral" }, `\u8BB8\u53EF\uFF1A${rawText(selectedSkill.license.selected)}`)
                  ),
                  // Primary value lead card
                  h6(
                    "div",
                    { className: "bioeyes-intro-lead" },
                    h6("h4", {}, "\u529F\u80FD\u7B80\u4ECB"),
                    h6("p", { style: { margin: 0 } }, rawText(zh.summary || selectedSkill.description))
                  ),
                  // When to use block
                  zh.whenToUse && h6(
                    "div",
                    { className: "bioeyes-intro-block" },
                    h6("h4", {}, "\u9002\u7528\u573A\u666F"),
                    h6("p", { style: { margin: 0 } }, rawText(zh.whenToUse))
                  ),
                  // Ready-to-use AI prompt starters
                  samplePrompts.length > 0 && h6(
                    "div",
                    { className: "bioeyes-intro-block bioeyes-intro-prompts" },
                    h6(
                      "div",
                      { className: "bioeyes-row-between" },
                      h6("h4", {}, "\u4F60\u53EF\u4EE5\u8FD9\u6837\u5BF9 AI \u8BF4"),
                      h6("span", { className: "bioeyes-muted" }, "\u590D\u5236\u6216\u76F4\u63A5\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD")
                    ),
                    ...samplePrompts.map((entry, idx) => h6(
                      "div",
                      { key: idx, className: "bioeyes-intro-prompt-card" },
                      h6(
                        "div",
                        { className: "bioeyes-row-between", style: { gap: "6px" } },
                        entry.tag && h6(Badge, { tone: "info" }, entry.tag),
                        h6(
                          "div",
                          { className: "bioeyes-row", style: { gap: "5px" } },
                          h6("button", {
                            type: "button",
                            className: "bioeyes-btn-compact",
                            onClick: () => copyPromptText(entry.text, "\u5BF9\u8BDD\u793A\u4F8B")
                          }, "\u590D\u5236"),
                          sessionId && skillContent && h6("button", {
                            type: "button",
                            className: "bioeyes-link-btn",
                            disabled: requestBusy,
                            onClick: () => sendSkillPrompt(entry.text)
                          }, "\u5E26\u6B64\u53E5\u53D1\u7ED9\u4F1A\u8BDD \u2192")
                        )
                      ),
                      h6("p", { style: { margin: 0 } }, `\u201C${rawText(entry.text)}\u201D`)
                    ))
                  ),
                  // Auto-extracted capability highlights
                  capabilities.length > 0 && h6(
                    "div",
                    { className: "bioeyes-row bioeyes-intro-caps", style: { gap: "6px" } },
                    h6("span", { className: "bioeyes-muted" }, "\u6307\u5357\u81EA\u5E26\uFF1A"),
                    ...capabilities.map((cap) => h6(Badge, { key: cap.id || cap.label, tone: "ok" }, `\u2713 ${cap.label}`))
                  ),
                  // Grouped bilingual outline map (or legacy flat outline fallback)
                  outlineGroups.length > 0 ? h6(
                    "details",
                    { className: "bioeyes-intro-details", open: totalGroupedOutline <= 8 },
                    h6(
                      "summary",
                      { className: "bioeyes-intro-summary" },
                      h6("span", {}, `\u6307\u5357\u7AE0\u8282\u5BFC\u8BFB\uFF08\u5171 ${totalGroupedOutline} \u8282\uFF0C\u5DF2\u6309\u4E3B\u9898\u5206\u7EC4\uFF09`),
                      skillDetailIsMarkdown && h6("button", {
                        type: "button",
                        className: "bioeyes-link-btn",
                        onClick: (event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setDetailViewMode("en");
                        }
                      }, `\u67E5\u770B${originalGuideLabel} \u2192`)
                    ),
                    h6(
                      "div",
                      { className: "bioeyes-intro-details-body" },
                      ...outlineGroups.map((grp) => h6(
                        "div",
                        { key: grp.group, className: "bioeyes-intro-outline-group" },
                        h6("strong", { className: "bioeyes-muted" }, grp.group),
                        h6(
                          "ul",
                          { style: { margin: "2px 0 0", paddingLeft: "18px" } },
                          ...grp.items.map((heading, idx) => h6(
                            "li",
                            { key: idx },
                            h6("span", {}, heading.zh),
                            heading.en && h6("span", { className: "bioeyes-muted" }, ` \xB7 ${heading.en}`)
                          ))
                        )
                      ))
                    )
                  ) : fallbackOutline.length > 0 && h6(
                    "div",
                    { className: "bioeyes-intro-section" },
                    h6("h4", {}, "\u6307\u5357\u7AE0\u8282\u5BFC\u8BFB"),
                    h6(
                      "ul",
                      { style: { margin: "2px 0 0", paddingLeft: "18px" } },
                      ...fallbackOutline.map((heading, idx) => h6("li", { key: idx }, heading))
                    )
                  ),
                  // Clickable related skills chain
                  relatedSkills.length > 0 && h6(
                    "div",
                    { className: "bioeyes-intro-block bioeyes-intro-related" },
                    h6(
                      "div",
                      { className: "bioeyes-row-between" },
                      h6("h4", {}, "\u63A8\u8350\u914D\u5957\u6280\u80FD"),
                      h6("span", { className: "bioeyes-muted" }, "\u70B9\u51FB\u76F4\u63A5\u67E5\u770B\u8BE6\u60C5")
                    ),
                    h6(
                      "div",
                      { className: "bioeyes-row", style: { gap: "6px" } },
                      ...relatedSkills.map((rel) => h6("button", {
                        key: rel.id || rel.ref,
                        type: "button",
                        className: "bioeyes-btn-compact bioeyes-related-chip",
                        title: rel.subcategoryLabel ? `${rel.subcategoryLabel} \xB7 ${rel.ref}` : rel.ref,
                        onClick: () => handleJumpRelatedSkill(rel)
                      }, rel.titleZh || rel.ref))
                    )
                  ),
                  // Compact collapsible technical footnote (preserves English-invocation notice clearly without visual clutter)
                  h6(
                    "details",
                    { className: "bioeyes-intro-details bioeyes-intro-footnote" },
                    h6(
                      "summary",
                      { className: "bioeyes-intro-summary bioeyes-muted" },
                      "\u4E2D\u6587\u4EC5\u7528\u4E8E\u5BFC\u8BFB\uFF0C\u6A21\u578B\u8C03\u7528\u539F\u7248\u89C4\u8303\uFF08\u82F1\u6587\u6280\u80FD\u4FDD\u6301\u82F1\u6587\uFF09 \xB7 \u67E5\u770B\u9A8C\u8BC1\u7248\u672C\u4E0E\u8DEF\u5F84"
                    ),
                    h6(
                      "div",
                      { className: "bioeyes-intro-details-body bioeyes-muted" },
                      zh.versionCompatibility && h6(Line, { label: "\u53C2\u8003\u9A8C\u8BC1\u7248\u672C", raw: true, value: zh.versionCompatibility }),
                      h6(Line, { label: "\u8D44\u6E90\u8DEF\u5F84", raw: true, value: selectedSkill.path }),
                      selectedSkill.source?.version && h6(Line, { label: "\u6765\u6E90\u7248\u672C", raw: true, value: `v${selectedSkill.source.version}` }),
                      h6("p", { style: { margin: 0 } }, "\u53D1\u9001\u5230\u4F1A\u8BDD\u65F6\u63D0\u4F9B\u6709\u957F\u5EA6\u4E0A\u9650\u7684\u539F\u6587\u6458\u5F55\uFF1B\u6DFB\u52A0\u5230\u79D1\u7814\u6A21\u5F0F\u540E\uFF0C\u5982\u542B\u786C\u7F16\u7801\u96C6\u7FA4\u8DEF\u5F84\u4F1A\u6309\u9700\u81EA\u52A8\u53C2\u6570\u5316\u3002")
                    )
                  )
                );
              })() : h6(
                import_react6.default.Fragment,
                {},
                selectedSkill.content && h6(
                  "div",
                  { className: "bioeyes-stack" },
                  selectedSkill.contentTruncated && h6(
                    "div",
                    { className: "bioeyes-row" },
                    h6(Badge, { tone: "warn" }, "\u5DF2\u6309 32 KiB \u622A\u65AD")
                  ),
                  skillDetailIsMarkdown && effectiveMode === "en" ? h6(MarkdownPreview, { content: String(selectedSkill.content), stripFrontmatter: true }) : h6("pre", { className: "bioeyes-pre" }, rawText(typeof selectedSkill.content === "string" ? selectedSkill.content : safeJson(selectedSkill.content)))
                ),
                h6(
                  "div",
                  { className: "bioeyes-stack bioeyes-library-skill-meta" },
                  h6(
                    "span",
                    { className: "bioeyes-mono bioeyes-muted" },
                    displayTitle !== technicalTitle ? `${technicalTitle} \xB7 ${rawText(selectedSkill.path)}` : rawText(selectedSkill.path)
                  ),
                  h6(
                    "div",
                    { className: "bioeyes-row", style: { gap: "5px" } },
                    catDisplay && h6(Badge, { tone: "neutral" }, catDisplay),
                    zh?.primaryTool && h6(Badge, { tone: "info" }, `\u5DE5\u5177\uFF1A${rawText(zh.primaryTool)}`),
                    zh?.toolTypeLabel && h6(Badge, { tone: "neutral" }, zh.toolTypeLabel),
                    selectedSkill.license?.selected && h6(Badge, { tone: "neutral" }, `\u8BB8\u53EF\uFF1A${rawText(selectedSkill.license.selected)}`),
                    selectedSkill.source?.version && h6(Badge, { tone: "neutral" }, `\u7248\u672C ${rawText(selectedSkill.source.version)}`)
                  )
                )
              )
            ),
            h6(
              "div",
              { className: "bioeyes-library-inspector-footer" },
              sessionId && h6("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                disabled: requestBusy || !skillContent,
                title: skillContent ? "\u53D1\u9001\u6280\u80FD\u539F\u6587\u6458\u5F55\uFF08\u6709\u957F\u5EA6\u4E0A\u9650\uFF09" : "\u539F\u6587\u6458\u5F55\u5C1A\u4E0D\u53EF\u7528",
                onClick: () => skillContent && onSendToChat({
                  kind: "custom",
                  title: `\u79D1\u7814\u6280\u80FD\u53C2\u8003\uFF1A${technicalTitle}`,
                  summary: selectedSkill.description || selectedSkill.path,
                  content: clipUtf8([
                    `Skill: ${technicalTitle}`,
                    `Path: ${selectedSkill.path}`,
                    selectedSkill.description ? `Description: ${selectedSkill.description}` : "",
                    `
${skillContent}`
                  ].filter(Boolean).join("\n"), 1e4),
                  prompt: `\u8BF7\u53C2\u8003\u6280\u80FD\u300C${technicalTitle}\u300D\u7684\u82F1\u6587\u539F\u7248\u89C4\u8303\uFF0C\u534F\u52A9\u8BBE\u8BA1\u5F53\u524D\u7814\u7A76\u6B65\u9AA4\u3002`
                })
              }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD"),
              selectedSkill.kind === "skill" && selectedSkill.id && (!selectedSkill.active ? h6("button", {
                type: "button",
                className: "bioeyes-research-primary bioeyes-btn-compact",
                disabled: actionBusy,
                onClick: () => onRequestConfirm({
                  kind: "local-action",
                  title: "\u6DFB\u52A0\u6280\u80FD\u5230\u79D1\u7814\u6A21\u5F0F",
                  description: "\u6DFB\u52A0\u540E\uFF0C\u8BE5\u6280\u80FD\u53EF\u4F9B\u79D1\u7814\u6A21\u5F0F\u4F7F\u7528\u3002\u8C03\u7528\u8BF4\u660E\u4FDD\u7559\u539F\u6587\uFF0C\u96C6\u7FA4\u8DEF\u5F84\u6309\u9700\u8F6C\u6362\u3002\u672C\u6B21\u64CD\u4F5C\u4F1A\u8BB0\u5F55\u5230\u672C\u5730\u5BA1\u8BA1\u3002",
                  details: `${displayTitle} \xB7 ${technicalTitle} (${selectedSkill.path})`,
                  confirmLabel: "\u786E\u8BA4\u6DFB\u52A0",
                  payload: { action: "adoptSkill", resourceId: selectedSkill.id, ...activeResearchEnabled ? { sessionId } : {} },
                  successMessage: `\u5DF2\u5C06\u300C${displayTitle}\u300D\u6DFB\u52A0\u5230\u79D1\u7814\u6A21\u5F0F\u3002`
                })
              }, "\u6DFB\u52A0\u5230\u79D1\u7814\u6A21\u5F0F") : h6("button", {
                type: "button",
                className: "bioeyes-btn-danger bioeyes-btn-compact",
                disabled: actionBusy,
                onClick: () => onRequestConfirm({
                  kind: "local-action",
                  title: "\u786E\u8BA4\u64A4\u56DE\u542F\u7528\u6280\u80FD",
                  description: "\u64A4\u56DE\u5C06\u628A\u8BE5\u6280\u80FD\u79FB\u51FA\u79D1\u7814\u6A21\u5F0F\u6D3B\u8DC3\u76EE\u5F55\u5E76\u5F52\u6863\u5907\u4EFD\uFF0C\u5199\u5165\u672C\u5730\u5BA1\u8BA1\u56DE\u6267\u3002",
                  details: `${displayTitle} \xB7 ${technicalTitle} (${selectedSkill.path})`,
                  confirmLabel: "\u786E\u8BA4\u64A4\u56DE\u542F\u7528",
                  danger: true,
                  payload: { action: "revokeSkill", resourceId: selectedSkill.id, ...activeResearchEnabled ? { sessionId } : {} },
                  successMessage: `\u5DF2\u64A4\u56DE\u6280\u80FD\u300C${technicalTitle}\u300D\u3002`
                })
              }, "\u64A4\u56DE\u542F\u7528"))
            )
          );
        })()
      )
    )
  );
  const renderTemplatesContent = () => h6(
    import_react6.default.Fragment,
    {},
    h6(
      "div",
      { className: "bioeyes-row-between" },
      h6(
        "div",
        { className: "bioeyes-row" },
        templatesStage && h6(
          "span",
          { className: "bioeyes-row bioeyes-muted", role: "status" },
          h6("span", { className: "bioeyes-spinner", "aria-hidden": true }),
          templatesStage === "backend" ? "\u6B63\u5728\u6309\u9700\u52A0\u8F7D\u5185\u7F6E\u6A21\u677F\u670D\u52A1\u2026" : "\u6B63\u5728\u52A0\u8F7D\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u2026"
        )
      ),
      templatesData && h6(Badge, { tone: "neutral" }, `\u663E\u793A ${templatesList.length} / \u5171 ${templatesData.allTotal ?? templatesList.length} \u5957\u6A21\u677F`)
    ),
    templatesError && h6(
      "div",
      { className: "bioeyes-row-between bioeyes-card-subtle" },
      h6("span", { role: "alert" }, templatesError),
      h6("button", {
        type: "button",
        className: "bioeyes-btn-compact",
        disabled: Boolean(templatesStage),
        onClick: onRefresh
      }, "\u91CD\u8BD5\u52A0\u8F7D")
    ),
    h6(
      "div",
      { className: "bioeyes-library-split" },
      h6(
        "div",
        { className: "bioeyes-library-list", role: "region", tabIndex: 0, "aria-label": "\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u5217\u8868" },
        !templatesStage && !templatesError && templatesList.length === 0 && h6("p", { className: "bioeyes-muted" }, "\u672A\u627E\u5230\u5339\u914D\u7684\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u3002"),
        ...templatesList.map((tpl) => {
          const isSelected = selectedTemplate?.id === tpl.id;
          const displayName = rawText(tpl.nameZh || tpl.name || tpl.id);
          return h6(
            "button",
            {
              key: tpl.id,
              type: "button",
              className: isSelected ? "bioeyes-list-item bioeyes-list-item-active" : "bioeyes-list-item",
              "aria-pressed": isSelected,
              onClick: () => {
                setSelectedTemplateId(tpl.id);
                setTemplateViewMode("zh");
              }
            },
            h6(
              "div",
              { className: "bioeyes-row-between" },
              h6("strong", { className: "bioeyes-truncate", title: displayName }, displayName),
              h6(Badge, { tone: "neutral" }, `${tpl.stepsCount ?? tpl.steps?.length ?? 0} \u6B65\u9AA4`)
            ),
            tpl.nameZh && tpl.name && tpl.nameZh !== tpl.name && h6("span", { className: "bioeyes-mono bioeyes-muted bioeyes-truncate" }, rawText(tpl.name)),
            tpl.category && h6("div", { className: "bioeyes-row" }, h6(Badge, { tone: "info" }, rawText(tpl.categoryZh || tpl.category))),
            tpl.descriptionZh && h6("span", { className: "bioeyes-muted bioeyes-clamp-2" }, rawText(tpl.descriptionZh))
          );
        })
      ),
      h6(
        "article",
        { key: selectedTemplate?.id, className: "bioeyes-card bioeyes-library-inspector", "aria-label": "\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u8BE6\u60C5" },
        !selectedTemplate ? h6("p", { className: "bioeyes-muted" }, "\u5728\u5DE6\u4FA7\u9009\u62E9\u4E00\u5957\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u67E5\u770B\u5B8C\u6574\u6B65\u9AA4\uFF0C\u5E76\u53EF\u4E00\u952E\u53D1\u9001\u7ED9\u4E3B Agent \u5B9A\u5236\u3002") : h6(
          import_react6.default.Fragment,
          {},
          h6(
            "div",
            { className: "bioeyes-library-inspector-head" },
            h6(
              "div",
              { className: "bioeyes-row-between" },
              h6(
                "div",
                { className: "bioeyes-stack", style: { gap: "2px" } },
                h6("h3", { style: { margin: 0 } }, rawText(!templateOriginal && selectedTemplate.nameZh || selectedTemplate.name || selectedTemplate.id)),
                !templateOriginal && selectedTemplate.nameZh && selectedTemplate.name && selectedTemplate.nameZh !== selectedTemplate.name && h6("span", { className: "bioeyes-mono bioeyes-muted" }, rawText(selectedTemplate.name))
              ),
              h6(
                "div",
                { className: "bioeyes-row" },
                selectedTemplate.category && h6(Badge, { tone: "info" }, rawText(!templateOriginal && selectedTemplate.categoryZh || selectedTemplate.category)),
                h6(Badge, { tone: "neutral" }, `${selectedTemplate.stepsCount ?? selectedTemplate.steps?.length ?? 0} \u6B65\u9AA4`)
              )
            ),
            h6(
              "div",
              { className: "bioeyes-seg-pill", role: "group", "aria-label": "\u6A21\u677F\u8BE6\u60C5\u89C6\u56FE\u5207\u6362" },
              h6("button", { type: "button", "aria-pressed": !templateOriginal, onClick: () => setTemplateViewMode("zh") }, "\u4E2D\u6587\u4ECB\u7ECD"),
              h6("button", { type: "button", "aria-pressed": templateOriginal, onClick: () => setTemplateViewMode("source") }, "\u67E5\u770B\u539F\u6587")
            )
          ),
          h6(
            "div",
            { key: templateViewMode, className: "bioeyes-library-inspector-body", role: "region", tabIndex: 0, "aria-label": "\u5DE5\u4F5C\u6D41\u6A21\u677F\u8BF4\u660E" },
            (() => {
              const tplParams = Array.isArray(selectedTemplate.params) ? selectedTemplate.params : [];
              const tplStages = Array.isArray(selectedTemplate.stages) ? selectedTemplate.stages : [];
              const tplPrompts = Array.isArray(selectedTemplate.samplePrompts) ? selectedTemplate.samplePrompts : [];
              const stepsArr = Array.isArray(selectedTemplate.steps) ? selectedTemplate.steps : [];
              const runTemplateId = String(selectedTemplate.id || "");
              const rawParamSchema = (() => {
                const p1 = selectedTemplate.parameters;
                if (p1 && (Array.isArray(p1) || typeof p1 === "object")) return p1;
                const p2 = selectedTemplate.params;
                if (p2 && (Array.isArray(p2) || typeof p2 === "object")) return p2;
                return null;
              })();
              const hasParamSchema = Boolean(rawParamSchema && (Array.isArray(rawParamSchema) ? rawParamSchema.length > 0 : Object.keys(rawParamSchema).length > 0));
              const runParamDefs = !hasParamSchema ? [] : Array.isArray(rawParamSchema) ? rawParamSchema.map((p, idx) => {
                if (typeof p === "string") return { name: p, label: p, description: "", required: true, type: "text", defaultValue: "" };
                const spec = p && typeof p === "object" ? p : {};
                return {
                  name: String(spec.name || spec.id || spec.key || `param${idx + 1}`),
                  label: String(spec.label || spec.name || `\u53C2\u6570 ${idx + 1}`),
                  description: String(spec.description || spec.help || spec.placeholder || ""),
                  required: spec.required !== false,
                  type: spec.type ? String(spec.type) : "text",
                  defaultValue: spec.defaultValue !== void 0 && spec.defaultValue !== null ? String(spec.defaultValue) : ""
                };
              }).filter((p) => p.name) : Object.entries(rawParamSchema).map(([name2, spec]) => {
                if (spec && typeof spec === "object" && !Array.isArray(spec)) {
                  return {
                    name: name2,
                    label: String(spec.label || name2),
                    description: String(spec.description || spec.help || spec.placeholder || ""),
                    required: spec.required !== false,
                    type: spec.type ? String(spec.type) : "text",
                    defaultValue: spec.defaultValue !== void 0 && spec.defaultValue !== null ? String(spec.defaultValue) : spec.default !== void 0 && spec.default !== null ? String(spec.default) : ""
                  };
                }
                return { name: name2, label: name2, description: "", required: true, type: "text", defaultValue: spec !== void 0 && spec !== null ? String(spec) : "" };
              }).filter((p) => p.name);
              const runStoredParams = wfRunParams && wfRunParams[runTemplateId] || {};
              const runParamValue = (def) => Object.prototype.hasOwnProperty.call(runStoredParams, def.name) ? runStoredParams[def.name] : def.defaultValue || "";
              const setRunParamValue = (name2, value) => setWfRunParams((prev) => ({ ...prev, [runTemplateId]: { ...prev && prev[runTemplateId] || {}, [name2]: value } }));
              const runJsonDraft = wfRunJson && wfRunJson[runTemplateId] || "";
              const setRunJsonDraft = (value) => setWfRunJson((prev) => ({ ...prev, [runTemplateId]: value }));
              const runOpSameTpl = wfRunOp && wfRunOp.templateId === runTemplateId;
              const runOpBusy = runOpSameTpl ? wfRunOp.busy : "";
              const runOpError = runOpSameTpl ? wfRunOp.error : "";
              const runOpPreflight = runOpSameTpl ? wfRunOp.preflightText : "";
              const runOpRun = runOpSameTpl ? wfRunOp.run : null;
              const runOpStatus = runOpSameTpl ? wfRunOp.status : null;
              const runOpStatusError = runOpSameTpl ? wfRunOp.statusError : "";
              const runOpLog = runOpSameTpl ? wfRunOp.log : null;
              const patchRunOp = (patch) => setWfRunOp((prev) => ({
                templateId: runTemplateId,
                busy: "",
                error: "",
                preflightText: "",
                run: null,
                status: null,
                statusError: "",
                log: null,
                ...prev && prev.templateId === runTemplateId ? prev : {},
                ...patch
              }));
              const resolveRunSshId = () => {
                const sessions = Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
                const connected = sessions.filter((s) => s && (!s.state || s.state === "connected"));
                const preferred = shared?.selectedSshSessionId;
                if (preferred && connected.some((s) => s.sessionId === preferred)) return preferred;
                return connected[0]?.sessionId || "";
              };
              const collectRunParams = () => {
                if (hasParamSchema) {
                  const out2 = {};
                  runParamDefs.forEach((def) => {
                    const value = runParamValue(def);
                    if (value !== void 0 && value !== null && String(value).trim() !== "") out2[def.name] = String(value);
                  });
                  return out2;
                }
                const draft = runJsonDraft.trim();
                if (!draft) return {};
                let parsed;
                try {
                  parsed = JSON.parse(draft);
                } catch (error) {
                  throw new Error(`\u53C2\u6570 JSON \u89E3\u6790\u5931\u8D25\uFF1A${error && error.message ? error.message : "\u683C\u5F0F\u4E0D\u6B63\u786E"}`);
                }
                if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error('\u53C2\u6570 JSON \u5FC5\u987B\u662F\u4E00\u4E2A\u5BF9\u8C61\uFF0C\u4F8B\u5982 {"\u53C2\u6570\u540D": "\u503C"}');
                const out = {};
                Object.entries(parsed).forEach(([key, value]) => {
                  if (value !== void 0 && value !== null) out[String(key)] = typeof value === "string" ? value : JSON.stringify(value);
                });
                return out;
              };
              const submitRunPreflight = async () => {
                const sshId = resolveRunSshId();
                if (!sshId) {
                  patchRunOp({ error: "\u8BF7\u5148\u8FDE\u63A5\u5E76\u9009\u62E9\u4E00\u4E2A SSH \u4F1A\u8BDD\uFF0C\u518D\u8FDB\u884C\u9884\u68C0\u3002" });
                  return;
                }
                let params;
                try {
                  params = collectRunParams();
                } catch (error) {
                  patchRunOp({ error: errText(error) });
                  return;
                }
                patchRunOp({ busy: "preflight", error: "", preflightText: "" });
                try {
                  const data = await postJson("global/backend", {
                    path: `/api/workflows/${encodeURIComponent(runTemplateId)}/preflight-run`,
                    method: "POST",
                    sessionId: sshId,
                    body: { params, reportLanguage: "zh" }
                  });
                  if (!mountedRef.current) return;
                  const report = data && data.report !== void 0 ? data.report : data;
                  patchRunOp({ busy: "", error: "", preflightText: JSON.stringify(report, null, 2) });
                } catch (error) {
                  if (!mountedRef.current) return;
                  patchRunOp({ busy: "", error: `\u9884\u68C0\u5931\u8D25\uFF1A${errText(error)}` });
                }
              };
              const submitRunStart = async () => {
                const sshId = resolveRunSshId();
                if (!sshId) {
                  patchRunOp({ error: "\u8BF7\u5148\u8FDE\u63A5\u5E76\u9009\u62E9\u4E00\u4E2A SSH \u4F1A\u8BDD\uFF0C\u518D\u8FD0\u884C\u5DE5\u4F5C\u6D41\u3002" });
                  return;
                }
                let params;
                try {
                  params = collectRunParams();
                } catch (error) {
                  patchRunOp({ error: errText(error) });
                  return;
                }
                patchRunOp({ busy: "run", error: "" });
                try {
                  const data = await postJson("global/backend", {
                    path: `/api/workflows/${encodeURIComponent(runTemplateId)}/runs`,
                    method: "POST",
                    sessionId: sshId,
                    body: { params, reportLanguage: "zh" }
                  });
                  if (!mountedRef.current) return;
                  const created = data && data.run !== void 0 ? data.run : data;
                  patchRunOp({ busy: "", error: "", run: created || null, status: null, statusError: "", log: null });
                  if (created && created.runId) onShowToast?.("ok", `\u5DF2\u521B\u5EFA\u6D41\u7A0B\u8FD0\u884C\uFF1A${rawText(created.runId)}`);
                } catch (error) {
                  if (!mountedRef.current) return;
                  patchRunOp({ busy: "", error: `\u8FD0\u884C\u5931\u8D25\uFF1A${errText(error)}` });
                }
              };
              const refreshRunStatus = async () => {
                const runDir = runOpRun && runOpRun.runDir ? String(runOpRun.runDir) : "";
                if (!runDir) {
                  patchRunOp({ statusError: "\u8BF7\u5148\u8FD0\u884C\u5DE5\u4F5C\u6D41\uFF0C\u62FF\u5230\u8FD0\u884C\u76EE\u5F55\u540E\u518D\u5237\u65B0\u72B6\u6001\u3002" });
                  return;
                }
                const sshId = resolveRunSshId();
                if (!sshId) {
                  patchRunOp({ statusError: "\u8BF7\u5148\u8FDE\u63A5\u5E76\u9009\u62E9\u4E00\u4E2A SSH \u4F1A\u8BDD\uFF0C\u518D\u5237\u65B0\u72B6\u6001\u3002" });
                  return;
                }
                patchRunOp({ busy: "status", statusError: "", log: null });
                try {
                  const data = await postJson("global/backend", {
                    path: `/api/workflow-runs/item?dir=${encodeURIComponent(runDir)}`,
                    method: "GET",
                    sessionId: sshId
                  });
                  if (!mountedRef.current) return;
                  const fresh = data && data.run !== void 0 ? data.run : data;
                  patchRunOp({ busy: "", status: fresh || null, statusError: "", log: null });
                  return;
                } catch (itemError) {
                  try {
                    const data = await postJson("global/backend", {
                      path: `/api/workflows/runs/log?dir=${encodeURIComponent(runDir)}&n=120`,
                      method: "GET",
                      sessionId: sshId
                    });
                    if (!mountedRef.current) return;
                    patchRunOp({ busy: "", statusError: "", log: {
                      itemError: errText(itemError),
                      files: Array.isArray(data?.files) ? data.files : [],
                      text: String(data?.log || "")
                    } });
                  } catch (logError) {
                    if (!mountedRef.current) return;
                    patchRunOp({ busy: "", statusError: `\u5237\u65B0\u72B6\u6001\u5931\u8D25\uFF1A${errText(logError)}` });
                  }
                }
              };
              const sendTemplateWithPrompt = (customPrompt) => onSendToChat({
                kind: "custom",
                title: `\u5185\u7F6E\u6A21\u677F\u53C2\u8003\uFF1A${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                summary: selectedTemplate.description || `${selectedTemplate.category || "\u79D1\u7814"} \u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F`,
                content: clipUtf8([
                  `\u6A21\u677F\u540D\u79F0\uFF1A${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                  selectedTemplate.category ? `\u5206\u7C7B\uFF1A${selectedTemplate.category}` : "",
                  selectedTemplate.description ? `\u8BF4\u660E\uFF1A${selectedTemplate.description}` : "",
                  tplParams.length ? `\u53C2\u6570\uFF1A
${tplParams.map((p) => `- ${p.name}: ${p.label || p.name}${p.required === false ? " (optional)" : " (required)"}${p.defaultValue ? ` [default=${p.defaultValue}]` : ""}`).join("\n")}` : "",
                  stepsArr.length ? `\u6B65\u9AA4\uFF1A
${stepsArr.map((s, i) => `${i + 1}. ${s.title || s.id}${s.phase ? ` [${s.phase}]` : ""}${s.notes ? ` \u2014 ${s.notes}` : ""}`).join("\n")}` : ""
                ].filter(Boolean).join("\n"), 1e4),
                prompt: customPrompt
              });
              if (templateOriginal) {
                return h6(
                  import_react6.default.Fragment,
                  {},
                  selectedTemplate.description && h6("p", { className: "bioeyes-muted", style: { margin: 0 } }, rawText(selectedTemplate.description)),
                  tplParams.length > 0 && h6(
                    "div",
                    { className: "bioeyes-stack" },
                    h6("strong", {}, `\u8F93\u5165\u53C2\u6570\u5B9A\u4E49\uFF08${tplParams.length}\uFF09`),
                    ...tplParams.map((p, idx) => h6(
                      "div",
                      { key: p.name || idx, className: "bioeyes-file-row" },
                      h6(
                        "div",
                        { className: "bioeyes-stack", style: { gap: "2px" } },
                        h6("span", { className: "bioeyes-mono" }, `${rawText(p.name)} \xB7 ${rawText(p.label)}`),
                        p.help && h6("span", { className: "bioeyes-muted" }, rawText(p.help))
                      ),
                      h6(Badge, { tone: p.required === false ? "neutral" : "warn" }, p.required === false ? "optional" : "required")
                    ))
                  ),
                  stepsArr.length > 0 && h6(
                    "div",
                    { className: "bioeyes-stack" },
                    h6("strong", {}, "\u6A21\u677F\u6B65\u9AA4\u7ED3\u6784"),
                    ...stepsArr.map((st, idx) => h6(
                      "div",
                      { key: st.id || idx, className: "bioeyes-file-row" },
                      h6(
                        "div",
                        { className: "bioeyes-stack", style: { gap: "2px" } },
                        h6("span", {}, `${idx + 1}. ${rawText(st.title || st.id)}`),
                        st.notes && h6("span", { className: "bioeyes-muted" }, rawText(st.notes))
                      ),
                      h6(
                        "div",
                        { className: "bioeyes-row" },
                        st.phase && h6(Badge, { tone: "neutral" }, rawText(st.phase)),
                        st.optional && h6(Badge, { tone: "warn" }, "\u53EF\u9009")
                      )
                    ))
                  )
                );
              }
              const useStageGroups = tplStages.length > 1 && stepsArr.length > 4;
              return h6(
                import_react6.default.Fragment,
                {},
                h6(
                  "div",
                  { className: "bioeyes-intro-lead" },
                  h6("h4", {}, "\u6D41\u7A0B\u7B80\u4ECB"),
                  h6(
                    "p",
                    { style: { margin: 0 } },
                    selectedTemplate.descriptionZh ? rawText(selectedTemplate.descriptionZh) : selectedTemplate.description ? "\u6682\u65E0\u4E2D\u6587\u7B80\u4ECB\uFF0C\u53EF\u5207\u6362\u5230\u539F\u6587\u67E5\u770B\u3002" : "\u5185\u7F6E\u6807\u51C6\u5316\u79D1\u7814\u5206\u6790\u6D41\u7A0B\u6A21\u677F\uFF0C\u53D1\u9001\u7ED9\u4E3B Agent \u540E\u53EF\u7ED3\u5408\u9879\u76EE\u6570\u636E\u81EA\u52A8\u5B9A\u5236\u3002"
                  )
                ),
                tplParams.length > 0 && h6(
                  "div",
                  { className: "bioeyes-intro-block" },
                  h6(
                    "div",
                    { className: "bioeyes-row-between" },
                    h6("h4", {}, `\u8FD0\u884C\u524D\u9700\u8981\u51C6\u5907\u4EC0\u4E48\uFF08${tplParams.length} \u9879\u53C2\u6570\uFF09`),
                    h6("span", { className: "bioeyes-muted" }, "\u6807\u300C\u53EF\u9009\u300D\u7684\u9879\u53EF\u4EA4\u7531 AI \u534F\u52A9\u67E5\u627E\u6216\u7559\u7A7A")
                  ),
                  h6(
                    "div",
                    { className: "bioeyes-param-grid" },
                    ...tplParams.map((p, idx) => {
                      const hintParts = [
                        p.helpZh || p.placeholderZh,
                        p.defaultValue ? `\u9ED8\u8BA4\uFF1A${p.defaultValue}` : ""
                      ].filter(Boolean);
                      return h6(
                        "div",
                        { key: p.name || idx, className: "bioeyes-param-card" },
                        h6(
                          "div",
                          { className: "bioeyes-row-between", style: { gap: "6px" } },
                          h6("strong", {}, rawText(p.labelZh || p.label || p.name)),
                          h6(Badge, { tone: p.required === false ? "neutral" : "warn" }, p.required === false ? "\u53EF\u9009" : "\u5FC5\u586B")
                        ),
                        hintParts.length > 0 && h6("span", { className: "bioeyes-muted" }, hintParts.join(" \xB7 "))
                      );
                    })
                  )
                ),
                h6(
                  "div",
                  { className: "bioeyes-intro-block", "aria-label": "\u8FD0\u884C\u5DE5\u4F5C\u6D41" },
                  h6(
                    "div",
                    { className: "bioeyes-row-between" },
                    h6("h4", {}, "\u8FD0\u884C\u5DE5\u4F5C\u6D41"),
                    h6("span", { className: "bioeyes-muted" }, "\u9884\u68C0 \u2192 \u8FD0\u884C \u2192 \u5237\u65B0\u72B6\u6001")
                  ),
                  hasParamSchema ? runParamDefs.length > 0 ? h6(
                    "div",
                    { className: "bioeyes-param-grid" },
                    ...runParamDefs.map((def, idx) => h6(
                      "div",
                      { key: def.name || idx, className: "bioeyes-param-card" },
                      h6(
                        "div",
                        { className: "bioeyes-row-between", style: { gap: "6px" } },
                        h6("strong", {}, rawText(def.label || def.name)),
                        h6(Badge, { tone: def.required ? "warn" : "neutral" }, def.required ? "\u5FC5\u586B" : "\u53EF\u9009")
                      ),
                      def.description && h6("span", { className: "bioeyes-muted" }, rawText(def.description)),
                      h6("input", {
                        className: "bioeyes-grow bioeyes-mono",
                        type: def.type === "number" ? "number" : "text",
                        value: runParamValue(def),
                        placeholder: def.defaultValue ? `\u9ED8\u8BA4\uFF1A${def.defaultValue}` : def.required ? "\u5FC5\u586B" : "\u53EF\u7559\u7A7A",
                        "aria-label": `\u53C2\u6570 ${def.label || def.name}`,
                        onChange: (event) => setRunParamValue(def.name, event.target.value)
                      })
                    ))
                  ) : h6("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u8BE5\u6A21\u677F\u58F0\u660E\u4E86\u53C2\u6570\u5BB9\u5668\u4F46\u6CA1\u6709\u5177\u4F53\u53C2\u6570\u9879\uFF0C\u53EF\u76F4\u63A5\u9884\u68C0\u6216\u8FD0\u884C\u3002") : h6(
                    "div",
                    { className: "bioeyes-stack" },
                    h6("span", { className: "bioeyes-muted" }, "\u8BE5\u6A21\u677F\u672A\u58F0\u660E\u53C2\u6570\u7ED3\u6784\uFF0C\u8BF7\u7528 JSON \u586B\u5199\u8FD0\u884C\u53C2\u6570\uFF08\u53EF\u7559\u7A7A {}\uFF09\u3002"),
                    h6("textarea", {
                      className: "bioeyes-grow bioeyes-mono",
                      rows: 5,
                      value: runJsonDraft,
                      placeholder: '{"\u53C2\u6570\u540D": "\u503C"}',
                      "aria-label": "\u8FD0\u884C\u53C2\u6570 JSON",
                      style: { width: "100%", resize: "vertical" },
                      onChange: (event) => setRunJsonDraft(event.target.value)
                    })
                  ),
                  h6(
                    "div",
                    { className: "bioeyes-row", style: { gap: "6px", flexWrap: "wrap" } },
                    h6("button", { type: "button", className: "bioeyes-btn-compact", disabled: Boolean(runOpBusy), onClick: submitRunPreflight }, runOpBusy === "preflight" ? "\u9884\u68C0\u4E2D\u2026" : "\u9884\u68C0"),
                    h6("button", { type: "button", className: "bioeyes-research-primary bioeyes-btn-compact", disabled: Boolean(runOpBusy), onClick: submitRunStart }, runOpBusy === "run" ? "\u8FD0\u884C\u4E2D\u2026" : "\u8FD0\u884C"),
                    h6("button", { type: "button", className: "bioeyes-btn-compact", disabled: Boolean(runOpBusy) || !(runOpRun && runOpRun.runDir), onClick: refreshRunStatus }, runOpBusy === "status" ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u72B6\u6001")
                  ),
                  runOpError && h6("p", { role: "alert", className: "bioeyes-muted", style: { margin: 0 } }, runOpError),
                  runOpRun && h6(
                    "div",
                    { className: "bioeyes-card bioeyes-stack", style: { gap: "3px" } },
                    h6(
                      "div",
                      { className: "bioeyes-row", style: { gap: "6px", flexWrap: "wrap" } },
                      h6("strong", {}, "\u8FD0\u884C\u5DF2\u521B\u5EFA"),
                      runOpRun.runId && h6(Badge, { tone: "info" }, `runId\uFF1A${rawText(runOpRun.runId)}`),
                      runOpRun.status && h6(Badge, { tone: runOpRun.status === "running" ? "info" : "neutral" }, `\u72B6\u6001\uFF1A${rawText(runOpRun.status)}`)
                    ),
                    runOpRun.runDir && h6("span", { className: "bioeyes-muted bioeyes-mono" }, rawText(runOpRun.runDir)),
                    runOpRun.error && h6("span", { className: "bioeyes-muted" }, `\u8FD0\u884C\u63D0\u793A\uFF1A${rawText(runOpRun.error)}`)
                  ),
                  runOpStatus && h6(
                    "div",
                    { className: "bioeyes-card bioeyes-stack", style: { gap: "3px" } },
                    h6("strong", {}, "\u6700\u65B0\u8FD0\u884C\u72B6\u6001"),
                    h6("span", {}, `\u72B6\u6001\uFF1A${rawText(runOpStatus.status || "\u672A\u77E5")}${runOpStatus.currentStep !== void 0 && runOpStatus.currentStep !== null && runOpStatus.totalSteps !== void 0 && runOpStatus.totalSteps !== null ? `\uFF08\u6B65\u9AA4 ${runOpStatus.currentStep}/${runOpStatus.totalSteps}\uFF09` : ""}`),
                    Array.isArray(runOpStatus.steps) && runOpStatus.steps.length > 0 && h6("span", { className: "bioeyes-muted" }, runOpStatus.steps.map((step) => `${rawText(step.title || step.n)}\uFF1A${rawText(step.status)}`).join(" \xB7 ")),
                    runOpStatus.error && h6("span", { className: "bioeyes-muted" }, `\u63D0\u793A\uFF1A${rawText(runOpStatus.error)}`)
                  ),
                  runOpStatusError && h6("p", { role: "alert", className: "bioeyes-muted", style: { margin: 0 } }, runOpStatusError),
                  runOpLog && h6(
                    "div",
                    { className: "bioeyes-stack" },
                    h6("span", { className: "bioeyes-muted" }, `\u72B6\u6001\u63A5\u53E3\u6682\u4E0D\u53EF\u7528\uFF08${rawText(runOpLog.itemError, "\u72B6\u6001\u67E5\u8BE2\u5931\u8D25")}\uFF09\uFF0C\u4EE5\u4E0B\u4E3A\u6700\u65B0\u8FD0\u884C\u65E5\u5FD7\uFF1A`),
                    runOpLog.files && runOpLog.files.length > 0 && h6("span", { className: "bioeyes-muted bioeyes-mono" }, `\u65E5\u5FD7\u6587\u4EF6\uFF1A${runOpLog.files.join("\u3001")}`),
                    h6("pre", { className: "bioeyes-pre" }, rawText(runOpLog.text, "\uFF08\u6682\u65E0\u65E5\u5FD7\u5185\u5BB9\uFF09"))
                  ),
                  runOpPreflight && h6(
                    "div",
                    { className: "bioeyes-stack" },
                    h6("strong", {}, "\u9884\u68C0\u7ED3\u679C"),
                    h6("pre", { className: "bioeyes-pre" }, runOpPreflight)
                  )
                ),
                tplPrompts.length > 0 && h6(
                  "div",
                  { className: "bioeyes-intro-block bioeyes-intro-prompts" },
                  h6(
                    "div",
                    { className: "bioeyes-row-between" },
                    h6("h4", {}, "\u4F60\u53EF\u4EE5\u8FD9\u6837\u8BA9 AI \u5F00\u5DE5"),
                    h6("span", { className: "bioeyes-muted" }, "\u590D\u5236\u6216\u76F4\u63A5\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD")
                  ),
                  ...tplPrompts.map((entry, idx) => h6(
                    "div",
                    { key: idx, className: "bioeyes-intro-prompt-card" },
                    h6(
                      "div",
                      { className: "bioeyes-row-between", style: { gap: "6px" } },
                      entry.tag && h6(Badge, { tone: "info" }, entry.tag),
                      h6(
                        "div",
                        { className: "bioeyes-row", style: { gap: "5px" } },
                        h6("button", {
                          type: "button",
                          className: "bioeyes-btn-compact",
                          onClick: () => copyPromptText(entry.text, "\u6A21\u677F\u542F\u52A8\u53E5")
                        }, "\u590D\u5236"),
                        sessionId && h6("button", {
                          type: "button",
                          className: "bioeyes-link-btn",
                          disabled: requestBusy,
                          onClick: () => sendTemplateWithPrompt(entry.text)
                        }, "\u5E26\u6B64\u53E5\u53D1\u7ED9\u4F1A\u8BDD \u2192")
                      )
                    ),
                    h6("p", { style: { margin: 0 } }, `\u201C${rawText(entry.text)}\u201D`)
                  ))
                ),
                stepsArr.length > 0 && h6(
                  "div",
                  { className: "bioeyes-stack" },
                  h6(
                    "div",
                    { className: "bioeyes-row-between" },
                    h6("strong", {}, `\u6A21\u677F\u6B65\u9AA4\u7ED3\u6784\uFF08\u5171 ${stepsArr.length} \u6B65\uFF09`),
                    useStageGroups && h6("span", { className: "bioeyes-muted" }, `\u5DF2\u6309 ${tplStages.length} \u4E2A\u9636\u6BB5\u5F52\u7EC4`)
                  ),
                  ...useStageGroups ? tplStages.map((stage, stageIdx) => h6(
                    "details",
                    {
                      key: `${stage.key}-${stageIdx}`,
                      className: "bioeyes-intro-details bioeyes-stage-group",
                      open: stageIdx < 2
                    },
                    h6(
                      "summary",
                      { className: "bioeyes-intro-summary" },
                      h6("span", {}, `\u9636\u6BB5 ${stageIdx + 1}\uFF1A${stage.label}`),
                      h6(Badge, { tone: stage.tone || "neutral" }, `${stage.steps.length} \u6B65`)
                    ),
                    h6(
                      "div",
                      { className: "bioeyes-intro-details-body" },
                      ...stage.steps.map((st, idx) => h6(
                        "div",
                        { key: st.id || idx, className: "bioeyes-file-row" },
                        h6(
                          "div",
                          { className: "bioeyes-stack", style: { gap: "2px" } },
                          h6("span", {}, `${st.index || idx + 1}. ${rawText(st.titleZh || st.title || st.id)}`),
                          st.notesZh && h6("span", { className: "bioeyes-muted" }, rawText(st.notesZh))
                        ),
                        h6(
                          "div",
                          { className: "bioeyes-row" },
                          st.phaseZh && h6(Badge, { tone: "neutral" }, rawText(st.phaseZh)),
                          st.optional && h6(Badge, { tone: "warn" }, "\u53EF\u9009")
                        )
                      ))
                    )
                  )) : stepsArr.map((st, idx) => h6(
                    "div",
                    { key: st.id || idx, className: "bioeyes-file-row" },
                    h6(
                      "div",
                      { className: "bioeyes-stack", style: { gap: "2px" } },
                      h6("span", {}, `${idx + 1}. ${rawText(st.titleZh || st.title || st.id)}`),
                      st.notesZh && h6("span", { className: "bioeyes-muted" }, rawText(st.notesZh))
                    ),
                    h6(
                      "div",
                      { className: "bioeyes-row" },
                      st.phase && h6(Badge, { tone: "neutral" }, rawText(st.phaseZh || st.phase)),
                      st.optional && h6(Badge, { tone: "warn" }, "\u53EF\u9009")
                    )
                  ))
                )
              );
            })()
          ),
          h6(
            "div",
            { className: "bioeyes-library-inspector-footer" },
            sessionId && h6("button", {
              type: "button",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: requestBusy,
              onClick: () => {
                const stepsArr = Array.isArray(selectedTemplate.steps) ? selectedTemplate.steps : [];
                return onSendToChat({
                  kind: "custom",
                  title: `\u5185\u7F6E\u6A21\u677F\u53C2\u8003\uFF1A${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                  summary: selectedTemplate.description || `${selectedTemplate.category || "\u79D1\u7814"} \u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F`,
                  content: clipUtf8([
                    `\u6A21\u677F\u540D\u79F0\uFF1A${rawText(selectedTemplate.name || selectedTemplate.id)}`,
                    selectedTemplate.category ? `\u5206\u7C7B\uFF1A${selectedTemplate.category}` : "",
                    selectedTemplate.description ? `\u8BF4\u660E\uFF1A${selectedTemplate.description}` : "",
                    stepsArr.length ? `\u6B65\u9AA4\uFF1A
${stepsArr.map((s, i) => `${i + 1}. ${s.title || s.id}${s.phase ? ` [${s.phase}]` : ""}${s.notes ? ` \u2014 ${s.notes}` : ""}`).join("\n")}` : ""
                  ].filter(Boolean).join("\n"), 1e4),
                  prompt: `\u8BF7\u53C2\u8003\u5185\u7F6E\u5DE5\u4F5C\u6D41\u6A21\u677F\u300C${rawText(selectedTemplate.name || selectedTemplate.id)}\u300D\u7684\u6B65\u9AA4\u7ED3\u6784\uFF0C\u7ED3\u5408\u5F53\u524D\u9879\u76EE\u6570\u636E\u8BBE\u8BA1\u53EF\u6267\u884C\u65B9\u6848\u3002`
                });
              }
            }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD")
          )
        )
      )
    )
  );
  const renderCorpusContent = () => {
    const activeQuery = retrievalData?.query || retrievalSearch.query || "";
    const hitTitleOf = (hit, idx) => rawText(hit?.title || hit?.name || hit?.locator?.file || hit?.locator?.sourceReference, `\u547D\u4E2D ${idx + 1}`);
    const hitLocParts = (hit) => researchLocatorParts(hit?.locator || void 0);
    return h6(
      import_react6.default.Fragment,
      {},
      h6(
        "div",
        { className: "bioeyes-corpus-top", role: "region", tabIndex: 0, "aria-label": "\u6587\u732E\u4E0E\u4EE3\u7801\u76EE\u5F55\u7BA1\u7406" },
        // Inline Add Literature / Code Directory Panel
        addCorpusOpen && h6(
          "form",
          {
            className: "bioeyes-card bioeyes-stack",
            "aria-label": "\u6DFB\u52A0\u6587\u732E\u4E0E\u4EE3\u7801\u76EE\u5F55\u8868\u5355",
            onSubmit: (event) => {
              event.preventDefault();
              const root = corpusRootDraft.trim();
              if (!root) return;
              if (corpusScopeDraft === "project" && !hasProjectScope) {
                onShowToast("error", "\u5148\u5728\u5F53\u524D\u4F1A\u8BDD\u7ED1\u5B9A\u79D1\u7814\u4EFB\u52A1\uFF0C\u518D\u628A\u76EE\u5F55\u6DFB\u52A0\u5230\u9879\u76EE\u5E93\u3002");
                return;
              }
              const isProjectScope = corpusScopeDraft === "project";
              const targetDetails = isProjectScope ? [
                `\u76EE\u5F55\uFF1A${root}`,
                `\u5F52\u5C5E\uFF1A\u9879\u76EE\u5E93\uFF08\u9879\u76EE ${activeProjectId} \xB7 \u4F1A\u8BDD ${sessionId}\uFF09`,
                activeSessionCwd ? `\u9879\u76EE\u5DE5\u4F5C\u533A\uFF1A${activeSessionCwd}` : ""
              ].filter(Boolean).join("\n") : `\u76EE\u5F55\uFF1A${root}
\u5F52\u5C5E\uFF1A\u5171\u4EAB\u516C\u5171\u5E93`;
              onRequestConfirm({
                kind: "local-action",
                title: "\u786E\u8BA4\u6DFB\u52A0\u6587\u732E/\u4EE3\u7801\u76EE\u5F55",
                description: "\u6DFB\u52A0\u540E\u5C06\u628A\u8BE5\u672C\u5730\u76EE\u5F55\u7EB3\u5165\u672C\u5730\u68C0\u7D22\u8BED\u6599\u6E90\uFF08\u4EC5\u53EA\u8BFB\u7D22\u5F15\u6587\u672C\u3001\u4EE3\u7801\u3001Notebook \u4E0E PDF\uFF0C\u4E0D\u4FEE\u6539\u6E90\u6587\u4EF6\uFF1B\u591A\u5A92\u4F53\u5BFC\u5165\u9700\u663E\u5F0F\u6279\u91CF\u786E\u8BA4\uFF09\u3002",
                details: targetDetails,
                confirmLabel: "\u786E\u8BA4\u6DFB\u52A0\u76EE\u5F55",
                ...isProjectScope ? { boundSessionId: sessionId, boundProjectId: activeProjectId } : {},
                payload: {
                  action: "registerCorpus",
                  root,
                  scope: corpusScopeDraft,
                  ...isProjectScope ? { sessionId } : {}
                },
                successMessage: `\u5DF2\u6DFB\u52A0\u6587\u732E/\u4EE3\u7801\u76EE\u5F55\uFF1A${root}`,
                onSuccess: () => {
                  setCorpusRootDraft("");
                  setAddCorpusOpen(false);
                  setCorpusSourcesExpanded(true);
                }
              });
            }
          },
          h6(
            "div",
            { className: "bioeyes-row-between" },
            h6("strong", {}, "\u6DFB\u52A0\u6587\u732E / \u4EE3\u7801\u76EE\u5F55"),
            h6("button", { type: "button", className: "bioeyes-btn-compact", onClick: () => setAddCorpusOpen(false) }, "\u6536\u8D77")
          ),
          h6(
            "div",
            { className: "bioeyes-row" },
            h6("input", {
              className: "bioeyes-grow bioeyes-mono",
              value: corpusRootDraft,
              onChange: (e) => setCorpusRootDraft(e.target.value),
              placeholder: "\u8F93\u5165\u672C\u5730\u6587\u732E PDF\u3001\u7B14\u8BB0\u6216\u9879\u76EE\u4EE3\u7801\u76EE\u5F55\u7EDD\u5BF9\u8DEF\u5F84",
              "aria-label": "\u8BED\u6599\u76EE\u5F55\u8DEF\u5F84"
            }),
            h6(
              "select",
              {
                value: corpusScopeDraft,
                "aria-label": "\u8BED\u6599\u5E93\u5F52\u5C5E\u8303\u56F4",
                onChange: (e) => setCorpusScopeDraft(e.target.value)
              },
              h6("option", { value: "public" }, "\u5171\u4EAB\u516C\u5171\u5E93"),
              h6("option", { value: "project", disabled: !hasProjectScope }, hasProjectScope ? "\u5F53\u524D\u9879\u76EE\u5E93" : "\u5F53\u524D\u9879\u76EE\u5E93\uFF08\u9700\u7ED1\u5B9A\u79D1\u7814\u4EFB\u52A1\uFF09")
            )
          ),
          h6(
            "div",
            { className: "bioeyes-row" },
            activeSessionCwd && h6("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              onClick: () => {
                setCorpusRootDraft(activeSessionCwd);
                if (hasProjectScope) setCorpusScopeDraft("project");
              }
            }, hasProjectScope ? "\u586B\u5165\u5F53\u524D\u9879\u76EE\u76EE\u5F55" : "\u586B\u5165\u4F1A\u8BDD\u5DE5\u4F5C\u76EE\u5F55"),
            h6("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              disabled: pickingDir,
              onClick: () => handlePickCorpusFolder()
            }, pickingDir ? "\u6253\u5F00\u76EE\u5F55\u9009\u62E9\u5668\u2026" : "\u9009\u76EE\u5F55"),
            h6("button", {
              type: "submit",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: actionBusy || !corpusRootDraft.trim()
            }, "\u6DFB\u52A0\u76EE\u5F55")
          )
        ),
        // Registered Sources Strip
        h6(
          "article",
          { className: "bioeyes-card bioeyes-stack", "aria-label": "\u5DF2\u6DFB\u52A0\u6587\u732E\u4E0E\u4EE3\u7801\u5E93" },
          h6(
            "div",
            { className: "bioeyes-row-between" },
            h6(
              "div",
              { className: "bioeyes-row" },
              h6("strong", {}, `\u5DF2\u6DFB\u52A0\u6587\u732E\u4E0E\u4EE3\u7801\u6E90\uFF08${sources.length}\uFF09`),
              retrievalStatus && sources.length === 0 && h6(
                Badge,
                { tone: retrievalStatus.pdfExtractorAvailable ? "ok" : "neutral" },
                retrievalStatus.pdfExtractorAvailable ? "PyMuPDF PDF \u89E3\u6790\u5C31\u7EEA" : "PDF \u89E3\u6790\u672A\u542F\u7528"
              )
            ),
            h6(
              "div",
              { className: "bioeyes-row" },
              sources.length > 0 && h6("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                "aria-expanded": corpusSourcesExpanded,
                onClick: () => setCorpusSourcesExpanded((expanded) => !expanded)
              }, corpusSourcesExpanded ? "\u6536\u8D77\u76EE\u5F55" : "\u67E5\u770B\u76EE\u5F55"),
              h6("button", {
                type: "button",
                className: "bioeyes-btn-compact",
                onClick: () => setAddCorpusOpen((open) => !open)
              }, "+ \u6DFB\u52A0\u6587\u732E/\u4EE3\u7801\u76EE\u5F55")
            )
          ),
          sources.length === 0 ? h6(
            "p",
            { className: "bioeyes-muted", style: { margin: 0 } },
            "\u5C1A\u672A\u6DFB\u52A0\u672C\u5730\u6587\u732E\u6216\u4EE3\u7801\u76EE\u5F55\uFF1B\u70B9\u51FB\u300C+ \u6DFB\u52A0\u6587\u732E/\u4EE3\u7801\u76EE\u5F55\u300D\u5373\u53EF\u81EA\u52A8\u589E\u91CF\u7D22\u5F15 Markdown\u3001Python/R \u4EE3\u7801\u3001Notebook \u4E0E PDF\u3002"
          ) : corpusSourcesExpanded && h6(
            "div",
            { className: "bioeyes-stack", style: { gap: "6px" } },
            retrievalStatus && h6(
              "div",
              { className: "bioeyes-row" },
              h6(
                Badge,
                { tone: retrievalStatus.pdfExtractorAvailable ? "ok" : "neutral" },
                retrievalStatus.pdfExtractorAvailable ? "PyMuPDF PDF \u89E3\u6790\u5C31\u7EEA" : "PDF \u89E3\u6790\u672A\u542F\u7528"
              )
            ),
            ...sources.map((src, idx) => h6(
              "div",
              { key: src.id || idx, className: "bioeyes-file-row" },
              h6(
                "div",
                { className: "bioeyes-row" },
                h6("span", { className: "bioeyes-mono" }, sourceLabel(src)),
                h6(Badge, { tone: "neutral" }, src.scope === "public" ? "\u5171\u4EAB\u516C\u5171\u5E93" : "\u9879\u76EE\u5E93")
              ),
              src.id && h6(
                "div",
                { className: "bioeyes-row" },
                h6("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: actionBusy,
                  onClick: () => {
                    const isProjectSource = src.scope === "project";
                    const targetProjectId = src.projectId || activeProjectId;
                    const bindCurrentSession = Boolean(isProjectSource && activeResearchEnabled && sessionId && (!src.projectId || src.projectId === activeProjectId));
                    onRequestConfirm({
                      kind: "local-action",
                      title: "\u786E\u8BA4\u589E\u91CF\u7D22\u5F15\u6587\u672C\u4E0E\u4EE3\u7801",
                      description: "\u4EC5\u626B\u63CF\u8BE5\u76EE\u5F55\u4E2D\u65B0\u589E\u6216\u4FEE\u6539\u7684\u6587\u672C\u3001\u4EE3\u7801\u3001Notebook \u4E0E PDF \u6587\u4EF6\u5E76\u589E\u91CF\u66F4\u65B0\u68C0\u7D22\u7D22\u5F15\u3002",
                      details: isProjectSource ? `${sourceLabel(src)}
\u5F52\u5C5E\uFF1A\u9879\u76EE\u5E93\uFF08\u9879\u76EE ${targetProjectId || "\u5F53\u524D\u4F1A\u8BDD"}\uFF09` : `${sourceLabel(src)}
\u5F52\u5C5E\uFF1A\u5171\u4EAB\u516C\u5171\u5E93`,
                      confirmLabel: "\u5F00\u59CB\u589E\u91CF\u7D22\u5F15",
                      ...bindCurrentSession ? { boundSessionId: sessionId, boundProjectId: targetProjectId } : {},
                      payload: {
                        action: "importCorpus",
                        sourceId: src.id,
                        mediaExplicit: false,
                        ...bindCurrentSession ? { sessionId } : {}
                      },
                      successMessage: `\u5DF2\u89E6\u53D1\u300C${sourceLabel(src)}\u300D\u589E\u91CF\u7D22\u5F15\u3002`
                    });
                  }
                }, "\u589E\u91CF\u7D22\u5F15"),
                h6("button", {
                  type: "button",
                  className: "bioeyes-btn-compact",
                  disabled: actionBusy,
                  onClick: () => {
                    const isProjectSource = src.scope === "project";
                    const targetProjectId = src.projectId || activeProjectId;
                    const bindCurrentSession = Boolean(isProjectSource && activeResearchEnabled && sessionId && (!src.projectId || src.projectId === activeProjectId));
                    setMediaImportModal({
                      source: src,
                      checked: false,
                      busy: false,
                      boundSessionId: bindCurrentSession ? sessionId : "",
                      boundProjectId: bindCurrentSession ? targetProjectId : ""
                    });
                  }
                }, "\u6279\u91CF\u5BFC\u5165\u591A\u5A92\u4F53")
              )
            ))
          )
        ),
        // Retrieval Results Split List + Inspector
        filtersChanged && h6("p", { role: "status", className: "bioeyes-muted" }, "\u7B5B\u9009\u6761\u4EF6\u5DF2\u66F4\u6539\uFF0C\u70B9\u51FB\u68C0\u7D22\u4EE5\u5237\u65B0\u7ED3\u679C\u3002"),
        retrievalError && h6("p", { role: "alert", style: { margin: 0 } }, retrievalError),
        retrievalLoading && h6("p", { role: "status", className: "bioeyes-muted", style: { margin: 0 } }, "\u6B63\u5728\u68C0\u7D22\u2026"),
        retrievalData && h6(
          "div",
          { className: "bioeyes-row" },
          h6(Badge, { tone: degraded ? "warn" : "ok" }, degraded ? "\u964D\u7EA7\u7ED3\u679C" : `\u547D\u4E2D ${hits.length} \u9879`),
          retrievalData.official && h6(Badge, { tone: "info" }, "DSH \u5B98\u65B9\u8054\u7F51\u68C0\u7D22"),
          channels.length > 0 && h6("span", { className: "bioeyes-muted" }, `\u901A\u9053\uFF1A${channels.join("\u3001")}`),
          modelName(retrievalData.model) && h6("span", { className: "bioeyes-muted" }, `\u6A21\u578B\uFF1A${rawText(modelName(retrievalData.model))}`),
          degraded && degradedReasons.length > 0 && h6(
            "span",
            { className: "bioeyes-muted" },
            `\u8BF4\u660E\uFF1A${degradedReasons.map((r) => humanizeReason(r)).join("\uFF1B")}`
          )
        )
      ),
      h6(
        "div",
        { className: "bioeyes-library-split bioeyes-library-corpus-split" },
        h6(
          "div",
          { className: "bioeyes-library-list", role: "region", tabIndex: 0, "aria-label": "\u68C0\u7D22\u547D\u4E2D\u5217\u8868" },
          !retrievalData && !retrievalLoading && h6(
            "p",
            { className: "bioeyes-muted" },
            "\u5728\u4E0A\u65B9\u8F93\u5165\u5173\u952E\u8BCD\u5E76\u70B9\u51FB\u300C\u68C0\u7D22\u300D\uFF0C\u5373\u53EF\u5728\u672C\u5730 PDF/\u4EE3\u7801\u5E93\u3001\u516C\u5F00\u5B66\u672F\u5E93\u6216\u5B98\u65B9\u8054\u7F51\u901A\u9053\u4E2D\u68C0\u7D22\uFF08\u4EC5\u6309\u9700\u63D0\u4EA4\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u8F6E\u8BE2\uFF09\u3002"
          ),
          retrievalData && !retrievalLoading && hits.length === 0 && h6("p", { className: "bioeyes-muted" }, "\u6CA1\u6709\u5339\u914D\u7684\u68C0\u7D22\u7ED3\u679C\uFF0C\u53EF\u5C1D\u8BD5\u52FE\u9009\u300C\u542B\u516C\u5F00\u5B66\u672F\u5E93\u300D\u6216\u300C\u5B98\u65B9\u8054\u7F51\u68C0\u7D22\u300D\u3002"),
          ...hits.map((hit, idx) => {
            const key = hit.id || `hit-${idx}`;
            const isSelected = (selectedHit?.id || `hit-${hits.indexOf(selectedHit)}`) === key || selectedHitKey === key;
            const snippet = rawText(hit.snippet || hit.excerpt || hit.text || "", "");
            const shortSnippet = snippet.length > 160 ? `${snippet.slice(0, 160)}\u2026` : snippet;
            const loc = hitLocParts(hit);
            return h6(
              "button",
              {
                key,
                type: "button",
                className: isSelected ? "bioeyes-list-item bioeyes-list-item-active" : "bioeyes-list-item",
                "aria-pressed": isSelected,
                onClick: () => {
                  setSelectedHitKey(key);
                  globalThis.requestAnimationFrame?.(() => {
                    const preview = resultPreviewRef.current;
                    if (!preview?.isConnected) return;
                    const match = preview.querySelector("mark");
                    (match || preview).scrollIntoView({ block: "nearest", inline: "nearest" });
                  });
                }
              },
              h6(
                "div",
                { className: "bioeyes-row-between" },
                h6("strong", { className: "bioeyes-truncate" }, hitTitleOf(hit, idx)),
                Number.isFinite(hit.score) && h6("span", { className: "bioeyes-muted bioeyes-mono" }, hit.score.toFixed(3))
              ),
              loc.length > 0 && h6("span", { className: "bioeyes-muted" }, loc.join(" \xB7 ")),
              shortSnippet && h6("span", { className: "bioeyes-muted bioeyes-clamp-2" }, highlightTerms(shortSnippet, activeQuery))
            );
          })
        ),
        h6(
          "article",
          { key: selectedHitKey, className: "bioeyes-card bioeyes-library-inspector bioeyes-library-result-inspector", "aria-label": "\u68C0\u7D22\u7ED3\u679C\u8BE6\u60C5" },
          !selectedHit ? h6("p", { className: "bioeyes-muted" }, "\u9009\u62E9\u5DE6\u4FA7\u68C0\u7D22\u547D\u4E2D\u9879\u4EE5\u67E5\u770B\u9AD8\u4EAE PDF/\u4EE3\u7801\u7247\u6BB5\uFF0C\u5E76\u4E00\u952E\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u5F15\u7528\u3002") : h6(
            import_react6.default.Fragment,
            {},
            h6(
              "div",
              { className: "bioeyes-library-inspector-head" },
              h6(
                "div",
                { className: "bioeyes-row-between" },
                h6("h3", { style: { margin: 0 } }, hitTitleOf(selectedHit, 0)),
                Number.isFinite(selectedHit.score) && h6(Badge, { tone: "neutral" }, `\u76F8\u5173\u5EA6 ${selectedHit.score.toFixed(3)}`)
              )
            ),
            h6(
              "div",
              { ref: resultPreviewRef, className: "bioeyes-library-inspector-body", role: "region", tabIndex: 0, "aria-label": "\u68C0\u7D22\u7ED3\u679C\u6B63\u6587" },
              h6(
                "pre",
                { className: "bioeyes-pre" },
                highlightTerms(rawText(selectedHit.text || selectedHit.excerpt || selectedHit.snippet || "", ""), activeQuery)
              ),
              (selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url) && h6(Line, {
                label: "\u6765\u6E90",
                raw: true,
                value: selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url
              }),
              hitLocParts(selectedHit).length > 0 && h6(Line, { label: "\u5B9A\u4F4D", raw: true, value: hitLocParts(selectedHit).join(" \xB7 ") }),
              selectedHit.publishedAt && h6(Line, { label: "\u53D1\u5E03\u65F6\u95F4", raw: true, value: selectedHit.publishedAt })
            ),
            sessionId && retrievalScopeMatches && h6(
              "div",
              { className: "bioeyes-library-inspector-footer" },
              h6("button", {
                type: "button",
                className: "bioeyes-research-primary bioeyes-btn-compact",
                disabled: requestBusy || retrievalLoading || Boolean(retrievalError) || !retrievalScopeMatches,
                onClick: () => {
                  const liveCtx = latestSearchContextRef.current;
                  if (!retrievalState || !retrievalScopeMatches || retrievalState.scopeKey !== liveCtx.scopeKey || retrievalState.sessionId !== liveCtx.sessionId || retrievalState.projectId !== liveCtx.projectId || retrievalState.query !== liveCtx.query || retrievalState.scope !== liveCtx.scope || !hits.includes(selectedHit)) {
                    return;
                  }
                  const src = selectedHit.locator?.file || selectedHit.locator?.sourceReference || selectedHit.source || selectedHit.path || selectedHit.url || "";
                  const locs = hitLocParts(selectedHit);
                  const full = rawText(selectedHit.text || selectedHit.excerpt || selectedHit.snippet || "", "");
                  return onSendToChat({
                    kind: "retrieval-hit",
                    title: `\u68C0\u7D22\u8D44\u6599\uFF1A${hitTitleOf(selectedHit, 0)}`,
                    summary: [src, ...locs].filter(Boolean).join(" \xB7 ") || "\u68C0\u7D22\u547D\u4E2D\u8D44\u6599",
                    content: clipUtf8([
                      `\u6807\u9898\uFF1A${hitTitleOf(selectedHit, 0)}`,
                      src ? `\u6765\u6E90\uFF1A${src}` : "",
                      locs.length ? `\u5B9A\u4F4D\uFF1A${locs.join(" \xB7 ")}` : "",
                      selectedHit.publishedAt ? `\u53D1\u5E03\u65F6\u95F4\uFF1A${selectedHit.publishedAt}` : "",
                      "",
                      full
                    ].filter(Boolean).join("\n"), 1e4),
                    prompt: "\u8BF7\u53C2\u8003\u4EE5\u4E0B\u68C0\u7D22\u547D\u4E2D\u7684\u6587\u732E/\u4EE3\u7801\u7247\u6BB5\uFF0C\u7ED3\u5408\u5F53\u524D\u7814\u7A76\u4EFB\u52A1\u7ED9\u51FA\u89E3\u8BFB\u6216\u5E94\u7528\u5EFA\u8BAE\u3002"
                  });
                }
              }, "\u53D1\u7ED9\u5F53\u524D\u4F1A\u8BDD")
            )
          )
        )
      )
    );
  };
  const renderMediaImportModal = () => {
    if (!mediaImportModal) return null;
    const src = mediaImportModal.source;
    return h6(
      "div",
      {
        className: "bioeyes-modal-backdrop",
        role: "presentation",
        onClick: (event) => {
          if (event.target === event.currentTarget && !mediaImportModal.busy) {
            setMediaImportModal(null);
          }
        }
      },
      h6(
        "div",
        {
          className: "bioeyes-modal",
          role: "dialog",
          "aria-modal": true,
          "aria-label": "\u786E\u8BA4\u663E\u5F0F\u6279\u91CF\u5BFC\u5165\u591A\u5A92\u4F53"
        },
        h6("h3", {}, "\u786E\u8BA4\u663E\u5F0F\u6279\u91CF\u5BFC\u5165\u591A\u5A92\u4F53"),
        h6("p", {}, "\u6587\u672C\u4E0E\u4EE3\u7801\u652F\u6301\u81EA\u52A8\u589E\u91CF\u7D22\u5F15\uFF1B\u56FE\u50CF\u3001\u97F3\u9891\u4E0E\u89C6\u9891\u7B49\u591A\u5A92\u4F53\u6587\u4EF6\u4EC5\u5728\u60A8\u663E\u5F0F\u786E\u8BA4\u540E\u6279\u91CF\u5165\u5E93\uFF0C\u8017\u65F6\u4E0E\u78C1\u76D8\u5360\u7528\u9AD8\u4E8E\u7EAF\u6587\u672C\u7D22\u5F15\u3002"),
        h6(
          "div",
          { className: "bioeyes-card-subtle bioeyes-mono bioeyes-modal-details" },
          [
            `\u8BED\u6599\u6E90\uFF1A${sourceLabel(src)}`,
            src.scope === "project" ? `\u5F52\u5C5E\uFF1A\u9879\u76EE\u5E93\uFF08\u9879\u76EE ${src.projectId || mediaImportModal.boundProjectId || activeProjectId || "\u5F53\u524D\u4F1A\u8BDD"}\uFF09` : "\u5F52\u5C5E\uFF1A\u5171\u4EAB\u516C\u5171\u5E93",
            "\u6A21\u5F0F\uFF1A\u663E\u5F0F\u6279\u91CF\u591A\u5A92\u4F53\u5165\u5E93\uFF08mediaExplicit = true\uFF09"
          ].join("\n")
        ),
        h6(
          "label",
          { className: "bioeyes-row", style: { cursor: "pointer" } },
          h6("input", {
            type: "checkbox",
            checked: Boolean(mediaImportModal.checked),
            disabled: mediaImportModal.busy,
            onChange: (e) => setMediaImportModal((prev) => prev ? { ...prev, checked: e.target.checked } : null),
            style: { minHeight: "auto", width: "auto" }
          }),
          "\u6211\u5DF2\u786E\u8BA4\u5BF9\u4E0A\u8FF0\u76EE\u5F55\u6267\u884C\u663E\u5F0F\u6279\u91CF\u591A\u5A92\u4F53\u5165\u5E93"
        ),
        h6(
          "div",
          { className: "bioeyes-row", style: { justifyContent: "flex-end", marginTop: "4px" } },
          h6("button", {
            type: "button",
            disabled: mediaImportModal.busy,
            onClick: () => setMediaImportModal(null)
          }, "\u53D6\u6D88"),
          h6("button", {
            type: "button",
            className: "bioeyes-research-primary",
            disabled: !mediaImportModal.checked || mediaImportModal.busy,
            onClick: () => handleConfirmMediaImport()
          }, mediaImportModal.busy ? "\u6B63\u5728\u5904\u7406\u2026" : "\u786E\u8BA4\u6279\u91CF\u5BFC\u5165\u591A\u5A92\u4F53")
        )
      )
    );
  };
  return h6(
    "section",
    {
      className: "bioeyes-workbench-page",
      "aria-label": "\u79D1\u7814\u8D44\u6599\u5E93",
      "data-workbench-page": "library"
    },
    h6(
      "div",
      { className: "bioeyes-master-detail bioeyes-library-layout" },
      renderLeftTree(),
      h6(
        "div",
        { className: category === "corpus" ? "bioeyes-detail-canvas bioeyes-library-canvas bioeyes-library-corpus-canvas" : "bioeyes-detail-canvas bioeyes-library-canvas" },
        h6("div", { className: "bioeyes-library-toolbar" }, renderSearchBar(), renderFilters()),
        category === "starter" || category === "skills" ? renderSkillsContent() : category === "templates" ? renderTemplatesContent() : renderCorpusContent()
      )
    ),
    renderMediaImportModal()
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-api.mjs
var import_react7 = __toESM(require("react"), 1);
var h7 = import_react7.default.createElement;
var box = { border: "1px solid rgba(127,127,127,.25)", borderRadius: 8, padding: 12, marginBottom: 12 };
var row = { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" };
var btn = { padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(127,127,127,.4)", background: "transparent", color: "inherit", cursor: "pointer" };
var smallBtn = { ...btn, padding: "2px 8px", fontSize: 12 };
var input = { flex: 1, minWidth: 220, padding: "6px 8px", borderRadius: 6, border: "1px solid rgba(127,127,127,.4)", background: "transparent", color: "inherit" };
var mono = { width: "100%", minHeight: 40, padding: 6, borderRadius: 6, border: "1px solid rgba(127,127,127,.4)", background: "transparent", color: "inherit", fontFamily: "monospace" };
var pre = { whiteSpace: "pre-wrap", maxHeight: 220, overflow: "auto", fontSize: 12, background: "rgba(127,127,127,.08)", padding: 6, borderRadius: 6, marginTop: 4 };
var fieldRow = { display: "flex", gap: 8, alignItems: "center", marginTop: 4, flexWrap: "wrap" };
var fieldLabel = { minWidth: 120, fontSize: 13 };
var hint = { opacity: 0.7, fontSize: 12 };
var linkStyle = { color: "#3b82f6", textDecoration: "underline", cursor: "pointer" };
var tableStyle = { width: "100%", borderCollapse: "collapse", fontSize: 13, marginTop: 6 };
var thStyle = { textAlign: "left", borderBottom: "1px solid rgba(127,127,127,.3)", padding: "4px 6px" };
var tdStyle = { borderBottom: "1px solid rgba(127,127,127,.15)", padding: "4px 6px", verticalAlign: "top" };
function serviceOptions(services) {
  const direct = Array.isArray(services?.services) ? services.services : [];
  if (direct.length > 0) {
    return direct.map((item) => ({ id: String(item?.id || ""), name: String(item?.name || "") })).filter((item) => item.id);
  }
  const groups = services && typeof services.categories === "object" && services.categories ? Object.values(services.categories) : [];
  const out = [];
  for (const group of groups) {
    const entries = Array.isArray(group?.services) ? group.services : Array.isArray(group?.items) ? group.items : [];
    for (const item of entries) {
      if (item?.id) out.push({ id: String(item.id), name: String(item.name || "") });
    }
  }
  return out;
}
function serviceEntries(services) {
  const direct = Array.isArray(services?.services) ? services.services : [];
  if (direct.length > 0) return direct.filter((item) => item && item.id);
  const groups = services && typeof services.categories === "object" && services.categories ? Object.values(services.categories) : [];
  const out = [];
  for (const group of groups) {
    const entries = Array.isArray(group?.services) ? group.services : Array.isArray(group?.items) ? group.items : [];
    for (const item of entries) if (item?.id) out.push(item);
  }
  return out;
}
function serviceEndpoints(services, serviceId) {
  const id = String(serviceId || "").trim();
  if (!id) return [];
  const item = serviceEntries(services).find((entry) => String(entry?.id || "") === id);
  const list = Array.isArray(item?.endpoints) ? item.endpoints : [];
  return list.map((ep) => ({ id: String(ep?.id || ep?.name || ""), name: String(ep?.name || "") })).filter((ep) => ep.id);
}
function toolSchema(tool) {
  const schema = tool?.inputSchema || tool?.input_schema || null;
  return schema && typeof schema === "object" ? schema : null;
}
function schemaProps(schema) {
  const props = schema && typeof schema.properties === "object" && schema.properties ? schema.properties : {};
  return props;
}
function schemaRequired(schema) {
  return Array.isArray(schema?.required) ? schema.required.map(String) : [];
}
function propType(prop) {
  if (Array.isArray(prop?.type)) return prop.type.find((item) => item !== "null") || prop.type[0] || "string";
  return String(prop?.type || "string");
}
function coerceFieldValue(prop, value) {
  const type = propType(prop);
  if (type === "boolean") return value === true || value === "true" || value === "on";
  if (type === "number" || type === "integer") {
    if (value === void 0 || value === null || value === "") return void 0;
    const num = Number(value);
    if (Number.isNaN(num)) return void 0;
    return type === "integer" ? Math.trunc(num) : num;
  }
  if (type === "array") {
    const parts = String(value ?? "").split(",").map((part) => part.trim()).filter(Boolean);
    return parts.length > 0 ? parts : void 0;
  }
  if (value === void 0 || value === null || value === "") return void 0;
  return String(value);
}
function composeToolArgs(schema, values) {
  const props = schemaProps(schema);
  const out = {};
  for (const key of Object.keys(props)) {
    const prop = props[key] && typeof props[key] === "object" ? props[key] : {};
    if (propType(prop) === "boolean") {
      out[key] = coerceFieldValue(prop, values?.[key] === true);
      continue;
    }
    const value = coerceFieldValue(prop, values?.[key]);
    if (value !== void 0) out[key] = value;
  }
  return out;
}
function sourceItems(source) {
  for (const field of ["items", "results", "hits"]) {
    if (Array.isArray(source?.[field])) return source[field];
  }
  return [];
}
function itemTitle(item, index) {
  const candidate = item?.title || item?.name || item?.label || item?.id;
  if (candidate === void 0 || candidate === null || candidate === "") return "\u6761\u76EE " + (index + 1);
  return typeof candidate === "string" ? candidate : String(candidate);
}
function itemUrl(item) {
  const url = item?.url || item?.link || item?.href || item?.sourceUrl;
  return typeof url === "string" && url ? url : "";
}
function ApiPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [servers, setServers] = (0, import_react7.useState)([]);
  const [services, setServices] = (0, import_react7.useState)(null);
  const [tools, setTools] = (0, import_react7.useState)({});
  const [toolArgs, setToolArgs] = (0, import_react7.useState)({});
  const [toolRaw, setToolRaw] = (0, import_react7.useState)({});
  const [toolRawOpen, setToolRawOpen] = (0, import_react7.useState)({});
  const [toolResults, setToolResults] = (0, import_react7.useState)({});
  const [error, setError] = (0, import_react7.useState)("");
  const [busy, setBusy] = (0, import_react7.useState)("");
  const [query, setQuery] = (0, import_react7.useState)("");
  const [results, setResults] = (0, import_react7.useState)(null);
  const [hiddenSources, setHiddenSources] = (0, import_react7.useState)({});
  const [expandedSources, setExpandedSources] = (0, import_react7.useState)({});
  const [resultView, setResultView] = (0, import_react7.useState)("cards");
  const [invokeService, setInvokeService] = (0, import_react7.useState)("");
  const [invokeEndpoint, setInvokeEndpoint] = (0, import_react7.useState)("");
  const [invokeParams, setInvokeParams] = (0, import_react7.useState)("");
  const [invokeResult, setInvokeResult] = (0, import_react7.useState)(null);
  (0, import_react7.useEffect)(() => {
    let cancelled = false;
    (async () => {
      try {
        const [m, w] = await Promise.all([getJson("global/mcp"), getJson("global/webapis")]);
        if (cancelled || !mounted.current) return;
        setServers(Array.isArray(m?.servers) ? m.servers : []);
        setServices(w || null);
      } catch (e) {
        if (!cancelled && mounted.current) setError(errText(e));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  const run = async (label, fn) => {
    setBusy(label);
    setError("");
    try {
      await fn();
    } catch (e) {
      if (mounted.current) setError(errText(e));
    } finally {
      if (mounted.current) setBusy("");
    }
  };
  const connect = (id) => run("connect:" + id, async () => {
    await postJson("global/mcp", { action: "connect", serverId: id });
    const t = await getJson("global/mcp", { id, tools: 1 });
    if (mounted.current) setTools((prev) => ({ ...prev, [id]: Array.isArray(t?.tools) ? t.tools : [] }));
    if (onShowToast) onShowToast("ok", "\u5DF2\u8FDE\u63A5 MCP\uFF1A" + id);
  });
  const setToolField = (key, prop, value) => setToolArgs((prev) => ({ ...prev, [key]: { ...prev[key] || {}, [prop]: value } }));
  const callTool = (id, t) => run("call:" + id + ":" + t.name, async () => {
    const key = id + "|" + t.name;
    const schema = toolSchema(t);
    const raw = (toolRaw[key] || "").trim();
    let args = {};
    if (toolRawOpen[key] && raw) {
      try {
        args = JSON.parse(raw);
      } catch {
        throw new Error("\u53C2\u6570\u4E0D\u662F\u5408\u6CD5 JSON");
      }
    } else if (schema) {
      args = composeToolArgs(schema, toolArgs[key]);
    }
    const r = await postJson("global/mcp", { action: "call", serverId: id, tool: t.name, arguments: args });
    if (mounted.current) setToolResults((prev) => ({ ...prev, [key]: r }));
  });
  const federated = () => {
    const q = query.trim();
    if (!q) {
      setError("\u8BF7\u8F93\u5165\u68C0\u7D22\u5173\u952E\u8BCD\u6216 ID");
      return;
    }
    return run("federated", async () => {
      const r = await postJson("global/webapis", { action: "federated", query: q, tool: "all" });
      if (mounted.current) {
        setResults(r);
        setHiddenSources({});
        setExpandedSources({});
      }
    });
  };
  const invoke = () => {
    const service = invokeService.trim();
    const endpoint = invokeEndpoint.trim();
    if (!service) {
      setError("\u8BF7\u9009\u62E9\u6216\u586B\u5199 BioHub \u670D\u52A1 ID");
      return;
    }
    if (!endpoint) {
      setError("\u8BF7\u586B\u5199\u63A5\u53E3\u7AEF\u70B9\uFF0C\u4F8B\u5982 esearch");
      return;
    }
    const raw = invokeParams.trim();
    let params = {};
    if (raw) {
      try {
        params = JSON.parse(raw);
      } catch {
        setError("\u53C2\u6570\u4E0D\u662F\u5408\u6CD5 JSON");
        return;
      }
    }
    return run("invoke", async () => {
      const r = await postJson("global/webapis", { action: "invoke", service, endpoint, params });
      if (mounted.current) setInvokeResult(r);
    });
  };
  const renderField = (key, propName, prop, required) => {
    const p = prop && typeof prop === "object" ? prop : {};
    const type = propType(p);
    const current = (toolArgs[key] || {})[propName];
    let control;
    if (type === "boolean") {
      control = h7("input", {
        type: "checkbox",
        checked: current === true,
        onChange: (e) => setToolField(key, propName, e.target.checked)
      });
    } else if (Array.isArray(p.enum) && p.enum.length > 0) {
      control = h7(
        "select",
        {
          style: input,
          value: current === void 0 || current === null ? "" : String(current),
          onChange: (e) => setToolField(key, propName, e.target.value)
        },
        h7("option", { value: "" }, "\uFF08\u672A\u9009\u62E9\uFF09"),
        p.enum.map((en) => h7("option", { key: String(en), value: String(en) }, String(en)))
      );
    } else if (type === "number" || type === "integer") {
      control = h7("input", {
        style: input,
        type: "number",
        step: type === "integer" ? "1" : "any",
        value: current === void 0 || current === null ? "" : current,
        onChange: (e) => setToolField(key, propName, e.target.value)
      });
    } else if (type === "array") {
      control = h7("input", {
        style: input,
        placeholder: "\u9017\u53F7\u5206\u9694\uFF0C\u4F8B\u5982 a,b,c",
        value: current === void 0 || current === null ? "" : current,
        onChange: (e) => setToolField(key, propName, e.target.value)
      });
    } else {
      control = h7("input", {
        style: input,
        value: current === void 0 || current === null ? "" : current,
        onChange: (e) => setToolField(key, propName, e.target.value)
      });
    }
    return h7(
      "div",
      { key: propName, style: fieldRow },
      h7("label", { style: fieldLabel }, text(propName + (required ? " *" : ""))),
      control,
      p.description ? h7("span", { style: hint }, text(String(p.description)).slice(0, 160)) : null
    );
  };
  const renderToolItem = (id, t) => {
    const key = id + "|" + t.name;
    const schema = toolSchema(t);
    const props = schemaProps(schema);
    const required = schemaRequired(schema);
    const propNames = Object.keys(props);
    const rawOpen = Boolean(toolRawOpen[key]);
    return h7(
      "li",
      { key: t.name, style: { marginBottom: 12 } },
      h7("strong", {}, text(t.name)),
      t.description ? h7("span", { className: "bioeyes-muted" }, " \u2014 " + text(t.description).slice(0, 120)) : null,
      propNames.length > 0 ? h7("div", { style: { marginTop: 6 } }, propNames.map((name2) => renderField(key, name2, props[name2], required.includes(name2)))) : h7(
        "p",
        { className: "bioeyes-muted", style: { margin: "4px 0" } },
        schema ? "\u8BE5\u5DE5\u5177\u65E0\u53C2\u6570\uFF0C\u53EF\u76F4\u63A5\u8C03\u7528\u3002" : "\u8BE5\u5DE5\u5177\u672A\u63D0\u4F9B\u53C2\u6570\u7ED3\u6784\uFF0C\u53EF\u76F4\u63A5\u8C03\u7528\u6216\u5728\u300C\u539F\u59CB JSON\u300D\u4E2D\u586B\u5199\u3002"
      ),
      h7(
        "div",
        { style: { ...row, marginTop: 6 } },
        h7(
          "button",
          { type: "button", style: btn, disabled: Boolean(busy), onClick: () => callTool(id, t) },
          busy === "call:" + id + ":" + t.name ? "\u8C03\u7528\u4E2D\u2026" : "\u8C03\u7528\u5DE5\u5177"
        ),
        h7("button", {
          type: "button",
          style: smallBtn,
          onClick: () => setToolRawOpen((prev) => ({ ...prev, [key]: !prev[key] }))
        }, rawOpen ? "\u6536\u8D77\u539F\u59CB JSON" : "\u539F\u59CB JSON")
      ),
      rawOpen ? h7("textarea", {
        style: { ...mono, marginTop: 6, minHeight: 64 },
        placeholder: '\u53C2\u6570 JSON\uFF0C\u4F8B\u5982 {"query":"BRCA1"}',
        value: toolRaw[key] || "",
        onChange: (e) => setToolRaw((prev) => ({ ...prev, [key]: e.target.value }))
      }) : null,
      toolResults[key] ? h7("pre", { style: pre }, JSON.stringify(toolResults[key], null, 2).slice(0, 4e3)) : null
    );
  };
  const renderServer = (s) => h7(
    "div",
    { key: s.id, style: { ...box, marginBottom: 6 } },
    h7(
      "div",
      { style: row },
      h7("strong", {}, text(s.name || s.id)),
      h7("span", { className: "bioeyes-muted" }, " " + s.id),
      h7("span", { style: { flex: 1 } }),
      h7(
        "button",
        { type: "button", style: btn, disabled: Boolean(busy), onClick: () => connect(s.id) },
        busy === "connect:" + s.id ? "\u8FDE\u63A5\u4E2D\u2026" : "\u8FDE\u63A5\u5E76\u5217\u51FA\u5DE5\u5177"
      )
    ),
    s.description ? h7("p", { className: "bioeyes-muted", style: { margin: "6px 0 0" } }, text(s.description)) : null,
    Array.isArray(tools[s.id]) ? h7("ul", { style: { margin: "8px 0 0", paddingLeft: 18 } }, tools[s.id].slice(0, 50).map((t) => renderToolItem(s.id, t))) : null
  );
  const renderSourceCheck = (source, index) => h7(
    "label",
    {
      key: "check-" + (source.sourceId || index),
      style: { ...row, gap: 4, cursor: "pointer" }
    },
    h7("input", {
      type: "checkbox",
      checked: !hiddenSources[source.sourceId],
      onChange: (e) => setHiddenSources((prev) => ({ ...prev, [source.sourceId]: !e.target.checked }))
    }),
    h7("span", {}, text(source.sourceName || source.sourceId))
  );
  const renderSourceTable = (list) => h7(
    "table",
    { style: tableStyle },
    h7("thead", {}, h7(
      "tr",
      {},
      h7("th", { style: thStyle }, "\u6765\u6E90"),
      h7("th", { style: thStyle }, "\u6761\u6570"),
      h7("th", { style: thStyle }, "\u72B6\u6001")
    )),
    h7("tbody", {}, ...list.map((source, index) => h7(
      "tr",
      { key: "row-" + (source.sourceId || index) },
      h7("td", { style: tdStyle }, text(source.sourceName || source.sourceId)),
      h7("td", { style: tdStyle }, source.ok ? String(source.hitCount ?? 0) : "\u2014"),
      h7("td", { style: tdStyle }, source.ok ? "\u6B63\u5E38" : "\u5931\u8D25")
    )))
  );
  const renderSourceCards = (list) => list.length === 0 ? h7("p", { className: "bioeyes-muted", style: { marginTop: 6 } }, "\u6CA1\u6709\u52FE\u9009\u4EFB\u4F55\u6765\u6E90\u3002") : h7("ul", { style: { margin: "6px 0 0", paddingLeft: 18 } }, ...list.map((source, index) => {
    const items = sourceItems(source);
    const expanded = Boolean(expandedSources[source.sourceId]);
    return h7(
      "li",
      { key: "src-" + (source.sourceId || index), style: { marginBottom: 6 } },
      h7(
        "div",
        { style: row },
        h7("strong", {}, text(source.sourceName || source.sourceId)),
        h7("span", { className: "bioeyes-muted" }, " \u2014 " + (source.ok ? (source.hitCount ?? 0) + " \u6761" : "\u5931\u8D25")),
        source.ok && items.length > 0 ? h7("button", {
          type: "button",
          style: smallBtn,
          onClick: () => setExpandedSources((prev) => ({ ...prev, [source.sourceId]: !expanded }))
        }, expanded ? "\u6536\u8D77" : "\u5C55\u5F00\u524D " + Math.min(items.length, 10) + " \u6761") : null
      ),
      expanded ? h7(
        "ul",
        { style: { margin: "4px 0 0", paddingLeft: 16 } },
        ...items.slice(0, 10).map((item, itemIndex) => {
          const url = itemUrl(item);
          return h7(
            "li",
            { key: itemIndex, style: { marginBottom: 2 } },
            url ? h7("a", { href: url, target: "_blank", rel: "noopener noreferrer", style: linkStyle }, itemTitle(item, itemIndex)) : h7("span", {}, itemTitle(item, itemIndex))
          );
        })
      ) : null
    );
  }));
  const allSources = Array.isArray(results?.sources) ? results.sources : [];
  const visibleSources = allSources.filter((source) => !hiddenSources[source.sourceId]);
  const currentEndpoints = serviceEndpoints(services, invokeService);
  return h7(
    "div",
    { className: "bioeyes-workbench-page api", style: { padding: "4px 2px", overflow: "auto" } },
    error ? h7("p", { role: "alert", className: "bioeyes-notice" }, error) : null,
    h7(
      "section",
      { style: box },
      h7("h3", { style: { margin: "0 0 8px" } }, "MCP \u670D\u52A1\u5668"),
      h7("p", { className: "bioeyes-muted", style: { margin: "0 0 8px" } }, "\u8FDE\u63A5 MCP \u670D\u52A1\u5668\u5E76\u6D4F\u89C8\u3001\u8C03\u7528\u5DE5\u5177\uFF08askWheat \u4E3A\u5185\u7F6E\u793A\u4F8B\uFF09\u3002"),
      servers.length === 0 ? h7("p", { className: "bioeyes-muted" }, "\u52A0\u8F7D\u4E2D\u2026") : h7("div", { className: "bioeyes-stack", style: { gap: 8 } }, servers.map(renderServer))
    ),
    h7(
      "section",
      { style: box },
      h7("h3", { style: { margin: "0 0 8px" } }, "BioHub \u516C\u5171\u751F\u4FE1\u63A5\u53E3"),
      h7(
        "p",
        { className: "bioeyes-muted", style: { margin: "0 0 8px" } },
        services ? "\u5DF2\u6CE8\u518C " + (services.total || (services.categories ? Object.keys(services.categories).length : "")) + " \u9879\u516C\u5171\u63A5\u53E3\uFF0C\u6309\u5173\u952E\u8BCD\u805A\u5408\u68C0\u7D22\uFF08MyGene\u3001UniProt\u3001Ensembl \u7B49\uFF09\u3002" : "\u52A0\u8F7D\u4E2D\u2026"
      ),
      h7(
        "div",
        { style: row },
        h7("input", { style: input, placeholder: "\u4F8B\u5982 BRCA1 / TP53 / \u57FA\u56E0ID", value: query, onChange: (e) => setQuery(e.target.value), onKeyDown: (e) => {
          if (e.key === "Enter") federated();
        } }),
        h7("button", { type: "button", style: btn, disabled: Boolean(busy), onClick: federated }, busy === "federated" ? "\u68C0\u7D22\u4E2D\u2026" : "\u805A\u5408\u68C0\u7D22")
      ),
      results ? h7(
        "div",
        { style: { marginTop: 8 } },
        h7(
          "div",
          { style: { ...row, justifyContent: "space-between" } },
          h7(
            "p",
            { className: "bioeyes-muted", style: { margin: 0 } },
            "\u547D\u4E2D " + (results.totalHits ?? 0) + " \u6761\uFF0C\u7528\u65F6 " + (results.durationMs ?? 0) + " ms"
          ),
          h7(
            "div",
            { style: row },
            h7("button", { type: "button", style: resultView === "cards" ? { ...smallBtn, fontWeight: "bold" } : smallBtn, onClick: () => setResultView("cards") }, "\u5361\u7247"),
            h7("button", { type: "button", style: resultView === "table" ? { ...smallBtn, fontWeight: "bold" } : smallBtn, onClick: () => setResultView("table") }, "\u8868\u683C")
          )
        ),
        allSources.length > 0 ? h7("div", { style: { ...row, marginTop: 6 } }, ...allSources.map(renderSourceCheck)) : h7("p", { className: "bioeyes-muted" }, "\u672C\u6B21\u68C0\u7D22\u6CA1\u6709\u6765\u6E90\u3002"),
        resultView === "table" ? renderSourceTable(visibleSources) : renderSourceCards(visibleSources)
      ) : null
    ),
    h7(
      "section",
      { style: box },
      h7("h3", { style: { margin: "0 0 8px" } }, "BioHub \u5355\u63A5\u53E3\u8C03\u7528"),
      h7(
        "p",
        { className: "bioeyes-muted", style: { margin: "0 0 8px" } },
        "\u9009\u62E9\u516C\u5171\u63A5\u53E3\u670D\u52A1\u4E0E\u7AEF\u70B9\uFF0C\u6309 JSON \u4F20\u5165\u53C2\u6570\u76F4\u63A5\u8C03\u7528\uFF08\u4F8B\u5982 ncbi-eutils / esearch\uFF09\u3002"
      ),
      h7(
        "div",
        { style: row },
        h7("input", {
          style: input,
          list: "bioeyes-webapis-services",
          placeholder: "\u670D\u52A1 ID\uFF0C\u4F8B\u5982 ncbi-eutils",
          value: invokeService,
          onChange: (e) => setInvokeService(e.target.value)
        }),
        h7(
          "datalist",
          { id: "bioeyes-webapis-services" },
          serviceOptions(services).map((item) => h7("option", { key: item.id, value: item.id }, item.name || item.id))
        ),
        currentEndpoints.length > 0 ? h7(
          "select",
          {
            style: input,
            value: invokeEndpoint,
            onChange: (e) => setInvokeEndpoint(e.target.value)
          },
          h7("option", { value: "" }, "\uFF08\u9009\u62E9\u7AEF\u70B9\uFF09"),
          currentEndpoints.map((ep) => h7("option", { key: ep.id, value: ep.id }, ep.name ? ep.id + " \u2014 " + ep.name : ep.id))
        ) : h7("input", {
          style: input,
          placeholder: "\u7AEF\u70B9\uFF0C\u4F8B\u5982 esearch",
          value: invokeEndpoint,
          onChange: (e) => setInvokeEndpoint(e.target.value)
        })
      ),
      h7("textarea", {
        style: { ...mono, marginTop: 8, minHeight: 64 },
        placeholder: '\u53C2\u6570 JSON\uFF0C\u4F8B\u5982 {"db":"gene","term":"BRCA1","retmode":"json"}',
        value: invokeParams,
        onChange: (e) => setInvokeParams(e.target.value)
      }),
      h7(
        "div",
        { style: { ...row, marginTop: 8 } },
        h7(
          "button",
          { type: "button", style: btn, disabled: Boolean(busy), onClick: invoke },
          busy === "invoke" ? "\u8C03\u7528\u4E2D\u2026" : "\u8C03\u7528\u63A5\u53E3"
        )
      ),
      invokeResult ? h7("pre", { style: pre }, JSON.stringify(invokeResult, null, 2).slice(0, 4e3)) : null
    )
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/research-page-viz.mjs
var import_react8 = __toESM(require("react"), 1);
var h8 = import_react8.default.createElement;
var box2 = { border: "1px solid rgba(127,127,127,.25)", borderRadius: 8, padding: 12, marginBottom: 12 };
var row2 = { display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" };
var btn2 = { padding: "4px 10px", borderRadius: 6, border: "1px solid rgba(127,127,127,.4)", background: "transparent", color: "inherit", cursor: "pointer" };
var input2 = { flex: 1, minWidth: 220, padding: "6px 8px", borderRadius: 6, border: "1px solid rgba(127,127,127,.4)", background: "transparent", color: "inherit" };
var barRow = { display: "flex", gap: 8, alignItems: "center", marginTop: 6 };
var barName = { width: 160, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
var barTrack = { flex: 1, minWidth: 120, height: 10, borderRadius: 5, background: "rgba(127,127,127,.18)", overflow: "hidden" };
var barFill = { height: "100%", borderRadius: 5, background: "rgba(80,140,255,.75)" };
var barCount = { width: 72, textAlign: "right", fontSize: 12, fontFamily: "monospace" };
var kpiRow = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 8, marginBottom: 8 };
var kpiCard = { border: "1px solid rgba(127,127,127,.25)", borderRadius: 8, padding: "8px 10px", background: "rgba(127,127,127,.06)" };
var kpiLabel = { margin: 0, fontSize: 12, opacity: 0.75 };
var kpiValue = { margin: "2px 0 0", fontSize: 18, fontWeight: 600, fontFamily: "monospace" };
var galleryGrid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8, marginTop: 8 };
var galleryCell = {
  display: "block",
  width: "100%",
  padding: 0,
  textAlign: "left",
  color: "inherit",
  cursor: "zoom-in",
  border: "1px solid rgba(127,127,127,.25)",
  borderRadius: 8,
  overflow: "hidden",
  background: "rgba(127,127,127,.06)"
};
var galleryImg = { display: "block", width: "100%", maxHeight: 160, objectFit: "cover" };
var galleryCaption = { display: "block", padding: "4px 6px", fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };
var lightboxBackdrop = {
  position: "fixed",
  inset: 0,
  zIndex: 9999,
  background: "rgba(0,0,0,.72)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 24,
  cursor: "zoom-out"
};
var lightboxImage = {
  maxWidth: "92vw",
  maxHeight: "86vh",
  objectFit: "contain",
  borderRadius: 8,
  background: "rgba(0,0,0,.25)",
  boxShadow: "0 12px 40px rgba(0,0,0,.5)",
  cursor: "default"
};
var lightboxClose = {
  position: "fixed",
  top: 16,
  right: 16,
  padding: "6px 12px",
  borderRadius: 6,
  border: "1px solid rgba(255,255,255,.5)",
  background: "rgba(0,0,0,.45)",
  color: "#fff",
  cursor: "pointer"
};
var MAX_MEDIA_ITEMS = 12;
var MAX_GALLERY_ITEMS = 36;
function sourceRows(result) {
  const list = Array.isArray(result?.sources) ? result.sources : [];
  return list.map((item, index) => ({
    key: String(item?.sourceId || item?.sourceName || index),
    name: text(item?.sourceName || item?.sourceId || "\u6765\u6E90 " + (index + 1)),
    ok: item?.ok !== false,
    hits: Number.isFinite(Number(item?.hitCount)) ? Number(item.hitCount) : 0
  }));
}
function mediaItems(result) {
  const out = [];
  const push = (list) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      if (item.url || item.image || item.imageUrl) out.push(item);
    }
  };
  push(result?.items);
  for (const source of Array.isArray(result?.sources) ? result.sources : []) {
    if (!source || typeof source !== "object") continue;
    push(source.items);
    push(source.results);
    push(source.hits);
    if (source.url || source.image || source.imageUrl) out.push(source);
  }
  return out.slice(0, MAX_MEDIA_ITEMS);
}
function imageSrcOf(item) {
  if (!item || typeof item !== "object") return "";
  const raw = item.image ?? item.imageUrl;
  const candidate = typeof raw === "string" ? raw.trim() : raw && typeof raw === "object" && typeof raw.url === "string" ? raw.url.trim() : "";
  if (!candidate) return "";
  if (/^(?:javascript|vbscript|file):/i.test(candidate)) return "";
  return candidate;
}
function imageLabelOf(item) {
  return text(item?.title || item?.name || item?.caption || item?.description || "", "");
}
function galleryItems(result) {
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  const visit = (list, depth) => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (!item || typeof item !== "object") continue;
      const src = imageSrcOf(item);
      if (src && !seen.has(src)) {
        seen.add(src);
        out.push({ key: "img-" + out.length, src, label: imageLabelOf(item) });
      }
      if (depth < 1) {
        visit(item.items, depth + 1);
        visit(item.results, depth + 1);
        visit(item.hits, depth + 1);
      }
    }
  };
  visit(result?.items, 0);
  for (const source of Array.isArray(result?.sources) ? result.sources : []) {
    if (!source || typeof source !== "object") continue;
    visit(source.items, 0);
    visit(source.results, 0);
    visit(source.hits, 0);
  }
  return out.slice(0, MAX_GALLERY_ITEMS);
}
function countOr(value, fallback) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}
function VizPage({ onShowToast }) {
  const mounted = useMountedRef();
  const [query, setQuery] = (0, import_react8.useState)("");
  const [result, setResult] = (0, import_react8.useState)(null);
  const [error, setError] = (0, import_react8.useState)("");
  const [busy, setBusy] = (0, import_react8.useState)(false);
  const [zoom, setZoom] = (0, import_react8.useState)(null);
  (0, import_react8.useEffect)(() => {
    if (!zoom) return void 0;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape") setZoom(null);
    };
    target.addEventListener("keydown", onKeyDown);
    return () => target.removeEventListener?.("keydown", onKeyDown);
  }, [zoom]);
  const search = async () => {
    const q = query.trim();
    if (!q) {
      setError("\u8BF7\u8F93\u5165\u68C0\u7D22\u5173\u952E\u8BCD");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const r = await postJson("global/webapis", { action: "federated", query: q, tool: "all" });
      if (!mounted.current) return;
      setZoom(null);
      setResult(r);
      if (onShowToast) onShowToast("ok", "\u5DF2\u83B7\u53D6\u5404\u6765\u6E90\u547D\u4E2D\u6570\u3002");
    } catch (e) {
      if (mounted.current) setError(errText(e));
    } finally {
      if (mounted.current) setBusy(false);
    }
  };
  const rows = sourceRows(result);
  const maxHits = rows.reduce((max, item) => Math.max(max, item.hits), 0);
  const media = mediaItems(result);
  const gallery = galleryItems(result);
  const okCount = rows.filter((item) => item.ok).length;
  const totalHits = countOr(result?.totalHits, rows.reduce((sum, item) => sum + (item.ok ? item.hits : 0), 0));
  const durationMs = countOr(result?.durationMs, null);
  const kpis = [
    { key: "hits", label: "\u603B\u547D\u4E2D", value: String(totalHits) },
    { key: "sources", label: "\u6765\u6E90\u6570", value: String(rows.length) },
    { key: "ok", label: "\u6210\u529F\u6765\u6E90", value: String(okCount) },
    { key: "ms", label: "\u8017\u65F6", value: durationMs === null ? "\u2014" : durationMs + " ms" }
  ];
  const kpiBlock = h8("div", { style: kpiRow }, kpis.map((card) => h8(
    "div",
    { key: card.key, style: kpiCard },
    h8("p", { style: kpiLabel }, card.label),
    h8("p", { style: kpiValue }, card.value)
  )));
  const barsBlock = rows.length === 0 ? h8("p", { className: "bioeyes-muted" }, "\u6682\u65E0\u547D\u4E2D") : h8("div", {}, rows.map((item) => h8(
    "div",
    { key: item.key, style: barRow },
    h8("span", { style: barName, title: item.name }, item.name),
    h8(
      "div",
      { style: barTrack },
      h8("div", {
        style: {
          ...barFill,
          width: (maxHits > 0 ? Math.max(2, Math.round(item.hits / maxHits * 100)) : 0) + "%",
          background: item.ok ? barFill.background : "rgba(200,90,90,.75)"
        }
      })
    ),
    h8("span", { style: barCount }, item.ok ? String(item.hits) : "\u5931\u8D25")
  )));
  const galleryBlock = gallery.length === 0 ? h8("p", { className: "bioeyes-muted" }, result ? "\u672C\u6B21\u7ED3\u679C\u6CA1\u6709\u56FE\u7247\u3002" : "\u68C0\u7D22\u540E\u5728\u6B64\u663E\u793A\u7ED3\u679C\u4E2D\u7684\u56FE\u7247\u3002") : h8(
    "div",
    {},
    h8("p", { className: "bioeyes-muted", style: { margin: 0 } }, "\u5171 " + gallery.length + " \u5F20\u56FE\u7247"),
    h8("div", { style: galleryGrid }, gallery.map((item) => h8(
      "button",
      {
        key: item.key,
        type: "button",
        style: galleryCell,
        title: item.label || "\u67E5\u770B\u5927\u56FE",
        "aria-label": item.label ? "\u67E5\u770B\u5927\u56FE\uFF1A" + item.label : "\u67E5\u770B\u5927\u56FE",
        onClick: () => setZoom({ src: item.src, label: item.label })
      },
      h8("img", { src: item.src, alt: item.label || "\u7ED3\u679C\u56FE\u7247", style: galleryImg, loading: "lazy" }),
      item.label ? h8("span", { style: galleryCaption }, item.label) : null
    )))
  );
  const mediaBlock = media.length === 0 ? h8("p", { className: "bioeyes-muted" }, result ? "\u672C\u6B21\u7ED3\u679C\u6CA1\u6709\u53EF\u76F4\u63A5\u5C55\u793A\u7684\u94FE\u63A5\u6216\u56FE\u7247\u3002" : "\u68C0\u7D22\u540E\u5728\u6B64\u663E\u793A\u5E26\u94FE\u63A5\u6216\u56FE\u7247\u7684\u7ED3\u679C\u6761\u76EE\u3002") : h8("ul", { style: { margin: 0, paddingLeft: 18 } }, media.map((item, index) => h8(
    "li",
    { key: index, style: { marginBottom: 8 } },
    item.url ? h8("a", { href: item.url, target: "_blank", rel: "noreferrer noopener" }, text(item.title || item.name || item.url)) : h8("strong", {}, text(item.title || item.name || "\u7ED3\u679C\u6761\u76EE")),
    item.description ? h8("span", { className: "bioeyes-muted" }, " \u2014 " + text(item.description).slice(0, 120)) : null,
    item.image || item.imageUrl ? h8("img", {
      src: item.image || item.imageUrl,
      alt: text(item.title || item.name || "\u7ED3\u679C\u56FE\u7247"),
      style: { display: "block", maxWidth: "100%", maxHeight: 160, borderRadius: 6, marginTop: 4 }
    }) : null
  )));
  const lightbox = zoom ? h8(
    "div",
    {
      style: lightboxBackdrop,
      role: "presentation",
      onClick: (event) => {
        if (event.target === event.currentTarget) setZoom(null);
      }
    },
    h8("img", { src: zoom.src, alt: zoom.label || "\u7ED3\u679C\u5927\u56FE", style: lightboxImage }),
    h8("button", {
      type: "button",
      style: lightboxClose,
      "aria-label": "\u5173\u95ED\u5927\u56FE",
      onClick: () => setZoom(null)
    }, "\u5173\u95ED")
  ) : null;
  return h8(
    import_react8.default.Fragment,
    {},
    h8(
      "section",
      {
        className: "bioeyes-workbench-page",
        "aria-label": "\u751F\u4FE1\u53EF\u89C6\u5316",
        "data-workbench-page": "viz"
      },
      h8(
        "div",
        { style: { padding: "4px 2px", overflow: "auto" } },
        h8("h2", { style: { margin: "0 0 8px", fontSize: 15 } }, "\u2464 \u751F\u4FE1\u53EF\u89C6\u5316"),
        error ? h8("p", { role: "alert", className: "bioeyes-notice" }, error) : null,
        h8(
          "section",
          { style: box2 },
          h8("h3", { style: { margin: "0 0 8px" } }, "\u6765\u6E90\u547D\u4E2D\u6570"),
          h8(
            "p",
            { className: "bioeyes-muted", style: { margin: "0 0 8px" } },
            "\u8F93\u5165\u57FA\u56E0\u3001\u86CB\u767D\u6216\u5173\u952E\u8BCD\uFF0C\u6309 BioHub \u805A\u5408\u68C0\u7D22\u7ED3\u679C\u7ED8\u5236\u5404\u6765\u6E90\u547D\u4E2D\u6570\u6A2A\u5411\u6761\u5F62\u3002"
          ),
          h8(
            "div",
            { style: row2 },
            h8("input", {
              style: input2,
              placeholder: "\u4F8B\u5982 BRCA1 / TP53 / \u57FA\u56E0ID",
              value: query,
              onChange: (e) => setQuery(e.target.value),
              onKeyDown: (e) => {
                if (e.key === "Enter") search();
              }
            }),
            h8("button", { type: "button", style: btn2, disabled: busy, onClick: search }, busy ? "\u68C0\u7D22\u4E2D\u2026" : "\u805A\u5408\u68C0\u7D22")
          ),
          result ? h8("div", { style: { marginTop: 8 } }, kpiBlock, barsBlock) : null
        ),
        h8(
          "section",
          { style: box2 },
          h8("h3", { style: { margin: "0 0 8px" } }, "\u56FE\u50CF\u753B\u5ECA"),
          h8(
            "p",
            { className: "bioeyes-muted", style: { margin: "0 0 8px" } },
            "\u6C47\u603B\u5404\u6765\u6E90\u7ED3\u679C\u4E2D\u7684\u56FE\u7247\uFF0C\u70B9\u51FB\u7F29\u7565\u56FE\u67E5\u770B\u5927\u56FE\u3002"
          ),
          galleryBlock
        ),
        h8(
          "section",
          { style: box2 },
          h8("h3", { style: { margin: "0 0 8px" } }, "\u7ED3\u679C\u6761\u76EE"),
          mediaBlock
        )
      )
    ),
    lightbox
  );
}

// staging/bioeyes-dsh-hpclaw-sync/assets/plugins/dsh-hpclaw/lib/client.mjs
var name = "hpclaw";
var inject = ["slots", "sidebarRightTabs", "layout", "uiSession"];
var h9 = import_react9.default.createElement;
var WORKBENCH_PAGES = [
  ["experiments", "\u2460 \u5B9E\u9A8C\u53F0", "experiments"],
  ["files", "\u2461 \u96C6\u7FA4\u4E0E\u6587\u4EF6", "files"],
  ["library", "\u2462 \u79D1\u7814\u8D44\u6599\u5E93", "library"],
  ["api", "\u2463 \u79D1\u7814 API", "library"],
  ["viz", "\u2464 \u751F\u4FE1\u53EF\u89C6\u5316", "library"]
];
function Icon({ size = 18 } = {}) {
  return h9(ResearchIcon, {
    kind: "workbench",
    size,
    className: "bioeyes-research-icon",
    "data-dsh-panel-entry": "hpclaw"
  });
}
function UpdateDialog({ open, state, onClose, onCheck, onInstall }) {
  const info = state?.info || null;
  const status = state?.status || "idle";
  const checking = status === "checking";
  const installing = status === "installing";
  const busy = checking || installing;
  const failed = status === "error";
  const restart = status === "installed" || Boolean(info?.restartRequired);
  const hasUpdate = Boolean(info?.hasUpdate);
  const retryInstall = failed && state?.lastAction === "install" && hasUpdate && Boolean(info?.canUpdate);
  const retryCheck = failed && !retryInstall;
  const showInstall = !restart && (installing || (failed ? retryInstall : Boolean(info?.canUpdate) && hasUpdate));
  const dialogRef = (0, import_react9.useRef)(null);
  const primaryRef = (0, import_react9.useRef)(null);
  const previousFocusRef = (0, import_react9.useRef)(null);
  const lockedRef = (0, import_react9.useRef)(installing);
  const closeRef = (0, import_react9.useRef)(onClose);
  lockedRef.current = installing;
  closeRef.current = onClose;
  (0, import_react9.useEffect)(() => {
    if (!open) return void 0;
    previousFocusRef.current = globalThis.document?.activeElement || null;
    primaryRef.current?.focus?.();
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape" && !lockedRef.current) {
        event.preventDefault?.();
        closeRef.current?.();
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open]);
  if (!open) return null;
  const currentLabel = info?.currentVersion ? `\u5F53\u524D\u8FD0\u884C v${info.currentVersion}` : "\u5F53\u524D\u7248\u672C";
  const targetVersion = restart ? info?.installedVersion || info?.latestVersion || "" : info?.latestVersion;
  let title = "\u68C0\u67E5\u66F4\u65B0";
  if (restart) title = "\u66F4\u65B0\u5DF2\u5C31\u7EEA";
  else if (installing) title = `\u6B63\u5728\u66F4\u65B0\u5230 v${info?.latestVersion || ""}`;
  else if (hasUpdate) title = `\u53D1\u73B0\u65B0\u7248\u672C v${info?.latestVersion || ""}`;
  else if (checking) title = "\u6B63\u5728\u68C0\u67E5\u66F4\u65B0";
  let statusBlock = null;
  if (installing) {
    statusBlock = h9(
      "div",
      { className: "bioeyes-card-subtle bioeyes-update-progress", role: "status" },
      h9("span", { className: "bioeyes-spinner", "aria-hidden": true }),
      h9("span", {}, "\u6B63\u5728\u4E0B\u8F7D\u3001\u6821\u9A8C\u5E76\u5B89\u88C5\u66F4\u65B0\uFF0C\u8BF7\u4FDD\u6301 DSH \u8FD0\u884C\u3002")
    );
  } else if (checking) {
    statusBlock = h9(
      "div",
      { className: "bioeyes-card-subtle bioeyes-update-progress", role: "status" },
      h9("span", { className: "bioeyes-spinner", "aria-hidden": true }),
      h9("span", {}, "\u6B63\u5728\u8FDE\u63A5 GitHub \u68C0\u67E5\u65B0\u7248\u672C\u2026")
    );
  } else if (restart) {
    statusBlock = h9(
      "div",
      { className: "bioeyes-card-subtle bioeyes-update-ready", role: "status" },
      h9("strong", {}, info?.message || `\u5DF2\u5B89\u88C5 v${targetVersion}\uFF0C\u91CD\u542F DSH \u540E\u751F\u6548\u3002`),
      h9("p", { style: { margin: "4px 0 0" } }, "\u91CD\u542F DSH \u540E\uFF0C\u5DE6\u4FA7\u79D1\u7814\u5DE5\u4F5C\u53F0\u4F1A\u52A0\u8F7D\u65B0\u7248\u672C\uFF1B\u66F4\u65B0\u524D\u7684\u6587\u4EF6\u5DF2\u4FDD\u7559\u5907\u4EFD\u3002")
    );
  } else if (failed) {
    statusBlock = h9("p", { role: "alert", className: "bioeyes-update-error" }, state?.error || "\u66F4\u65B0\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5\u3002");
  } else if (info) {
    const toneClass = hasUpdate && !info.canUpdate ? "bioeyes-update-warn" : "";
    statusBlock = h9("p", { role: "status", className: toneClass, style: { margin: 0 } }, info.message || (hasUpdate ? "\u53D1\u73B0\u65B0\u7248\u672C\u3002" : "\u5DF2\u662F\u6700\u65B0\u7248\u672C\u3002"));
  }
  const notes = info?.notes && (hasUpdate || restart) && !installing && !checking ? h9(
    "div",
    { className: "bioeyes-update-notes" },
    h9("div", { className: "bioeyes-update-notes-title" }, "\u66F4\u65B0\u5185\u5BB9"),
    h9("div", { className: "bioeyes-update-notes-body" }, info.notes)
  ) : null;
  let primaryButton;
  if (showInstall) {
    primaryButton = h9("button", {
      ref: primaryRef,
      type: "button",
      className: "bioeyes-research-primary",
      disabled: busy,
      onClick: onInstall
    }, installing ? "\u6B63\u5728\u4E0B\u8F7D\u5E76\u5B89\u88C5\u2026" : retryInstall ? "\u91CD\u8BD5\u66F4\u65B0" : `\u4E0B\u8F7D\u5E76\u5B89\u88C5 v${info?.latestVersion || ""}`);
  } else if (retryCheck) {
    primaryButton = h9("button", {
      ref: primaryRef,
      type: "button",
      className: "bioeyes-research-primary",
      disabled: busy,
      onClick: onCheck
    }, checking ? "\u6B63\u5728\u68C0\u67E5\u2026" : "\u91CD\u8BD5\u68C0\u67E5");
  } else if (restart) {
    primaryButton = h9("button", {
      ref: primaryRef,
      type: "button",
      className: "bioeyes-research-primary",
      onClick: onClose
    }, "\u77E5\u9053\u4E86");
  } else if (checking) {
    primaryButton = h9("button", { ref: primaryRef, type: "button", className: "bioeyes-research-primary", disabled: true }, "\u6B63\u5728\u68C0\u67E5\u2026");
  } else {
    primaryButton = h9("button", { ref: primaryRef, type: "button", className: "bioeyes-btn-compact", onClick: onClose }, "\u5173\u95ED");
  }
  return h9(
    "div",
    {
      className: "bioeyes-modal-backdrop",
      role: "presentation",
      onClick: (event) => {
        if (event.target === event.currentTarget && !installing) onClose?.();
      }
    },
    h9(
      "div",
      {
        className: "bioeyes-modal bioeyes-modal-lg bioeyes-update-dialog",
        ref: dialogRef,
        role: "dialog",
        "aria-modal": true,
        "aria-label": title
      },
      h9(
        "div",
        { className: "bioeyes-modal-header" },
        h9("h3", { style: { margin: 0 } }, title),
        h9("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          disabled: installing,
          "aria-label": "\u5173\u95ED\u66F4\u65B0\u7A97\u53E3",
          onClick: onClose
        }, "\u2715")
      ),
      h9(
        "div",
        { className: "bioeyes-update-versions" },
        h9(Badge, { tone: "neutral" }, currentLabel),
        targetVersion && h9(
          import_react9.default.Fragment,
          {},
          h9("span", { className: "bioeyes-muted", "aria-hidden": true }, "\u2192"),
          h9(
            Badge,
            { tone: restart ? "warn" : hasUpdate ? "info" : "neutral" },
            restart ? `\u5DF2\u5B89\u88C5 v${targetVersion}` : `\u6700\u65B0 v${targetVersion}`
          )
        )
      ),
      statusBlock,
      notes,
      h9(
        "p",
        { className: "bioeyes-muted bioeyes-update-footnote", style: { margin: 0 } },
        "\u66F4\u65B0\u5305\u6765\u81EA GitHub \u516C\u5171\u53D1\u5E03\u9875\u3002\u5B89\u88C5\u524D\u4F1A\u6821\u9A8C SHA-256 \u548C\u540E\u7AEF\u6587\u4EF6\u6E05\u5355\uFF1B\u5B89\u88C5\u5B8C\u6210\u540E\u9700\u8981\u91CD\u542F DSH\u3002"
      ),
      h9(
        "div",
        { className: "bioeyes-row", style: { justifyContent: "space-between", marginTop: "4px" } },
        h9(
          "div",
          {},
          !restart && !installing && !retryCheck && h9("button", {
            type: "button",
            className: "bioeyes-btn-compact",
            disabled: busy,
            onClick: onCheck
          }, checking ? "\u6B63\u5728\u68C0\u67E5\u2026" : "\u91CD\u65B0\u68C0\u67E5")
        ),
        h9("div", { className: "bioeyes-row" }, primaryButton)
      )
    )
  );
}
function Workbench({ current, returnToConversation }) {
  useResearchStyle();
  const mountedRef = useMountedRef();
  const currentRef = (0, import_react9.useRef)(current);
  currentRef.current = current;
  const subscribeCurrentRef = (0, import_react9.useRef)(null);
  const getCurrentKeyRef = (0, import_react9.useRef)(null);
  if (!subscribeCurrentRef.current) {
    subscribeCurrentRef.current = (listener) => {
      const source = currentRef.current;
      return source?.subscribe ? source.subscribe(listener) : () => {
      };
    };
    getCurrentKeyRef.current = () => currentRef.current?.getSnapshot?.()?.key || "";
  }
  const sessionId = (0, import_react9.useSyncExternalStore)(
    subscribeCurrentRef.current,
    getCurrentKeyRef.current
  );
  const activeTab = useResearchStoreSelector((state) => normalizeWorkbenchTab(state.activeWorkbenchTab));
  const shared = useResearchStoreSelector((state) => ({
    selectedBatchId: state.selectedBatchId,
    selectedBatchSessionId: state.selectedBatchSessionId,
    selectedSshSessionId: state.selectedSshSessionId,
    selectedPreviewFile: state.selectedPreviewFile,
    filesModeRequest: state.filesModeRequest,
    statusDrawerOpen: state.statusDrawerOpen,
    sshModalOpen: state.sshModalOpen,
    libraryCategory: state.libraryCategory,
    sseStatus: state.sseStatus,
    overviewRev: selectTopicRevision(state, ["bridge", "ssh", "batches", "workflows", "resources", "retrieval", "review", "task", "session"]),
    clusterRev: activeTab === "files" ? selectTopicRevision(state, ["bridge", "ssh"]) : 0,
    batchesRev: activeTab === "experiments" ? selectTopicRevision(state, ["batches", "workflows", "review"]) : 0,
    filesRev: activeTab === "files" ? selectTopicRevision(state, ["batches", "files"]) : 0,
    transfersRev: activeTab === "files" ? selectTopicRevision(state, ["transfers"]) : 0,
    resourcesRev: activeTab === "library" ? selectTopicRevision(state, ["resources"]) : 0
  }), shallowResearchStateEqual);
  const [manualRefresh, setManualRefresh] = (0, import_react9.useState)(0);
  const [overview, setOverview] = (0, import_react9.useState)(null);
  const [overviewError, setOverviewError] = (0, import_react9.useState)("");
  const [retryingBackend, setRetryingBackend] = (0, import_react9.useState)(false);
  const [checklistOpen, setChecklistOpen] = (0, import_react9.useState)(false);
  const [updateState, setUpdateState] = (0, import_react9.useState)({ status: "idle", info: null, error: "", lastAction: "" });
  const [updateDialogOpen, setUpdateDialogOpen] = (0, import_react9.useState)(false);
  const updateBusyRef = (0, import_react9.useRef)(false);
  const updateControllerRef = (0, import_react9.useRef)(null);
  const updateAutoCheckedRef = (0, import_react9.useRef)(false);
  const [confirmState, setConfirmState] = (0, import_react9.useState)(null);
  const [actionBusy, setActionBusy] = (0, import_react9.useState)(false);
  const [actionError, setActionError] = (0, import_react9.useState)("");
  const [toast, setToast] = (0, import_react9.useState)(null);
  const [agentRequestState, setAgentRequestState] = (0, import_react9.useState)(null);
  const agentRequestController = (0, import_react9.useRef)(null);
  const actionControllerRef = (0, import_react9.useRef)(null);
  const refresh = () => setManualRefresh((n) => n + 1);
  async function checkForUpdate() {
    if (updateBusyRef.current) return;
    updateBusyRef.current = true;
    updateControllerRef.current?.abort();
    const controller = new AbortController();
    updateControllerRef.current = controller;
    setUpdateState((prev) => ({ ...prev, status: "checking", error: "", lastAction: "check" }));
    try {
      const info = await getJson("global/update", {}, controller.signal);
      if (!mountedRef.current || controller.signal.aborted || updateControllerRef.current !== controller) return;
      setUpdateState({ status: info.restartRequired ? "restart" : "ready", info, error: "", lastAction: "" });
    } catch (error) {
      if (!mountedRef.current || controller.signal.aborted || updateControllerRef.current !== controller) return;
      setUpdateState((prev) => ({ ...prev, status: "error", error: errText(error) }));
    } finally {
      if (updateControllerRef.current === controller) {
        updateBusyRef.current = false;
        updateControllerRef.current = null;
      }
    }
  }
  async function installUpdate() {
    if (updateBusyRef.current) return;
    updateBusyRef.current = true;
    updateControllerRef.current?.abort();
    const controller = new AbortController();
    updateControllerRef.current = controller;
    setUpdateState((prev) => ({ ...prev, status: "installing", error: "", lastAction: "install" }));
    try {
      const result = await postJson("global/update", { action: "install" }, controller.signal);
      if (!mountedRef.current || controller.signal.aborted || updateControllerRef.current !== controller) return;
      setUpdateState((prev) => ({
        status: "installed",
        error: "",
        lastAction: "",
        info: {
          ...prev.info || {},
          ...result,
          hasUpdate: false,
          canUpdate: false,
          restartRequired: true,
          installedVersion: result.to,
          latestVersion: result.to,
          message: result.message || `\u5DF2\u66F4\u65B0\u5230 v${result.to}\uFF0C\u91CD\u542F DSH \u540E\u751F\u6548\u3002`
        }
      }));
      showToast("ok", result.message || `\u5DF2\u66F4\u65B0\u5230 v${result.to}\uFF0C\u91CD\u542F DSH \u540E\u751F\u6548\u3002`);
    } catch (error) {
      if (!mountedRef.current || controller.signal.aborted || updateControllerRef.current !== controller) return;
      setUpdateState((prev) => ({ ...prev, status: "error", error: errText(error) }));
    } finally {
      if (updateControllerRef.current === controller) {
        updateBusyRef.current = false;
        updateControllerRef.current = null;
      }
    }
  }
  function handleUpdateButtonClick() {
    setUpdateDialogOpen(true);
    if (!updateState.info && updateState.status !== "checking" && updateState.status !== "installing") checkForUpdate();
  }
  const { overviewRev, clusterRev, batchesRev, filesRev, transfersRev, resourcesRev } = shared;
  (0, import_react9.useEffect)(() => researchStore.retainLiveSync(), []);
  (0, import_react9.useEffect)(() => {
    if (updateAutoCheckedRef.current) return;
    updateAutoCheckedRef.current = true;
    checkForUpdate();
  }, []);
  (0, import_react9.useEffect)(() => () => {
    agentRequestController.current?.abort();
    agentRequestController.current = null;
    actionControllerRef.current?.abort();
    actionControllerRef.current = null;
    if (mountedRef.current) {
      setAgentRequestState((prev) => prev?.status === "sending" ? null : prev);
      setActionBusy(false);
    }
  }, [sessionId, activeTab]);
  (0, import_react9.useEffect)(() => {
    if (!shared.statusDrawerOpen || confirmState) return void 0;
    const target = globalThis.window || globalThis.document;
    if (!target || typeof target.addEventListener !== "function") return void 0;
    const onKeyDown = (event) => {
      if (event?.key === "Escape") {
        event.preventDefault?.();
        researchStore.setStatusDrawerOpen(false);
      }
    };
    target.addEventListener("keydown", onKeyDown);
    return () => {
      target.removeEventListener?.("keydown", onKeyDown);
    };
  }, [shared.statusDrawerOpen, confirmState]);
  (0, import_react9.useEffect)(() => {
    let active = true;
    const controller = new AbortController();
    getJson("global/overview", sessionId ? { sessionId } : {}, controller.signal).then((data) => {
      if (!active) return;
      setOverview(data);
      setOverviewError("");
    }).catch((error) => {
      if (active && !controller.signal.aborted) setOverviewError(errText(error));
    });
    return () => {
      active = false;
      controller.abort();
    };
  }, [sessionId, overviewRev, manualRefresh]);
  const activeSessionStatus = overview?.activeSession?.sessionId === sessionId ? overview.activeSession.status : null;
  const activeResearchEnabled = activeSessionStatus?.enabled === true;
  const activeProjectId = activeSessionStatus?.task?.projectId || "";
  const activeSessionCwd = activeSessionStatus?.task?.cwd || activeSessionStatus?.sessionCwd || "";
  const liveSessionRef = (0, import_react9.useRef)({ sessionId: "", activeProjectId: "", overviewSessionId: "" });
  liveSessionRef.current = {
    sessionId: sessionId || "",
    activeProjectId: activeProjectId || "",
    overviewSessionId: overview?.activeSession?.sessionId || ""
  };
  (0, import_react9.useEffect)(() => {
    setConfirmState((prev) => {
      if (!prev) return prev;
      if (prev.boundSessionId && prev.boundSessionId !== sessionId) return null;
      if (prev.boundProjectId && activeProjectId && prev.boundProjectId !== activeProjectId) return null;
      if (prev.boundProjectId && (!sessionId || overview?.activeSession?.sessionId === sessionId && prev.boundProjectId !== activeProjectId)) return null;
      return prev;
    });
  }, [sessionId, activeProjectId, overview?.activeSession?.sessionId]);
  const bridge = overview?.bridge || null;
  const bridgeInfo = backendStatusInfo(bridge);
  const allBatches = batchRows(overview);
  const allSshSessions = Array.isArray(overview?.ssh?.sessions) ? overview.ssh.sessions : [];
  const connectedSessions = allSshSessions.filter((item) => item && (!item.state || item.state === "connected"));
  const sshConnectedCount = Array.isArray(overview?.ssh?.sessions) ? countConnectedSsh(overview.ssh.sessions) : Number.isInteger(overview?.ssh?.connectedCount) ? overview.ssh.connectedCount : 0;
  const sshProfileCount = overview?.ssh?.profileCount ?? (Array.isArray(overview?.ssh?.profiles) ? overview.ssh.profiles.length : 0);
  const effectiveSshSessionId = shared.selectedSshSessionId && allSshSessions.some((s) => s.sessionId === shared.selectedSshSessionId) ? shared.selectedSshSessionId : allSshSessions[0]?.sessionId || "";
  const primaryCluster = connectedSessions.find((s) => s.sessionId === effectiveSshSessionId) || connectedSessions[0] || null;
  const effectiveBatchId = shared.selectedBatchId && (!overview || allBatches.some((b) => (b.batchId || b.id) === shared.selectedBatchId)) ? shared.selectedBatchId : activeSessionStatus?.task?.selectedBatchId && allBatches.some((b) => (b.batchId || b.id) === activeSessionStatus.task.selectedBatchId) ? activeSessionStatus.task.selectedBatchId : allBatches[0]?.batchId || allBatches[0]?.id || "";
  const approvals = useResearchApprovals(sessionId, activeTab === "files" ? effectiveBatchId : shared.selectedBatchId, activeTab);
  const sources = Array.isArray(overview?.sources) ? overview.sources : [];
  const retrievalStatus = overview?.retrieval || activeSessionStatus?.retrieval || null;
  const embeddingStatus = overview?.embedding || activeSessionStatus?.embedding || null;
  const resSummary = overview?.resources || {};
  function showToast(tone, message, { showReturn = false } = {}) {
    setToast({ tone, message, showReturn });
  }
  function handleBridgeUpdated(nextBridge) {
    if (!nextBridge) return;
    setOverview((prev) => prev ? { ...prev, bridge: nextBridge } : prev);
  }
  async function handleRetryBackend() {
    setRetryingBackend(true);
    setToast(null);
    const controller = new AbortController();
    try {
      const result = await postBackendStart(controller.signal);
      if (!mountedRef.current || controller.signal.aborted) return;
      if (result?.bridge) handleBridgeUpdated(result.bridge);
      showToast("ok", "\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u5DF2\u6062\u590D\u5C31\u7EEA\u3002");
    } catch (error) {
      if (!mountedRef.current || controller.signal.aborted) return;
      showToast("error", `\u542F\u52A8\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u5931\u8D25\uFF1A${errText(error)}`);
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setRetryingBackend(false);
    }
  }
  async function runConfirmedAction() {
    if (!confirmState) return;
    const live = liveSessionRef.current;
    if (confirmState.boundSessionId && confirmState.boundSessionId !== live.sessionId || confirmState.boundProjectId && (!live.sessionId || live.overviewSessionId !== live.sessionId || confirmState.boundProjectId !== live.activeProjectId)) {
      setConfirmState(null);
      showToast("error", "\u5F53\u524D\u4F1A\u8BDD\u6216\u9879\u76EE\u5DF2\u5207\u6362\uFF0C\u5DF2\u53D6\u6D88\u65E7\u76EE\u6807\u7684\u5F85\u786E\u8BA4\u64CD\u4F5C\uFF0C\u8BF7\u5728\u5F53\u524D\u4F1A\u8BDD\u91CD\u65B0\u786E\u8BA4\u3002");
      return;
    }
    const onSuccess = confirmState.onSuccess;
    actionControllerRef.current?.abort();
    const controller = new AbortController();
    actionControllerRef.current = controller;
    setActionBusy(true);
    setActionError("");
    setToast(null);
    try {
      if (confirmState.kind === "ssh-delete") {
        const res = await postRawJson("global/ssh", { action: "delete-profile", profileId: confirmState.profileId }, controller.signal);
        if (!res.ok) throw new Error(res.data?.error || "\u5220\u9664\u914D\u7F6E\u5931\u8D25");
        showToast("ok", "\u5DF2\u5220\u9664\u96C6\u7FA4\u914D\u7F6E\u3002");
        researchStore.bumpRevision({ topic: "ssh" });
      } else if (confirmState.kind === "local-trash") {
        await postJson("global/local-files", { action: "trash", targetPath: confirmState.targetPath, confirm: true }, controller.signal);
        showToast("ok", confirmState.successMessage || "\u5DF2\u79FB\u5165\u672C\u5730\u56DE\u6536\u7AD9\u3002");
        researchStore.bumpRevision({ topic: "files" });
      } else if (confirmState.kind === "remote-remove") {
        await postJson("global/remote-files", {
          action: "remove",
          sshSessionId: confirmState.sshSessionId,
          path: confirmState.path,
          recursive: Boolean(confirmState.recursive),
          confirm: true
        }, controller.signal);
        showToast("ok", confirmState.successMessage || "\u5DF2\u5220\u9664\u8FDC\u7AEF\u6761\u76EE\u3002");
        researchStore.bumpRevision({ topic: "files" });
      } else if (confirmState.kind === "local-action") {
        await postLocalAction({ ...confirmState.payload, confirm: true }, controller.signal);
        showToast("ok", confirmState.successMessage || "\u64CD\u4F5C\u5DF2\u5B8C\u6210\u3002");
      }
      if (controller.signal.aborted || !mountedRef.current) return;
      onSuccess?.();
      setConfirmState(null);
      setActionError("");
    } catch (error) {
      if (controller.signal.aborted || !mountedRef.current) return;
      showToast("error", `\u64CD\u4F5C\u5931\u8D25\uFF1A${errText(error)}`);
      setActionError(errText(error));
    } finally {
      if (mountedRef.current && !controller.signal.aborted) setActionBusy(false);
    }
  }
  async function handleSendToChat(payload) {
    if (!sessionId) {
      showToast("error", "\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A DSH \u4F1A\u8BDD\u540E\u518D\u53D1\u9001\u5206\u6790\u4E0A\u4E0B\u6587\u3002");
      return;
    }
    agentRequestController.current?.abort();
    const controller = new AbortController();
    agentRequestController.current = controller;
    setAgentRequestState({ status: "sending", message: "" });
    setToast(null);
    try {
      await postResearchContext(sessionId, payload, controller.signal);
      if (mountedRef.current && !controller.signal.aborted && agentRequestController.current === controller) {
        setAgentRequestState(null);
        showToast("ok", `\u5DF2\u5C06\u300C${payload.title || "\u9009\u4E2D\u4E0A\u4E0B\u6587"}\u300D\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\uFF0C\u4E3B Agent \u5C06\u5728\u4E0B\u4E00\u8F6E\u5206\u6790\u5904\u7406\u3002`, { showReturn: true });
      }
    } catch (error) {
      if (mountedRef.current && !controller.signal.aborted && agentRequestController.current === controller) {
        setAgentRequestState(null);
        showToast("error", `\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u5931\u8D25\uFF1A${errText(error)}`);
      }
    }
  }
  async function fetchJobLog({ jobId, mode = "tail", sshSessionId: targetSshId = "", batchId, signal } = {}) {
    const sid = targetSshId || effectiveSshSessionId;
    if (!sid) throw new Error("\u8BF7\u5148\u8FDE\u63A5\u96C6\u7FA4\u540E\u518D\u67E5\u770B\u8C03\u5EA6\u65E5\u5FD7\u3002");
    if (bridgeInfo.phase !== "ready") {
      const started = await ensureBackendSilently(bridge);
      if (!mountedRef.current) throw new Error("\u8BF7\u6C42\u5DF2\u53D6\u6D88\u3002");
      if (started?.bridge) handleBridgeUpdated(started.bridge);
    }
    return getJson("global/ssh/job-log", { sshSessionId: sid, jobId, mode, batchId }, signal);
  }
  function handleOpenBatchOutputFile(batch, relPath = "") {
    const batchId = batch?.batchId || batch?.id || effectiveBatchId;
    const batchSessionId = batch?.sessionId || "";
    if (!relPath) {
      researchStore.openBatchOutputs({ batchId, sessionId: batchSessionId });
      return;
    }
    researchStore.openWorkbenchTab("files", {
      batchId,
      sessionId: batchSessionId,
      filesMode: "batch",
      preview: { source: "batch", path: relPath, batchId }
    });
  }
  const hasError = bridgeInfo.phase === "failed" || Boolean(overviewError);
  const isDegraded = !hasError && (bridgeInfo.phase === "starting" || Boolean(retrievalStatus?.paused));
  const capsuleClass = hasError ? "bioeyes-status-capsule bioeyes-status-capsule-error" : isDegraded ? "bioeyes-status-capsule bioeyes-status-capsule-warn" : "bioeyes-status-capsule";
  const dotClass = hasError ? "bioeyes-dot bioeyes-dot-error" : isDegraded ? "bioeyes-dot bioeyes-dot-warn" : "bioeyes-dot bioeyes-dot-ok bioeyes-dot-pulse";
  const capsuleLabel = hasError ? "\u670D\u52A1\u5F02\u5E38" : sshConnectedCount > 0 ? `${text(primaryCluster?.host, "\u96C6\u7FA4")}${sshConnectedCount > 1 ? ` +${sshConnectedCount - 1}` : ""} \xB7 \u5DF2\u8FDE\u63A5` : retrievalStatus?.paused ? "\u7D22\u5F15\u5DF2\u6682\u505C" : bridgeInfo.phase === "ready" ? "\u7CFB\u7EDF\u5C31\u7EEA" : "\u672C\u5730\u5C31\u7EEA";
  const updateInfo = updateState.info;
  const updateStatus = updateState.status;
  const updateBusy = updateStatus === "checking" || updateStatus === "installing";
  const updateRestart = updateStatus === "installed" || Boolean(updateInfo?.restartRequired);
  let updateLabel = "\u68C0\u67E5\u66F4\u65B0";
  let updateClass = "bioeyes-status-capsule bioeyes-update-button";
  if (updateStatus === "checking") updateLabel = "\u6B63\u5728\u68C0\u67E5\u2026";
  else if (updateStatus === "installing") updateLabel = "\u6B63\u5728\u66F4\u65B0\u2026";
  else if (updateRestart) {
    updateLabel = "\u91CD\u542F\u540E\u751F\u6548";
    updateClass += " bioeyes-status-capsule-warn";
  } else if (updateStatus === "error") {
    updateLabel = updateInfo?.hasUpdate && updateInfo?.canUpdate ? "\u91CD\u8BD5\u66F4\u65B0" : "\u68C0\u67E5\u66F4\u65B0\u5931\u8D25";
    updateClass += " bioeyes-status-capsule-error";
  } else if (updateInfo?.hasUpdate && updateInfo?.canUpdate) {
    updateLabel = `\u66F4\u65B0\u5230 v${updateInfo.latestVersion}`;
    updateClass += " bioeyes-status-capsule-update";
  } else if (updateInfo?.hasUpdate) {
    updateLabel = `\u53D1\u73B0 v${updateInfo.latestVersion}`;
    updateClass += " bioeyes-status-capsule-warn";
  }
  const updateTitle = updateStatus === "error" ? updateState.error || "\u68C0\u67E5\u66F4\u65B0\u5931\u8D25" : updateInfo?.message || "\u70B9\u51FB\u68C0\u67E5\u63D2\u4EF6\u66F4\u65B0";
  function renderStatusDrawer() {
    if (!shared.statusDrawerOpen) return null;
    const jobs = Array.isArray(retrievalStatus?.jobs) ? retrievalStatus.jobs : [];
    const boundTask = activeResearchEnabled ? activeSessionStatus?.task : null;
    const needsResume = Boolean(boundTask?.needsResume);
    const projectNotice = researchProjectDirectoryNotice(activeSessionStatus);
    const localReady = Boolean(boundTask?.taskId && activeSessionCwd && !needsResume && !projectNotice);
    const localStatus = localReady ? "\u672C\u5730\u4EFB\u52A1\u5DF2\u5C31\u7EEA" : projectNotice ? "\u8BF7\u68C0\u67E5\u9879\u76EE\u76EE\u5F55" : needsResume ? "\u4EFB\u52A1\u5F85\u6062\u590D" : activeResearchEnabled ? "\u7B49\u5F85\u7ED1\u5B9A\u4EFB\u52A1" : sessionId ? "\u79D1\u7814\u5DE5\u5177\u672A\u5C31\u7EEA" : "\u8BF7\u6253\u5F00\u5B98\u65B9\u4F1A\u8BDD";
    return h9(
      import_react9.default.Fragment,
      {},
      h9("div", {
        className: "bioeyes-status-drawer-backdrop",
        role: "presentation",
        onClick: () => researchStore.setStatusDrawerOpen(false)
      }),
      h9(
        "aside",
        {
          className: "bioeyes-status-drawer",
          role: "dialog",
          "aria-label": "\u73AF\u5883\u4E0E\u540E\u53F0\u72B6\u6001"
        },
        h9(
          "div",
          { className: "bioeyes-status-drawer-header" },
          h9(
            "div",
            { className: "bioeyes-row" },
            h9("span", {}, "\u73AF\u5883\u4E0E\u540E\u53F0\u72B6\u6001"),
            h9(
              Badge,
              { tone: shared.sseStatus === "connected" ? "ok" : "neutral" },
              shared.sseStatus === "connected" ? "\u5B9E\u65F6\u540C\u6B65" : "\u5B9A\u65F6\u540C\u6B65"
            )
          ),
          h9(
            "div",
            { className: "bioeyes-row", style: { gap: "4px" } },
            h9("button", { type: "button", className: "bioeyes-btn-compact", onClick: refresh }, "\u5237\u65B0"),
            h9("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              "aria-label": "\u5173\u95ED\u72B6\u6001\u62BD\u5C49",
              onClick: () => researchStore.setStatusDrawerOpen(false)
            }, "\u2715")
          )
        ),
        // (a) Cluster Connection Service Status
        h9(
          "div",
          { className: "bioeyes-stack", style: { gap: "6px" } },
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("span", {}, "\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1"),
            h9(
              Badge,
              { tone: bridgeInfo.tone },
              bridgeInfo.phase === "ready" ? `\u5DF2\u5C31\u7EEA (v${text(bridge?.upstreamVersion || "1.9.7")})` : bridgeInfo.phase === "stopped" ? "\u6309\u9700\u81EA\u52A8\u542F\u52A8" : bridgeInfo.label
            )
          ),
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("span", {}, "\u5DF2\u8FDE\u63A5\u96C6\u7FA4"),
            h9(
              "div",
              { className: "bioeyes-row", style: { gap: "6px" } },
              h9("span", { className: "bioeyes-muted" }, `${sshConnectedCount} \u5DF2\u8FDE\u63A5 \xB7 ${sshProfileCount} \u5DF2\u4FDD\u5B58`),
              h9("button", {
                type: "button",
                className: "bioeyes-link-btn",
                onClick: () => researchStore.openWorkbenchTab("files", { statusDrawerOpen: false, sshModalOpen: true })
              }, "\u7BA1\u7406\u96C6\u7FA4")
            )
          ),
          (bridgeInfo.phase === "failed" || bridge?.error) && h9(
            "div",
            { className: "bioeyes-card-subtle bioeyes-stack" },
            h9("p", { role: "alert", style: { margin: 0 } }, text(bridge?.error || "\u96C6\u7FA4\u8FDE\u63A5\u670D\u52A1\u542F\u52A8\u5F02\u5E38")),
            h9(
              "div",
              { className: "bioeyes-row" },
              h9("button", {
                type: "button",
                className: "bioeyes-research-primary bioeyes-btn-compact",
                disabled: retryingBackend,
                onClick: () => handleRetryBackend()
              }, retryingBackend ? "\u6B63\u5728\u91CD\u8BD5\u2026" : "\u91CD\u8BD5\u542F\u52A8")
            )
          )
        ),
        // (b) Local Retrieval, PDF Parsing & Indexing Queue
        h9(
          "div",
          { className: "bioeyes-status-section" },
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("span", {}, "\u672C\u5730\u68C0\u7D22\u4E0E PDF \u89E3\u6790"),
            h9(
              Badge,
              { tone: retrievalStatus?.pdfExtractorAvailable ? "ok" : "neutral" },
              retrievalStatus?.pdfExtractorAvailable ? "PyMuPDF \u5C31\u7EEA" : "\u4EC5\u6587\u672C/\u4EE3\u7801"
            )
          ),
          !retrievalStatus?.pdfExtractorAvailable && retrievalStatus?.pdfCapability?.message && h9("p", { className: "bioeyes-muted", style: { margin: 0 } }, text(retrievalStatus.pdfCapability.message)),
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("span", {}, "\u5411\u91CF\u8BED\u4E49\u901A\u9053"),
            h9(
              "span",
              { className: "bioeyes-muted" },
              embeddingStatus?.available ? `\u5DF2\u5C31\u7EEA (${rawText(modelName(embeddingStatus.model))})` : text(embeddingStatus?.setupMessage, "\u672A\u542F\u7528\uFF08\u8BCD\u6CD5\u68C0\u7D22\u53EF\u7528\uFF09")
            )
          ),
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("span", {}, "\u7D22\u5F15\u4EFB\u52A1\u961F\u5217"),
            h9(
              "span",
              { className: "bioeyes-muted" },
              retrievalStatus ? `${retrievalStatus.paused ? "\u5DF2\u6682\u505C" : "\u7A7A\u95F2/\u8FD0\u884C"} \xB7 \u6D3B\u8DC3 ${retrievalStatus.active ?? 0} \xB7 \u6392\u961F ${retrievalStatus.queued ?? 0}` : "\u672A\u52A0\u8F7D"
            )
          ),
          retrievalStatus && h9(
            "div",
            { className: "bioeyes-row" },
            !retrievalStatus.paused ? h9("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              disabled: actionBusy,
              onClick: () => setConfirmState({
                kind: "local-action",
                title: "\u786E\u8BA4\u6682\u505C\u7D22\u5F15\u961F\u5217",
                description: "\u6682\u505C\u540E\u53F0\u8BED\u6599\u7D22\u5F15\u4EFB\u52A1\uFF0C\u5F53\u524D\u5DF2\u7D22\u5F15\u5185\u5BB9\u4ECD\u53EF\u6B63\u5E38\u68C0\u7D22\u3002",
                confirmLabel: "\u786E\u8BA4\u6682\u505C",
                payload: { action: "pauseRetrieval", ...activeResearchEnabled ? { sessionId } : {} },
                successMessage: "\u7D22\u5F15\u961F\u5217\u5DF2\u6682\u505C\u3002"
              })
            }, "\u6682\u505C\u7D22\u5F15") : h9("button", {
              type: "button",
              className: "bioeyes-research-primary bioeyes-btn-compact",
              disabled: actionBusy,
              onClick: () => setConfirmState({
                kind: "local-action",
                title: "\u786E\u8BA4\u6062\u590D\u7D22\u5F15\u961F\u5217",
                description: "\u6062\u590D\u88AB\u6682\u505C\u6216\u4E2D\u65AD\u7684\u540E\u53F0\u8BED\u6599\u7D22\u5F15\u4EFB\u52A1\u3002",
                confirmLabel: "\u786E\u8BA4\u6062\u590D",
                payload: { action: "resumeRetrieval", ...activeResearchEnabled ? { sessionId } : {} },
                successMessage: "\u7D22\u5F15\u961F\u5217\u5DF2\u6062\u590D\u3002"
              })
            }, "\u6062\u590D\u7D22\u5F15"),
            h9("button", {
              type: "button",
              className: "bioeyes-btn-danger bioeyes-btn-compact",
              disabled: actionBusy,
              onClick: () => setConfirmState({
                kind: "local-action",
                title: "\u786E\u8BA4\u53D6\u6D88\u7D22\u5F15\u961F\u5217",
                description: "\u53D6\u6D88\u5F53\u524D\u6B63\u5728\u8FD0\u884C\u548C\u6392\u961F\u4E2D\u7684\u8BED\u6599\u5BFC\u5165\u4EFB\u52A1\uFF08\u4E0D\u5220\u9664\u5DF2\u5EFA\u7ACB\u7684\u7D22\u5F15\uFF09\u3002",
                confirmLabel: "\u786E\u8BA4\u53D6\u6D88\u961F\u5217",
                danger: true,
                payload: { action: "cancelRetrieval", ...activeResearchEnabled ? { sessionId } : {} },
                successMessage: "\u7D22\u5F15\u961F\u5217\u5DF2\u53D6\u6D88\u3002"
              })
            }, "\u53D6\u6D88\u961F\u5217")
          ),
          jobs.length > 0 && h9(
            "div",
            { className: "bioeyes-stack", style: { gap: "4px" } },
            h9("span", { className: "bioeyes-muted" }, `\u8FD1\u671F\u7D22\u5F15\u4EFB\u52A1\uFF08${jobs.length}\uFF09`),
            ...jobs.slice(0, 4).map((job, idx) => {
              const skippedItems = Array.isArray(job.skipped) ? job.skipped : [];
              const skippedCount = Array.isArray(job.skipped) ? skippedItems.length : Number.isFinite(job.skipped) ? job.skipped : 0;
              const skipReasons = [...new Set(
                skippedItems.map((item) => typeof item === "string" ? item : item?.reason || item?.code || "").filter(Boolean).map((r) => humanizeReason(r))
              )].slice(0, 2);
              return h9(
                "div",
                { key: job.id || idx, className: "bioeyes-file-row" },
                h9(
                  "div",
                  { className: "bioeyes-stack", style: { gap: "2px" } },
                  h9("span", {}, `${job.nextIndex ?? 0}/${job.total ?? 0} \u6587\u4EF6${skippedCount > 0 ? ` \xB7 \u8DF3\u8FC7 ${skippedCount}` : ""}`),
                  skipReasons.length > 0 && h9("span", { className: "bioeyes-muted" }, skipReasons.join("\uFF1B"))
                ),
                h9(Badge, { tone: statusTone(job.status) }, normalizedStatus(job.status))
              );
            })
          )
        ),
        // (c) The local task is ready independently of optional capabilities.
        h9(
          "div",
          { className: "bioeyes-status-section", "aria-label": "\u9996\u65E5\u5C31\u7EEA\u6E05\u5355" },
          h9(
            "div",
            { className: "bioeyes-status-row" },
            h9("strong", {}, "\u9996\u65E5\u5C31\u7EEA\u6E05\u5355"),
            h9(Badge, { tone: localReady ? "ok" : needsResume ? "warn" : "neutral" }, localStatus),
            h9("button", {
              type: "button",
              className: "bioeyes-btn-compact",
              "aria-expanded": checklistOpen,
              onClick: () => setChecklistOpen((open) => !open)
            }, checklistOpen ? "\u6536\u8D77" : "\u5C55\u5F00")
          ),
          checklistOpen && h9(
            "div",
            { className: "bioeyes-checklist" },
            projectNotice && h9("p", { role: "status", className: "bioeyes-notice" }, projectNotice),
            h9(
              "div",
              { className: `bioeyes-check-item ${localReady ? "bioeyes-check-item-done" : ""}` },
              h9("span", {}, "\u5728\u9879\u76EE\u76EE\u5F55\u542F\u52A8\u79D1\u7814\u4EFB\u52A1"),
              h9("button", {
                type: "button",
                className: "bioeyes-link-btn",
                onClick: () => {
                  researchStore.openWorkbenchTab("experiments", { batchId: "", sessionId: "", statusDrawerOpen: false });
                }
              }, needsResume ? "\u67E5\u770B\u5F85\u6062\u590D\u4EFB\u52A1" : "\u67E5\u770B\u5F53\u524D\u4EFB\u52A1")
            ),
            h9("strong", {}, "\u6309\u9700\u914D\u7F6E"),
            h9(
              "div",
              { className: "bioeyes-check-item" },
              h9("span", {}, sshConnectedCount > 0 ? `HPC \u96C6\u7FA4\uFF08\u5DF2\u8FDE\u63A5 ${sshConnectedCount} \u4E2A\uFF09` : "HPC \u96C6\u7FA4"),
              h9("button", {
                type: "button",
                className: "bioeyes-link-btn",
                onClick: () => researchStore.openWorkbenchTab("files", { statusDrawerOpen: false, sshModalOpen: true })
              }, sshConnectedCount > 0 ? "\u67E5\u770B\u96C6\u7FA4" : "\u914D\u7F6E\u96C6\u7FA4")
            ),
            h9(
              "div",
              { className: "bioeyes-check-item" },
              h9("span", {}, `\u672C\u5730\u6587\u732E\u4E0E\u4EE3\u7801\u5E93\uFF08${sources.length}\uFF09`),
              h9("button", {
                type: "button",
                className: "bioeyes-link-btn",
                onClick: () => researchStore.openWorkbenchTab("library", { statusDrawerOpen: false, libraryCategory: "corpus" })
              }, "\u6DFB\u52A0\u76EE\u5F55")
            ),
            h9(
              "div",
              { className: "bioeyes-check-item" },
              h9("span", {}, `\u79D1\u7814\u6280\u80FD\uFF08\u5DF2\u91C7\u7528 ${resSummary.activeSkillCount ?? 0} \u9879\uFF09`),
              h9("button", {
                type: "button",
                className: "bioeyes-link-btn",
                onClick: () => researchStore.openWorkbenchTab("library", { statusDrawerOpen: false, libraryCategory: "starter" })
              }, "\u8D77\u6B65\u63A8\u8350")
            ),
            h9(
              "div",
              { className: "bioeyes-check-item" },
              h9("span", {}, "\u672C\u5730\u5411\u91CF\u68C0\u7D22"),
              h9("span", { className: "bioeyes-muted" }, embeddingStatus?.available ? "\u5DF2\u5C31\u7EEA" : "\u672A\u542F\u7528")
            )
          )
        )
      )
    );
  }
  return h9(
    "div",
    { className: "bioeyes-research bioeyes-workbench", "data-dsh-hpclaw-view": "" },
    h9(
      "header",
      { className: "bioeyes-workbench-header" },
      h9(
        "div",
        { className: "bioeyes-workbench-title" },
        h9(Icon),
        h9("h1", {}, "\u79D1\u7814\u5DE5\u4F5C\u53F0"),
        h9(
          "nav",
          { className: "bioeyes-seg-nav", "aria-label": "\u79D1\u7814\u5DE5\u4F5C\u53F0\u4E13\u9875" },
          ...WORKBENCH_PAGES.map(([id, label, kind]) => h9("button", {
            key: id,
            type: "button",
            "aria-current": activeTab === id ? "page" : void 0,
            onClick: () => {
              if (id === "experiments" && sessionId) {
                researchStore.openWorkbenchTab(id, { batchId: "", sessionId: "" });
              } else {
                researchStore.setActiveWorkbenchTab(id);
              }
            }
          }, h9(ResearchIcon, { kind, size: 14 }), h9("span", {}, label)))
        )
      ),
      h9(
        "div",
        { className: "bioeyes-workbench-actions" },
        h9(
          "button",
          {
            type: "button",
            className: updateClass,
            title: updateTitle,
            "aria-label": updateTitle,
            "aria-haspopup": "dialog",
            "aria-expanded": updateDialogOpen,
            disabled: updateStatus === "installing",
            onClick: handleUpdateButtonClick
          },
          updateBusy ? h9("span", { className: "bioeyes-spinner", "aria-hidden": true }) : h9(ResearchIcon, { kind: "update", size: 14 }),
          h9("span", {}, updateLabel)
        ),
        h9(
          "button",
          {
            type: "button",
            className: capsuleClass,
            "aria-expanded": Boolean(shared.statusDrawerOpen),
            "aria-haspopup": "dialog",
            "aria-label": `\u73AF\u5883\u4E0E\u540E\u53F0\u72B6\u6001\uFF1A${capsuleLabel}`,
            onClick: () => researchStore.toggleStatusDrawer()
          },
          h9("span", { className: dotClass, "aria-hidden": true }),
          h9("span", {}, capsuleLabel)
        ),
        h9("button", {
          type: "button",
          className: "bioeyes-btn-compact",
          onClick: returnToConversation
        }, "\u2190 \u8FD4\u56DE\u4F1A\u8BDD")
      )
    ),
    // Shared Toast & Agent Request Feedback Bar
    (toast || agentRequestState || overviewError || approvals.visible.length > 0) && h9(
      "div",
      { className: "bioeyes-workbench-toast-wrap bioeyes-stack" },
      overviewError && h9("p", { role: "alert", style: { margin: 0 } }, overviewError),
      toast && h9(ToastBanner, {
        toast,
        onDismiss: () => setToast(null),
        actionLabel: toast.showReturn ? "\u8FD4\u56DE\u4F1A\u8BDD\u67E5\u770B" : void 0,
        onAction: toast.showReturn ? returnToConversation : void 0
      }),
      agentRequestState?.status === "sending" && h9(
        "p",
        { role: "status", className: "bioeyes-notice", style: { margin: 0 } },
        "\u6B63\u5728\u5C06\u53C2\u8003\u8D44\u6599\u53D1\u9001\u5230\u5F53\u524D\u4F1A\u8BDD\u2026"
      ),
      h9(ResearchApprovalFeedback, { approvals: approvals.visible, onOpenConversation: returnToConversation, onAcknowledge: approvals.acknowledge })
    ),
    h9(
      "main",
      { className: "bioeyes-workbench-body" },
      activeTab === "experiments" ? h9(ExperimentsPage, {
        sessionId,
        overview,
        overviewPending: !overview && !overviewError,
        activeSessionStatus,
        activeResearchEnabled,
        activeSessionCwd,
        selectedBatchId: shared.selectedBatchId,
        selectedBatchSessionId: shared.selectedBatchSessionId,
        effectiveSshSessionId,
        batchesRev,
        manualRefresh,
        actionBusy,
        requestBusy: agentRequestState?.status === "sending",
        isApprovalPending: approvals.isPending,
        onRequestConfirm: setConfirmState,
        onSubmitAgentRequest: approvals.submit,
        onSendToChat: handleSendToChat,
        onFetchJobLog: fetchJobLog,
        onOpenBatchOutputFile: handleOpenBatchOutputFile,
        onReturnToConversation: returnToConversation
      }) : activeTab === "files" ? h9(FilesPage, {
        sessionId,
        overview,
        bridge,
        activeResearchEnabled,
        shared,
        effectiveBatchId,
        effectiveSshSessionId,
        clusterRev,
        filesRev,
        transfersRev,
        manualRefresh,
        requestBusy: agentRequestState?.status === "sending",
        onBridgeUpdated: handleBridgeUpdated,
        onRefresh: refresh,
        onShowToast: showToast,
        onRequestConfirm: setConfirmState,
        onSubmitAgentRequest: approvals.submit,
        onSendToChat: handleSendToChat,
        onFetchJobLog: fetchJobLog
      }) : activeTab === "api" ? h9(ApiPage, { onShowToast: showToast }) : activeTab === "viz" ? h9(VizPage, { onShowToast: showToast }) : h9(LibraryPage, {
        sessionId,
        overview,
        bridge,
        activeResearchEnabled,
        activeProjectId,
        activeSessionCwd,
        shared,
        resourcesRev,
        manualRefresh,
        actionBusy,
        requestBusy: agentRequestState?.status === "sending",
        onBridgeUpdated: handleBridgeUpdated,
        onRefresh: refresh,
        onShowToast: showToast,
        onRequestConfirm: setConfirmState,
        onSendToChat: handleSendToChat
      })
    ),
    renderStatusDrawer(),
    h9(ConfirmModal, {
      open: Boolean(confirmState),
      title: confirmState?.title,
      description: confirmState?.description,
      details: confirmState?.details,
      error: actionError,
      confirmLabel: confirmState?.confirmLabel,
      danger: confirmState?.danger,
      busy: actionBusy,
      onConfirm: runConfirmedAction,
      onCancel: () => {
        setConfirmState(null);
        setActionError("");
      }
    }),
    h9(UpdateDialog, {
      open: updateDialogOpen,
      state: updateState,
      onClose: () => {
        if (updateState.status !== "installing") setUpdateDialogOpen(false);
      },
      onCheck: checkForUpdate,
      onInstall: installUpdate
    })
  );
}
function apply(ctx) {
  applyResearchClient(ctx);
  ctx.effect(() => ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: "hpclaw",
    order: 24,
    label: () => "\u79D1\u7814\u5DE5\u4F5C\u53F0"
  }, Icon)), "hpclaw: workbench entry");
  ctx.effect(() => ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: "hpclaw",
    inject: () => ({
      current: ctx.uiSession.adapter.current,
      returnToConversation: () => ctx.layout.selectPanel(null)
    })
  }, Workbench)), "hpclaw: workbench page");
}

return module.exports;}});
