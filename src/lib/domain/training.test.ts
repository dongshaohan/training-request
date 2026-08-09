import { describe, expect, it } from 'vitest';
import { courses } from '$lib/data/courses';
import type { Application } from '$lib/types/training';
import {
  availableSeats,
  canEditPersonalInformation,
  canEditTrainingArrangement,
  copyApplicationDraft,
  getCourseStatus,
  hasScheduleConflict,
  isLocationAvailable,
  isRegistrationOpen,
  validateDraft
} from './training';

describe('training rules', () => {
  it('calculates seats and rejects full locations', () => {
    const fullLocation = courses[0].sessions[0].locations![1];
    expect(availableSeats(fullLocation)).toBe(0);
    expect(isLocationAvailable(fullLocation)).toBe(false);
  });

  it('locks training arrangements within 24 hours', () => {
    const now = new Date('2026-09-17T10:00:00');
    expect(canEditTrainingArrangement('2026-09-18T09:30:00', now)).toBe(false);
    expect(canEditTrainingArrangement('2026-09-19T11:00:00', now)).toBe(true);
    expect(canEditPersonalInformation('2026-09-18T09:30:00', now)).toBe(true);
    expect(canEditPersonalInformation('2026-09-17T09:30:00', now)).toBe(false);
  });

  it('validates emergency contact fields as a pair', () => {
    const course = courses[1];
    const errors = validateDraft(
      {
        courseId: course.id,
        sessionId: course.sessions[0].id,
        applicant: {
          fullName: '张晓明',
          employeeId: 'E001',
          department: '技术部',
          email: 'name@example.com',
          phone: '13800138000',
          address: '上海',
          emergencyContact: '李女士',
          emergencyPhone: ''
        },
        extraAnswers: {}
      },
      course
    );
    expect(errors.emergencyPhone).toBeTruthy();
  });

  it('requires an offline location and special fields', () => {
    const course = courses[0];
    const errors = validateDraft(
      {
        courseId: course.id,
        sessionId: 'ldr-sep',
        applicant: {
          fullName: '',
          employeeId: '',
          department: '',
          email: 'wrong',
          phone: '',
          address: '',
          emergencyContact: '',
          emergencyPhone: ''
        },
        extraAnswers: {}
      },
      course
    );
    expect(errors.locationId).toBeTruthy();
    expect(errors.leadershipGoal).toBeTruthy();
    expect(errors.email).toBeTruthy();
  });

  it('rejects closed registration and overlapping confirmed sessions', () => {
    const [firstCourse, secondCourse] = courses;
    expect(isRegistrationOpen(firstCourse, new Date('2026-09-11T09:00:00'))).toBe(false);
    const applications: Application[] = [
      {
        id: 'existing',
        courseId: firstCourse.id,
        sessionId: 'ldr-sep',
        status: 'confirmed',
        submittedAt: '',
        locationId: 'shanghai',
        applicant: {
          fullName: '',
          employeeId: '',
          department: '',
          email: '',
          phone: '',
          address: '',
          emergencyContact: '',
          emergencyPhone: ''
        },
        extraAnswers: {}
      }
    ];
    expect(
      hasScheduleConflict(firstCourse.sessions[0], applications, courses, 'different-id')
    ).toBe(true);
    expect(hasScheduleConflict(secondCourse.sessions[0], applications, courses)).toBe(false);
  });

  it('reports full and ended course states', () => {
    const fullCourse = structuredClone(courses[0]);
    for (const location of fullCourse.sessions[0].locations ?? []) {
      location.enrolled = location.capacity;
    }
    expect(getCourseStatus(fullCourse, new Date('2026-08-20T09:00:00'))).toBe('full');
    expect(getCourseStatus(fullCourse, new Date('2026-09-19T09:00:00'))).toBe('ended');
  });

  it('copies proxied application drafts into plain objects', () => {
    const course = courses[1];
    const source = new Proxy(
      {
        courseId: course.id,
        sessionId: course.sessions[0].id,
        applicant: {
          fullName: '张晓明',
          employeeId: 'E001',
          department: '技术部',
          email: 'name@example.com',
          phone: '13800138000',
          address: '上海',
          emergencyContact: '',
          emergencyPhone: ''
        },
        extraAnswers: { topics: ['沟通', '反馈'] }
      },
      {}
    );

    const copy = copyApplicationDraft(source);
    expect(copy).toEqual(source);
    expect(copy).not.toBe(source);
    expect(copy.applicant).not.toBe(source.applicant);
    expect(copy.extraAnswers.topics).not.toBe(source.extraAnswers.topics);
  });
});
