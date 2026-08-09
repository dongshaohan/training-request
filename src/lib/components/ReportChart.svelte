<script lang="ts">
  import { onMount } from 'svelte';
  import type { EChartsType } from '$lib/charts';
  import type { Application, Course } from '$lib/types/training';

  type Variant = 'course' | 'delivery' | 'trend' | 'capacity';
  let {
    courses,
    applications,
    variant = 'course'
  }: { courses: Course[]; applications: Application[]; variant?: Variant } = $props();
  let element: HTMLDivElement;
  let chart = $state<EChartsType>();

  function getOption() {
    const confirmed = applications.filter((application) => application.status === 'confirmed');
    if (variant === 'delivery') {
      const online = confirmed.filter(
        (application) =>
          courses.find((course) => course.id === application.courseId)?.mode === 'online'
      ).length;
      return {
        tooltip: { trigger: 'item' },
        legend: { bottom: 0 },
        series: [
          {
            type: 'pie',
            radius: ['48%', '72%'],
            data: [
              { value: online, name: '线上' },
              { value: confirmed.length - online, name: '线下' }
            ],
            color: ['#2563eb', '#00847e']
          }
        ]
      };
    }
    if (variant === 'trend') {
      const counts: Record<string, number> = {};
      for (const application of applications) {
        const date = application.submittedAt.slice(0, 10);
        counts[date] = (counts[date] ?? 0) + 1;
      }
      const labels = Object.keys(counts).sort();
      return {
        grid: { left: 35, right: 20, top: 25, bottom: 35 },
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value', minInterval: 1 },
        tooltip: { trigger: 'axis' },
        series: [
          {
            type: 'line',
            smooth: true,
            data: labels.map((label) => counts[label]),
            areaStyle: { color: 'rgba(0, 132, 126, .12)' },
            lineStyle: { color: '#00847e', width: 3 },
            itemStyle: { color: '#00847e' }
          }
        ]
      };
    }
    if (variant === 'capacity') {
      const locations = courses.flatMap((course) =>
        course.sessions.flatMap((session) => session.locations ?? [])
      );
      return {
        grid: { left: 105, right: 35, top: 15, bottom: 20 },
        xAxis: { type: 'value', max: 100, axisLabel: { formatter: '{value}%' } },
        yAxis: {
          type: 'category',
          data: locations.map((location) => location.name),
          axisLabel: { fontSize: 11 }
        },
        tooltip: { trigger: 'axis', valueFormatter: (value: number) => `${value}%` },
        series: [
          {
            type: 'bar',
            data: locations.map((location) =>
              Math.round((location.enrolled / location.capacity) * 100)
            ),
            itemStyle: { color: '#00847e', borderRadius: [0, 6, 6, 0] }
          }
        ]
      };
    }
    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 30, right: 20, top: 25, bottom: 65 },
      xAxis: {
        type: 'category',
        data: courses.map((course) => course.title),
        axisLabel: { rotate: 28, fontSize: 11 }
      },
      yAxis: { type: 'value', minInterval: 1 },
      series: [
        {
          data: courses.map(
            (course) => confirmed.filter((application) => application.courseId === course.id).length
          ),
          type: 'bar',
          barMaxWidth: 42,
          itemStyle: { color: '#00847e', borderRadius: [6, 6, 0, 0] }
        }
      ]
    };
  }

  function refresh() {
    chart?.setOption(getOption(), true);
  }
  $effect(() => {
    void courses;
    void applications;
    void variant;
    refresh();
  });

  onMount(() => {
    const resize = () => chart?.resize();
    void import('$lib/charts').then(({ init }) => {
      chart = init(element);
      refresh();
    });
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
      chart?.dispose();
    };
  });
</script>

<div bind:this={element} class="h-72 w-full" aria-label="培训申请统计图表"></div>
