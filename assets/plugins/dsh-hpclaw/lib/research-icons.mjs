import React from 'react';

const h = React.createElement;

// DSH uses small, single-color outline glyphs in its navigation. Keeping the
// paths local avoids coupling the plugin entry point to a host-only icon
// package that may be absent in an older desktop shell.
const GLYPHS = Object.freeze({
  workbench: [
    ['path', { d: 'M9 3h6' }],
    ['path', { d: 'M10 3v4.2L5.7 16a2.8 2.8 0 0 0 2.5 4h7.6a2.8 2.8 0 0 0 2.5-4L14 7.2V3' }],
    ['path', { d: 'M8.1 14h7.8' }],
  ],
  experiments: [
    ['path', { d: 'M9 3h6' }],
    ['path', { d: 'M10 3v4.2L5.7 16a2.8 2.8 0 0 0 2.5 4h7.6a2.8 2.8 0 0 0 2.5-4L14 7.2V3' }],
    ['path', { d: 'M8.1 14h7.8' }],
  ],
  files: [
    ['path', { d: 'M4 7.5A1.5 1.5 0 0 1 5.5 6H10l2 2h6.5A1.5 1.5 0 0 1 20 9.5v8A1.5 1.5 0 0 1 18.5 19h-13A1.5 1.5 0 0 1 4 17.5z' }],
    ['path', { d: 'M4 10h16' }],
  ],
  library: [
    ['path', { d: 'M5 5.5A2.5 2.5 0 0 1 7.5 3H19v16H7.5A2.5 2.5 0 0 0 5 21z' }],
    ['path', { d: 'M5 5.5v13' }],
    ['path', { d: 'M9 7h6' }],
    ['path', { d: 'M9 10h6' }],
  ],
  starter: [
    ['path', { d: 'm12 3 1.4 5.6L19 10l-5.6 1.4L12 17l-1.4-5.6L5 10l5.6-1.4z' }],
    ['path', { d: 'm19 16 .6 2.4L22 19l-2.4.6L19 22l-.6-2.4L16 19l2.4-.6z' }],
  ],
  skills: [
    ['path', { d: 'M14.5 5.5a3.2 3.2 0 0 0-4.1 4.1L4 16v4h4l6.4-6.4a3.2 3.2 0 0 0 4.1-4.1l-2.2 2.2-2.2-2.2z' }],
    ['path', { d: 'm5 19 2-2' }],
  ],
  templates: [
    ['rect', { x: '6', y: '3', width: '12', height: '16', rx: '1.5' }],
    ['path', { d: 'M9 7h6M9 10h6M9 13h4' }],
    ['path', { d: 'M4 6v14a1 1 0 0 0 1 1h11' }],
  ],
  corpus: [
    ['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H19v17H6.5A2.5 2.5 0 0 0 4 22z' }],
    ['path', { d: 'M4 5.5v14' }],
    ['path', { d: 'M8 7h7M8 10h7M8 13h5' }],
  ],
  update: [
    ['path', { d: 'M20 11a8 8 0 0 0-14.9-4M4 4v4h4' }],
    ['path', { d: 'M4 13a8 8 0 0 0 14.9 4M20 20v-4h-4' }],
  ],
});

export function ResearchIcon({ kind = 'workbench', size = 18, className = 'bioeyes-native-icon', ...props }) {
  const children = GLYPHS[kind] || GLYPHS.workbench;
  return h('svg', {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    focusable: 'false',
    'aria-hidden': true,
    className,
    ...props,
  }, ...children.map(([tag, attrs], index) => h(tag, { ...attrs, key: `${kind}-${index}` })));
}
