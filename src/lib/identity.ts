/**
 * Who takes the quiz when nobody signs in: a participant generated once per
 * browser and kept in localStorage, so a reviewer's sessions all belong to one
 * participant on the IA side and two reviewers never share one.
 */

import { PARTICIPANT_STORAGE_KEY } from '@/config'

import type { Participant } from './participant'

const ID_PATTERN = /^reviewer-[a-z0-9]{10}$/
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789'

export function newParticipantId(random: (count: number) => Uint8Array = randomBytes): string {
  let suffix = ''
  // 252 is the largest multiple of 36 a byte can hold: bytes above it are dropped so every character is equally likely.
  while (suffix.length < 10) {
    for (const byte of random(16)) {
      if (byte < 252 && suffix.length < 10) suffix += ALPHABET[byte % 36]
    }
  }
  return `reviewer-${suffix}`
}

function randomBytes(count: number): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(count))
}

/** The identity the participant interface is launched with for a given id. */
export function participantFor(id: string): Participant {
  return {
    username: id,
    firstName: 'Joe',
    lastName: 'River',
    email: `jo-tester+${id}@integrityadvocate.com`,
  }
}

/** This browser's participant, created on first use. */
export function currentParticipant(): Participant {
  let id: string | null = null
  try {
    id = localStorage.getItem(PARTICIPANT_STORAGE_KEY)
  } catch {
    // Storage unavailable (private mode): a participant for this page load only.
  }
  if (!id || !ID_PATTERN.test(id)) {
    id = newParticipantId()
    try {
      localStorage.setItem(PARTICIPANT_STORAGE_KEY, id)
    } catch {
      // As above.
    }
  }
  return participantFor(id)
}

/** Forget this browser's participant; the next load starts as a new one. */
export function resetParticipant(): void {
  try {
    localStorage.removeItem(PARTICIPANT_STORAGE_KEY)
  } catch {
    // Nothing stored, nothing to forget.
  }
}
