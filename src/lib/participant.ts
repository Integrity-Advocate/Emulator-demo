/**
 * The participant interface launch: the `<script src>` that boots Integrity
 * Advocate on the quiz page, built the way an LMS's custom integration does
 * it (the app id plus the participant and activity on the query string).
 */

/** Who takes the quiz: generated per browser (see identity.ts), `username` being the participant identifier. */
export interface Participant {
  username: string
  firstName: string
  lastName: string
  email: string
}

export interface ParticipantLaunch {
  appId: string
  firstName: string
  lastName: string
  email: string
  /** Stable per browser: the generated id, so every session is the same participant's. */
  participantIdentifier: string
  courseId: string
  activityId: string
  /** Selects the ruleset on the IA side; omitted when empty. */
  activationName?: string
}

export interface LaunchTarget {
  appId: string
  courseId: string
  activityId: string
  activationName?: string
}

export function launchFor(tester: Participant, target: LaunchTarget): ParticipantLaunch {
  return {
    appId: target.appId,
    firstName: tester.firstName,
    lastName: tester.lastName,
    email: tester.email,
    participantIdentifier: tester.username,
    courseId: target.courseId,
    activityId: target.activityId,
    activationName: target.activationName,
  }
}

/** The bootstrap script URL. Form encoding (spaces as `+`), as the LMS plugins send it. */
export function buildIntegrityScriptUrl(scriptUrl: string, p: ParticipantLaunch): string {
  const params = new URLSearchParams({
    appid: p.appId,
    participantfirstname: p.firstName,
    participantlastname: p.lastName,
    participantemail: p.email,
    courseid: p.courseId,
    activityid: p.activityId,
    participantidentifier: p.participantIdentifier,
  })
  if (p.activationName) params.set('activationname', p.activationName)
  return `${scriptUrl}?${params.toString()}`
}

/**
 * How the IA Admin widget (the LTI AdminParticipants launch) identifies an
 * activity: `<courseId>_<activityId>`, which is how it maps each activity in
 * custom_activities to a course in custom_courses. The participant launch
 * uses the bare activity id; the widget needs this composite form, or its
 * Activities tab shows nothing for the course.
 */
export function adminWidgetActivityId(courseId: string, activityId: string): string {
  return `${courseId}_${activityId}`
}
