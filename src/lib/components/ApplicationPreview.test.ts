import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import { courses } from '$lib/data/courses';
import ApplicationPreview from './ApplicationPreview.svelte';

describe('ApplicationPreview', () => {
  it('shows offline location and routes edits to the right step', async () => {
    const course = courses[0];
    const session = course.sessions[0];
    const onEdit = vi.fn();
    render(ApplicationPreview, {
      props: {
        course,
        session,
        location: session.locations![0],
        onEdit,
        draft: {
          courseId: course.id,
          sessionId: session.id,
          locationId: session.locations![0].id,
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
          extraAnswers: { leadershipGoal: '改善反馈方式' }
        }
      }
    });
    expect(screen.getByText('上海培训中心')).toBeTruthy();
    await fireEvent.click(screen.getAllByRole('button', { name: '修改' })[0]);
    expect(onEdit).toHaveBeenCalledWith(2);
  });
});
