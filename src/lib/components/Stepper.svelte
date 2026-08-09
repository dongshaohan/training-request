<script lang="ts">
  let { current }: { current: number } = $props();
  const steps = ['个人信息', '培训安排', '预览确认'];
</script>

<ol class="mb-8 grid grid-cols-3 gap-2">
  {#each steps as label, index (label)}
    <li
      class="flex items-center gap-2 text-xs font-semibold sm:text-sm"
      class:text-teal-700={index + 1 <= current}
      class:text-slate-400={index + 1 > current}
    >
      <span
        class="grid h-7 w-7 place-items-center rounded-full border"
        class:bg-teal-700={index + 1 <= current}
        class:border-teal-700={index + 1 <= current}
        class:text-white={index + 1 <= current}
        class:border-slate-300={index + 1 > current}>{index + 1}</span
      >
      <span class="hidden sm:inline">{label}</span>
    </li>
  {/each}
</ol>
