import { describe, expect, it } from 'vitest'

import { adminWidgetActivityId, buildIntegrityScriptUrl, launchFor } from './participant'

describe('participant launch', () => {
  const tester = {
    username: 'reviewer1',
    firstName: 'Chrome',
    lastName: 'Reviewer',
    email: 'a+b@example.com',
  }
  const target = { appId: 'app-1', courseId: 'demo course', activityId: 'quiz-1' }

  it('uses the username as the participant identifier', () => {
    const launch = launchFor(tester, target)
    expect(launch.participantIdentifier).toBe('reviewer1')
    expect(launch.email).toBe('a+b@example.com')
    expect(launch.activationName).toBeUndefined()
  })

  it('builds the script URL with form encoding', () => {
    const url = buildIntegrityScriptUrl('https://api.test/participants/integrity', launchFor(tester, target))
    expect(url).toBe(
      'https://api.test/participants/integrity?appid=app-1&participantfirstname=Chrome&participantlastname=Reviewer' +
        '&participantemail=a%2Bb%40example.com&courseid=demo+course&activityid=quiz-1&participantidentifier=reviewer1',
    )
  })

  it('adds the activation name only when set', () => {
    const base = launchFor(tester, target)
    expect(buildIntegrityScriptUrl('https://x', base)).not.toContain('activationname')
    expect(buildIntegrityScriptUrl('https://x', { ...base, activationName: 'Level 1' })).toContain(
      '&activationname=Level+1',
    )
  })
})

describe('admin widget activity id', () => {
  it('prefixes the activity with its course, as the Admin widget maps them', () => {
    expect(adminWidgetActivityId('demo-course', 'quiz-1')).toBe('demo-course_quiz-1')
    expect(adminWidgetActivityId('c001', 'q001')).toBe('c001_q001')
  })
})
