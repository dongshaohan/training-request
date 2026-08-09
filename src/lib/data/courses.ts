import type { Course } from '$lib/types/training';

export const courses: Course[] = [
  {
    id: 'leadership-101',
    code: 'LDR-101',
    title: '新任经理领导力基础',
    category: '领导力',
    description: '建立高信任团队，掌握一对一沟通、目标管理与反馈的核心方法。',
    objectives: ['开展有效的一对一沟通', '设定清晰目标并提供发展性反馈'],
    audience: '首次承担人员管理职责的经理',
    prerequisites: ['完成经理基础线上预习'],
    instructor: '陈思远',
    durationHours: 6,
    mode: 'offline',
    registrationDeadline: '2026-09-10T18:00:00',
    sessions: [
      {
        id: 'ldr-sep',
        startAt: '2026-09-18T09:30:00',
        endAt: '2026-09-18T16:30:00',
        locations: [
          {
            id: 'shanghai',
            name: '上海培训中心',
            address: '浦东新区世纪大道 88 号',
            room: '18F 海纳厅',
            capacity: 28,
            enrolled: 21
          },
          {
            id: 'shenzhen',
            name: '深圳学习中心',
            address: '福田区深南大道 6008 号',
            room: '9F 启航厅',
            capacity: 20,
            enrolled: 20
          }
        ]
      }
    ],
    extraFields: [
      {
        id: 'leadershipGoal',
        label: '本次培训最希望解决的问题',
        type: 'textarea',
        required: true,
        placeholder: '例如：如何开展有效的绩效面谈'
      }
    ]
  },
  {
    id: 'security-202',
    code: 'RSK-202',
    title: '信息安全与数据保护',
    category: '合规',
    description: '面向全体员工的信息安全意识与客户数据保护课程。',
    objectives: ['识别常见信息安全风险', '正确处理客户及公司敏感数据'],
    audience: '全体员工',
    prerequisites: ['无'],
    instructor: '赵清',
    durationHours: 2,
    mode: 'online',
    registrationDeadline: '2026-09-15T18:00:00',
    sessions: [
      {
        id: 'rsk-sep',
        startAt: '2026-09-22T14:00:00',
        endAt: '2026-09-22T16:00:00',
        meetingUrl: 'Teams 会议链接将在报名成功后发送'
      }
    ]
  },
  {
    id: 'data-analytics',
    code: 'DAT-305',
    title: '数据分析实战工作坊',
    category: '数字技能',
    description: '从业务问题出发，使用数据洞察提升决策质量。',
    objectives: ['将业务问题转化为分析问题', '用数据故事支持决策'],
    audience: '需要使用数据进行业务分析的员工',
    prerequisites: ['具备基础电子表格使用经验'],
    instructor: '李牧',
    durationHours: 7,
    mode: 'offline',
    registrationDeadline: '2026-09-24T18:00:00',
    sessions: [
      {
        id: 'dat-oct',
        startAt: '2026-10-08T09:00:00',
        endAt: '2026-10-08T17:00:00',
        locations: [
          {
            id: 'beijing',
            name: '北京学习中心',
            address: '朝阳区建国门外大街 8 号',
            room: '12F 智汇厅',
            capacity: 24,
            enrolled: 14
          },
          {
            id: 'guangzhou',
            name: '广州培训中心',
            address: '天河区珠江新城华夏路 10 号',
            room: '6F 星河厅',
            capacity: 18,
            enrolled: 11
          }
        ]
      }
    ],
    extraFields: [
      {
        id: 'skillLevel',
        label: '当前数据分析经验',
        type: 'radio',
        required: true,
        options: ['初学者', '有基础，偶尔使用', '熟练使用']
      },
      {
        id: 'deviceNeed',
        label: '是否需要借用培训电脑',
        type: 'select',
        options: ['不需要', '需要 Windows 电脑']
      },
      {
        id: 'focusTopics',
        label: '希望重点练习的主题',
        type: 'checkbox',
        options: ['数据清洗', '可视化', '业务洞察表达']
      }
    ]
  },
  {
    id: 'client-conversation',
    code: 'CLI-118',
    title: '高价值客户沟通',
    category: '客户服务',
    description: '通过案例演练提升复杂对话中的倾听、澄清与解决方案表达能力。',
    objectives: ['识别客户真实需求', '用结构化方式表达解决方案'],
    audience: '客户经理与一线服务团队',
    prerequisites: ['具备基础客户服务经验'],
    instructor: '王琳',
    durationHours: 3,
    mode: 'online',
    registrationDeadline: '2026-10-02T18:00:00',
    sessions: [
      {
        id: 'cli-oct',
        startAt: '2026-10-14T13:30:00',
        endAt: '2026-10-14T16:30:00',
        meetingUrl: 'Zoom 会议链接将在报名成功后发送'
      }
    ]
  },
  {
    id: 'wellbeing-reset',
    code: 'WLB-090',
    title: '高效能与心理韧性',
    category: '员工关怀',
    description: '识别压力信号，建立可持续的精力管理与自我恢复习惯。',
    objectives: ['识别个人压力信号', '制定可持续的精力恢复计划'],
    audience: '希望改善工作节奏与身心状态的员工',
    prerequisites: ['无'],
    instructor: '周宁',
    durationHours: 1.5,
    mode: 'online',
    registrationDeadline: '2026-10-10T18:00:00',
    sessions: [
      {
        id: 'wlb-oct',
        startAt: '2026-10-21T12:30:00',
        endAt: '2026-10-21T14:00:00',
        meetingUrl: 'Teams 会议链接将在报名成功后发送'
      }
    ]
  },
  {
    id: 'agile-delivery',
    code: 'AGL-240',
    title: '敏捷项目交付实践',
    category: '项目管理',
    description: '通过真实案例掌握迭代规划、风险透明化和跨团队协作方法。',
    objectives: ['规划可交付的短周期迭代', '提升风险透明度与跨团队协作'],
    audience: '项目经理、产品经理及交付团队成员',
    prerequisites: ['了解基本项目管理概念'],
    instructor: '孙哲',
    durationHours: 6,
    mode: 'offline',
    registrationDeadline: '2026-10-16T18:00:00',
    sessions: [
      {
        id: 'agl-oct-a',
        startAt: '2026-10-27T09:30:00',
        endAt: '2026-10-27T16:30:00',
        locations: [
          {
            id: 'hangzhou',
            name: '杭州学习中心',
            address: '上城区新业路 8 号',
            room: '15F 创新厅',
            capacity: 22,
            enrolled: 9
          }
        ]
      },
      {
        id: 'agl-oct-b',
        startAt: '2026-10-29T09:30:00',
        endAt: '2026-10-29T16:30:00',
        locations: [
          {
            id: 'shanghai-agile',
            name: '上海培训中心',
            address: '浦东新区世纪大道 88 号',
            room: '7F 协作厅',
            capacity: 22,
            enrolled: 16
          }
        ]
      }
    ]
  }
];
