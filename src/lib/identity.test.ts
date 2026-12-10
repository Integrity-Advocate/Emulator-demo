import { describe, expect, it } from 'vitest'

import { newParticipantId, participantFor } from './identity'

describe('generated participant', () => {
  it('makes ids of the documented shape', () => {
    expect(newParticipantId()).toMatch(/^reviewer-[a-z0-9]{10}$/)
    expect(newParticipantId()).not.toBe(newParticipantId())
  })

  it('skips bytes that would bias the alphabet', () => {
    const bytes = new Uint8Array(16).fill(255)
    bytes.set([0, 1, 35, 36, 251, 26, 27, 2, 3, 4], 3)
    expect(newParticipantId(() => bytes)).toBe('reviewer-ab9a901cde')
  })

  it('derives a participant the launch can use, with the id as the participant identifier', () => {
    expect(participantFor('reviewer-abc123def4')).toEqual({
      username: 'reviewer-abc123def4',
      firstName: 'Joe',
      lastName: 'River',
      email: 'jo-tester+reviewer-abc123def4@integrityadvocate.com',
    })
  })
})
