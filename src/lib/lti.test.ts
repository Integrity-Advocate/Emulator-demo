import { createHmac } from 'node:crypto'

import { describe, expect, it } from 'vitest'

import { jsonSingleQuoted, pctEncode, sign, signAdminLaunch, signatureBaseString } from './lti'

describe('pctEncode', () => {
  it('keeps only the RFC 3986 unreserved characters', () => {
    expect(pctEncode('AZaz09-_.~')).toBe('AZaz09-_.~')
    expect(pctEncode("a b+c/d!'()*")).toBe('a%20b%2Bc%2Fd%21%27%28%29%2A')
    expect(pctEncode('é')).toBe('%C3%A9')
  })
})

describe('jsonSingleQuoted', () => {
  // A vector pinned against the server's PHP implementation.
  it('matches the PHP parity vector', () => {
    expect(
      jsonSingleQuoted([
        { name: 'Quiz - Level 3 (c+c001/test test)', id: 'q003' },
        { name: 'Quiz - Level 4', id: 'c+c001_q004' },
      ]),
    ).toBe(
      String.raw`[{'Name':'Quiz - Level 3 (c+c001\/test test)','Id':'q003'},{'Name':'Quiz - Level 4','Id':'c+c001_q004'}]`,
    )
    expect(jsonSingleQuoted([])).toBe('[]')
  })

  it('refuses quotes, which the encoding cannot carry', () => {
    expect(() => jsonSingleQuoted([{ name: "Bob's quiz", id: 'q' }])).toThrow(/quotes/)
    expect(() => jsonSingleQuoted([{ name: 'q', id: 'c"1' }])).toThrow(/quotes/)
  })
})

describe('signature', () => {
  it('builds the base string from the method, the URL without its query, and the sorted encoded fields', () => {
    expect(signatureBaseString('post', 'HTTPS://Example.com/lti/Admin?x=1', { b: '2 3', a: "[{'Id':'c/1'}]" })).toBe(
      'POST&https%3A%2F%2Fexample.com%2Flti%2FAdmin&a%3D%255B%257B%2527Id%2527%253A%2527c%252F1%2527%257D%255D%26b%3D2%25203',
    )
  })

  it('is HMAC-SHA1 keyed by the encoded secret and a trailing ampersand', async () => {
    const expected = createHmac('sha1', 'se%2Fcret&').update('POST&x&y').digest('base64')
    expect(await sign('POST&x&y', 'se/cret')).toBe(expected)
  })
})

describe('signAdminLaunch', () => {
  const input = {
    launchUrl: 'https://ia.test/integration/lti/AdminParticipants',
    appId: 'app-1',
    appSecret: 'secret-1',
    user: { id: 'admin1', firstName: 'Course', lastName: 'Admin', email: 'admin@example.edu' },
    courses: [{ id: 'demo-course', name: 'Introduction to Biology' }],
    activities: [{ id: 'demo-course_quiz-1', name: 'Quiz 1: full screen on' }],
    nonce: 'nonce-1',
    timestamp: 1759838400,
  }

  it('signs an Admin launch listing the courses and activities, without the secret among the fields', async () => {
    const { launchUrl, fields } = await signAdminLaunch(input)
    expect(launchUrl).toBe(input.launchUrl)
    expect(fields).toMatchObject({
      lti_message_type: 'basic-lti-launch-request',
      lti_version: 'LTI-1p0',
      roles: 'Admin',
      context_id: '',
      user_id: 'admin1',
      lis_person_name_full: 'Course Admin',
      oauth_consumer_key: 'app-1',
      oauth_nonce: 'nonce-1',
      oauth_timestamp: '1759838400',
      oauth_signature_method: 'HMAC-SHA1',
      custom_courses: "[{'Name':'Introduction to Biology','Id':'demo-course'}]",
      custom_activities: "[{'Name':'Quiz 1: full screen on','Id':'demo-course_quiz-1'}]",
    })
    expect(Object.values(fields)).not.toContain('secret-1')

    const { oauth_signature: signature, ...unsigned } = fields
    const base = signatureBaseString('POST', input.launchUrl, unsigned)
    expect(signature).toBe(createHmac('sha1', 'secret-1&').update(base).digest('base64'))
  })

  it('makes a fresh nonce and timestamp when none are given', async () => {
    const a = await signAdminLaunch({ ...input, nonce: undefined, timestamp: undefined })
    const b = await signAdminLaunch({ ...input, nonce: undefined, timestamp: undefined })
    expect(a.fields.oauth_nonce).toMatch(/^[0-9a-f]{32}$/)
    expect(a.fields.oauth_nonce).not.toBe(b.fields.oauth_nonce)
    expect(Number(a.fields.oauth_timestamp)).toBeGreaterThan(1_700_000_000)
  })
})
