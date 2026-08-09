<script lang="ts">
  import type { ApplicationDraft, Course, Location, Session } from '$lib/types/training';

  let {
    course,
    session,
    location,
    draft,
    onEdit
  }: {
    course: Course;
    session: Session;
    location?: Location;
    draft: ApplicationDraft;
    onEdit: (step: number) => void;
  } = $props();
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  const answerText = (fieldId: string) => {
    const answer = draft.extraAnswers[fieldId];
    return Array.isArray(answer) ? answer.join('、') : answer || '未填写';
  };
</script>

<div class="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200">
  <section class="p-5">
    <div class="flex items-center justify-between">
      <h3 class="font-semibold text-ink">课程与安排</h3>
      <button type="button" class="text-sm font-semibold text-teal-700" onclick={() => onEdit(2)}
        >修改</button
      >
    </div>
    <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      <div>
        <dt class="text-slate-500">课程</dt>
        <dd>{course.title}</dd>
      </div>
      <div>
        <dt class="text-slate-500">时间</dt>
        <dd>{formatDate(session.startAt)}</dd>
      </div>
      <div>
        <dt class="text-slate-500">方式</dt>
        <dd>{course.mode === 'online' ? '线上学习' : location?.name}</dd>
      </div>
      {#if location}<div>
          <dt class="text-slate-500">地点</dt>
          <dd>{location.address} · {location.room}</dd>
        </div>{/if}
    </dl>
  </section>
  <section class="p-5">
    <div class="flex items-center justify-between">
      <h3 class="font-semibold text-ink">个人信息</h3>
      <button type="button" class="text-sm font-semibold text-teal-700" onclick={() => onEdit(1)}
        >修改</button
      >
    </div>
    <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-2">
      <div>
        <dt class="text-slate-500">姓名 / 员工编号</dt>
        <dd>{draft.applicant.fullName} / {draft.applicant.employeeId}</dd>
      </div>
      <div>
        <dt class="text-slate-500">部门 / 职位</dt>
        <dd>
          {draft.applicant.department}{draft.applicant.jobTitle
            ? ` / ${draft.applicant.jobTitle}`
            : ''}
        </dd>
      </div>
      <div>
        <dt class="text-slate-500">联系方式</dt>
        <dd>{draft.applicant.phone}</dd>
      </div>
      <div>
        <dt class="text-slate-500">邮箱</dt>
        <dd>{draft.applicant.email}</dd>
      </div>
      <div>
        <dt class="text-slate-500">工作地点 / 直属经理</dt>
        <dd>
          {draft.applicant.workLocation || '未填写'} / {draft.applicant.manager || '未填写'}
        </dd>
      </div>
      <div>
        <dt class="text-slate-500">无障碍及其他需求</dt>
        <dd>{draft.applicant.accessibilityNeeds || '无'}</dd>
      </div>
    </dl>
  </section>
  {#if course.extraFields?.length}<section class="p-5">
      <div class="flex items-center justify-between">
        <h3 class="font-semibold text-ink">补充信息</h3>
        <button type="button" class="text-sm font-semibold text-teal-700" onclick={() => onEdit(2)}
          >修改</button
        >
      </div>
      <dl class="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {#each course.extraFields as field (field.id)}<div>
            <dt class="text-slate-500">{field.label}</dt>
            <dd>{answerText(field.id)}</dd>
          </div>{/each}
      </dl>
    </section>{/if}
</div>
