import type { Application } from '$lib/types/training';

export const mockReportApplications: Application[] = [
  {
    id: 'mock-1',
    courseId: 'leadership-101',
    sessionId: 'ldr-sep',
    locationId: 'shanghai',
    status: 'confirmed',
    submittedAt: '2026-08-03T09:20:00',
    applicant: {
      fullName: '李雅雯',
      employeeId: 'HSBC-02031',
      department: '零售银行部',
      email: 'ya.wen@example.com',
      phone: '13800138001',
      address: '上海市浦东新区',
      emergencyContact: '',
      emergencyPhone: ''
    },
    extraAnswers: { leadershipGoal: '提升团队反馈和目标管理能力' }
  },
  {
    id: 'mock-2',
    courseId: 'security-202',
    sessionId: 'rsk-sep',
    status: 'confirmed',
    submittedAt: '2026-08-04T15:40:00',
    applicant: {
      fullName: '周晨',
      employeeId: 'HSBC-03412',
      department: '风险管理部',
      email: 'chen.zhou@example.com',
      phone: '13800138002',
      address: '上海市静安区',
      emergencyContact: '',
      emergencyPhone: ''
    },
    extraAnswers: {}
  },
  {
    id: 'mock-3',
    courseId: 'data-analytics',
    sessionId: 'dat-oct',
    locationId: 'beijing',
    status: 'cancelled',
    submittedAt: '2026-08-05T11:10:00',
    applicant: {
      fullName: '陈颖',
      employeeId: 'HSBC-04590',
      department: '运营支持部',
      email: 'ying.chen@example.com',
      phone: '13800138003',
      address: '北京市朝阳区',
      emergencyContact: '',
      emergencyPhone: ''
    },
    extraAnswers: { skillLevel: '有基础，偶尔使用', deviceNeed: '不需要' }
  }
];
