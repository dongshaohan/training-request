import type { Application, ApplicationDraft, Course, Location, Session } from '$lib/types/training';

export const availableSeats = (location: Location) =>
  Math.max(0, location.capacity - location.enrolled);
export const isLocationAvailable = (location: Location) => availableSeats(location) > 0;
export type CourseStatus = 'open' | 'full' | 'closed' | 'in-progress' | 'ended';

export function copyApplicationDraft(draft: ApplicationDraft): ApplicationDraft {
  return {
    courseId: draft.courseId,
    sessionId: draft.sessionId,
    locationId: draft.locationId,
    applicant: { ...draft.applicant },
    extraAnswers: Object.fromEntries(
      Object.entries(draft.extraAnswers).map(([fieldId, answer]) => [
        fieldId,
        Array.isArray(answer) ? [...answer] : answer
      ])
    )
  };
}

export function getCourseStatus(course: Course, now = new Date()): CourseStatus {
  const current = now.getTime();
  if (course.sessions.every((session) => new Date(session.endAt).getTime() <= current)) {
    return 'ended';
  }
  if (
    course.sessions.some(
      (session) =>
        new Date(session.startAt).getTime() <= current &&
        new Date(session.endAt).getTime() > current
    )
  ) {
    return 'in-progress';
  }
  if (!isRegistrationOpen(course, now)) {
    return 'closed';
  }
  if (
    course.mode === 'offline' &&
    course.sessions.every(
      (session) =>
        (session.locations?.length ?? 0) > 0 &&
        session.locations!.every((location) => !isLocationAvailable(location))
    )
  ) {
    return 'full';
  }
  return 'open';
}

export function canEditTrainingArrangement(startAt: string, now = new Date()) {
  return new Date(startAt).getTime() - now.getTime() > 24 * 60 * 60 * 1000;
}

export function canEditPersonalInformation(startAt: string, now = new Date()) {
  return new Date(startAt).getTime() > now.getTime();
}

export function isRegistrationOpen(course: Course, now = new Date()) {
  return new Date(course.registrationDeadline).getTime() > now.getTime();
}

export function hasScheduleConflict(
  candidate: Session,
  applications: Application[],
  courses: Course[],
  excludeApplicationId?: string
) {
  const candidateStart = new Date(candidate.startAt).getTime();
  const candidateEnd = new Date(candidate.endAt).getTime();
  return applications.some((application) => {
    if (application.status !== 'confirmed' || application.id === excludeApplicationId) {
      return false;
    }
    const session = courses
      .find((course) => course.id === application.courseId)
      ?.sessions.find((item) => item.id === application.sessionId);
    if (!session) {
      return false;
    }
    return (
      candidateStart < new Date(session.endAt).getTime() &&
      new Date(session.startAt).getTime() < candidateEnd
    );
  });
}

export function validateDraft(draft: ApplicationDraft, course: Course) {
  const errors: Record<string, string> = {};
  const { applicant } = draft;
  if (!applicant.fullName.trim()) {
    errors.fullName = '请输入姓名';
  }
  if (!applicant.employeeId.trim()) {
    errors.employeeId = '请输入员工编号';
  }
  if (!applicant.department.trim()) {
    errors.department = '请输入所属部门';
  }
  if (!/^\S+@\S+\.\S+$/.test(applicant.email)) {
    errors.email = '请输入有效的邮箱地址';
  }
  if (!/^1\d{10}$/.test(applicant.phone)) {
    errors.phone = '请输入 11 位联系电话';
  }
  if (!applicant.address.trim()) {
    errors.address = '请输入联系地址';
  }
  if (applicant.emergencyContact.trim() && !/^1\d{10}$/.test(applicant.emergencyPhone)) {
    errors.emergencyPhone = '请输入紧急联系人的 11 位手机号';
  }
  if (applicant.emergencyPhone.trim() && !applicant.emergencyContact.trim()) {
    errors.emergencyContact = '请输入紧急联系人姓名';
  }
  if (!draft.sessionId) {
    errors.sessionId = '请选择培训场次';
  }
  if (course.mode === 'offline' && !draft.locationId) {
    errors.locationId = '请选择培训地点';
  }
  for (const field of course.extraFields ?? []) {
    const answer = draft.extraAnswers[field.id];
    if (field.required && (Array.isArray(answer) ? answer.length === 0 : !answer?.trim())) {
      errors[field.id] = `请填写${field.label}`;
    }
  }
  return errors;
}
