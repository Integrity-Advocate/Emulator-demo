/**
 * The IA Admin widget launch, signed in the browser: an LTI 1.0 basic launch
 * of the IA server's AdminParticipants endpoint, with OAuth 1.0 HMAC-SHA1
 * over the form fields, keyed by the app's secret.
 */

export interface NameId {
  id: string
  name: string
}

/** Who the widget is opened as. */
export interface LtiUser {
  id: string
  firstName: string
  lastName: string
  email: string
}

/** A signed launch: the URL to POST to and every hidden form field, oauth_signature included. */
export interface LtiLaunch {
  launchUrl: string
  fields: Record<string, string>
}

export interface AdminLaunchInput {
  launchUrl: string
  appId: string
  /** The app's secret, the OAuth consumer secret. Never a form field. */
  appSecret: string
  user: LtiUser
  courses: NameId[]
  activities: NameId[]
  /** Unique per launch; defaults to 16 random bytes, hex. */
  nonce?: string
  /** Unix seconds; defaults to now. */
  timestamp?: number
}

/** RFC 3986 percent-encoding over the UTF-8 bytes, as OAuth 1.0 requires: only A-Z a-z 0-9 - _ . ~ stay. */
export function pctEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`)
}

/**
 * The custom_courses / custom_activities encoding the IA LTI endpoints parse:
 * PHP's str_replace('"', "'", json_encode($list)) over {Name, Id} objects,
 * forward slashes escaped as json_encode does. A quote in a value would
 * corrupt the list, so it is refused.
 */
export function jsonSingleQuoted(list: NameId[]): string {
  const escape = (s: string) => {
    if (/['"]/.test(s)) throw new Error(`quotes are not allowed in course or activity ids and names: ${s}`)
    return s.replaceAll('\\', '\\\\').replaceAll('/', '\\/')
  }
  return `[${list.map((item) => `{'Name':'${escape(item.name)}','Id':'${escape(item.id)}'}`).join(',')}]`
}

/** The unsigned fields: an Admin role, an empty context, and the course and activity lists as custom fields. */
export function adminLaunchFields(input: Required<Omit<AdminLaunchInput, 'launchUrl' | 'appSecret'>>) {
  return {
    lti_message_type: 'basic-lti-launch-request',
    lti_version: 'LTI-1p0',
    resource_link_id: '1',
    context_id: '',
    roles: 'Admin',
    user_id: input.user.id,
    lis_person_name_given: input.user.firstName,
    lis_person_name_family: input.user.lastName,
    lis_person_name_full: `${input.user.firstName} ${input.user.lastName}`,
    lis_person_contact_email_primary: input.user.email,
    oauth_callback: 'about:blank',
    oauth_consumer_key: input.appId,
    oauth_nonce: input.nonce,
    oauth_signature_method: 'HMAC-SHA1',
    oauth_timestamp: String(input.timestamp),
    oauth_version: '1.0',
    custom_courses: jsonSingleQuoted(input.courses),
    custom_activities: jsonSingleQuoted(input.activities),
  } satisfies Record<string, string>
}

/** The OAuth 1.0 signature base string: method, URL without query, and the encoded fields sorted by name. */
export function signatureBaseString(method: string, launchUrl: string, fields: Record<string, string>): string {
  const url = new URL(launchUrl)
  const normalisedUrl = `${url.protocol}//${url.host}${url.pathname}`
  const params = Object.entries(fields)
    .map(([k, v]) => [pctEncode(k), pctEncode(v)] as const)
    .sort(([ak, av], [bk, bv]) => (ak === bk ? compare(av, bv) : compare(ak, bk)))
    .map(([k, v]) => `${k}=${v}`)
    .join('&')
  return `${method.toUpperCase()}&${pctEncode(normalisedUrl)}&${pctEncode(params)}`
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}

/** HMAC-SHA1 of the base string, base64. The key is the encoded consumer secret plus `&` (no token secret). */
export async function sign(baseString: string, consumerSecret: string): Promise<string> {
  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(`${pctEncode(consumerSecret)}&`),
    { name: 'HMAC', hash: 'SHA-1' },
    false,
    ['sign'],
  )
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(baseString)))
  return btoa(String.fromCharCode(...mac))
}

function randomNonce(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
}

export async function signAdminLaunch(input: AdminLaunchInput): Promise<LtiLaunch> {
  const fields: Record<string, string> = adminLaunchFields({
    appId: input.appId,
    user: input.user,
    courses: input.courses,
    activities: input.activities,
    nonce: input.nonce ?? randomNonce(),
    timestamp: input.timestamp ?? Math.floor(Date.now() / 1000),
  })
  fields.oauth_signature = await sign(signatureBaseString('POST', input.launchUrl, fields), input.appSecret)
  return { launchUrl: input.launchUrl, fields }
}
