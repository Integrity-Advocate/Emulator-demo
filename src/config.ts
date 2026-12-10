/**
 * What this site talks to. The committed endpoint is production and `.env`
 * can override it at build time (VITE_API_BASE_URL); the app and its secret
 * come only from `.env` (VITE_APP_ID, VITE_APP_SECRET). Nothing is a runtime
 * setting, so a visitor cannot point a build anywhere else.
 */

const env = import.meta.env as Record<string, string | undefined>

/** The Integrity Advocate backend, the only one the quizzes talk to. */
export const API_BASE_URL = (env.VITE_API_BASE_URL?.trim() || 'https://ca.integrityadvocateserver.com').replace(
  /\/+$/,
  '',
)

/**
 * The app every quiz launches against, and the app the admin page opens the
 * Admin widget for. Set as VITE_APP_ID in `.env`; there is no committed
 * default. Its domain list must include this site's origin, and
 * VITE_APP_SECRET must be this app's secret.
 */
export const APP_ID = env.VITE_APP_ID?.trim() ?? ''

/** The participant interface bootstrap script, served by that backend. */
export const PARTICIPANT_SCRIPT_URL = `${API_BASE_URL}/participants/integrity`

/** Where this browser's generated participant lives between visits. */
export const PARTICIPANT_STORAGE_KEY = 'emulator-prod:participant'

/** The IA server's LTI endpoint for the Admin widget, which the admin page posts its signed launch to. */
export const LTI_ADMIN_LAUNCH_URL = 'https://www.integrityadvocateserver.com/integration/lti/AdminParticipants'

/**
 * The secret of the app above, which signs the Admin widget launch in the browser
 * (lib/lti.ts). Set as VITE_APP_SECRET in `.env`, never committed. Vite bakes
 * it into the bundle: anyone who can open a build made with it can read it
 * out, and with it act as this app against Integrity Advocate.
 */
export const APP_SECRET = env.VITE_APP_SECRET?.trim() ?? ''
