// Local commands receive the isolated user/workspace environment, never the
// HPClaw gateway, vault key or shared-service authentication capabilities.
export function commandEnvironment(env = process.env) {
  return Object.fromEntries(Object.entries(env).filter(([name]) => !/^HPCLAW_/i.test(name)
    && !/(KEY|TOKEN|PASSWORD|SECRET|CREDENTIAL|AUTHORIZATION)/i.test(name)
    && !/^(NODE_OPTIONS|ELECTRON_RUN_AS_NODE)$/i.test(name)));
}
