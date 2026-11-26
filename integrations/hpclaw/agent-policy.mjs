import policy from './team-policy.json' with { type: 'json' };
function bounded(value, fallback, minimum, maximum) {
  const number = Number(value); return Number.isFinite(number) && number > 0 ? Math.max(minimum, Math.min(maximum, Math.floor(number))) : fallback;
}
export function teamAgentConfig(value = {}) {
  return { ...value, engine: 'native', confirmationPolicy: value.confirmationPolicy === 'every_command' ? 'every_command' : policy.confirmationPolicy,
    pathPolicy: value.pathPolicy === 'full_access' ? 'full_access' : policy.pathPolicy,
    maxCommands: bounded(value.maxCommands, policy.defaultCommands, 5, policy.maxCommands),
    maxSteps: bounded(value.maxSteps, policy.defaultSteps, 10, policy.maxSteps) };
}
