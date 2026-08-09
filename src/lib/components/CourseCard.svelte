<script lang="ts">
  import type { Course } from '$lib/types/training';
  import { getCourseStatus } from '$lib/domain/training';

  let {
    course,
    applied = false,
    onSelect
  }: { course: Course; applied?: boolean; onSelect: (course: Course) => void } = $props();
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat('zh-CN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(value));
  const isOpen = $derived(new Date(course.registrationDeadline) > new Date());
  const status = $derived(getCourseStatus(course));
  const statusLabel = $derived(
    applied
      ? '已报名'
      : {
          open: '可报名',
          full: '已满员',
          closed: '已截止',
          'in-progress': '进行中',
          ended: '已结束'
        }[status]
  );
</script>

<article
  class="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
>
  <div class="mb-4 flex items-start justify-between gap-3">
    <div>
      <p class="text-xs font-semibold tracking-wider text-teal-700">
        {course.code} · {course.category}
      </p>
      <h3 class="mt-2 text-lg font-semibold text-ink">{course.title}</h3>
    </div>
    <div class="flex shrink-0 flex-col items-end gap-2">
      <span
        class:online={course.mode === 'online'}
        class="rounded-full bg-mint px-2.5 py-1 text-xs font-semibold text-teal-800"
        >{course.mode === 'online' ? '线上' : '线下'}</span
      ><span
        class="text-xs font-semibold"
        class:text-teal-700={status === 'open' || applied}
        class:text-rose-600={status === 'full' || status === 'closed'}
        class:text-slate-500={status === 'ended' || status === 'in-progress'}>{statusLabel}</span
      >
    </div>
  </div>
  <p class="line-clamp-2 text-sm leading-6 text-slate-600">{course.description}</p>
  <div class="mt-5 space-y-2 border-t border-slate-100 pt-4 text-sm text-slate-600">
    <p>🗓 {formatDate(course.sessions[0].startAt)} · {course.durationHours} 小时</p>
    <p>讲师：{course.instructor}</p>
    <p class:text-rose-600={!isOpen}>
      报名截止：{isOpen ? formatDate(course.registrationDeadline) : '已截止'}
    </p>
  </div>
  <button
    type="button"
    class="mt-5 w-full rounded-xl bg-navy px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#133864]"
    onclick={() => onSelect(course)}>{applied ? '查看已报名课程' : '查看课程详情'}</button
  >
</article>

<style>
  .online {
    background: #dbeafe;
    color: #1d4ed8;
  }
</style>
