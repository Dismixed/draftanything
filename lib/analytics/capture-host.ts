const PRODUCTION_HOSTS = new Set(["stimgames.com", "www.stimgames.com"]);

/**
 * Whether a browser on this host reports to PostHog. Only the live site does: local, LAN,
 * tunnel and preview builds share the production token, and their test plays would count
 * as players in the production project.
 */
export function isCaptureHost(hostname: string): boolean {
  return PRODUCTION_HOSTS.has(hostname.toLowerCase());
}
