import { createTeamProfile } from './server-adapter.mjs';

// Retain the upstream interface. DSH resolves the model when each request runs.
export function saveServerAiProfile(_profile) {}
export function loadServerAiProfile() { return createTeamProfile(); }
