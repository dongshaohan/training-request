<script lang="ts">
  import { availableSeats } from '$lib/domain/training';
  import type { Location } from '$lib/types/training';
  let {
    locations,
    selectedId,
    onSelect
  }: { locations: Location[]; selectedId?: string; onSelect: (locationId: string) => void } =
    $props();
</script>

<div class="grid gap-3 sm:grid-cols-2">
  {#each locations as location (location.id)}
    {@const seats = availableSeats(location)}
    <button
      type="button"
      class="rounded-xl border p-4 text-left transition"
      class:border-teal-600={selectedId === location.id}
      class:bg-mint={selectedId === location.id}
      class:border-slate-200={selectedId !== location.id}
      class:opacity-50={seats === 0}
      disabled={seats === 0}
      onclick={() => onSelect(location.id)}
    >
      <div class="flex items-start justify-between gap-2">
        <span class="font-semibold text-ink">{location.name}</span><span
          class="rounded-full px-2 py-0.5 text-xs font-semibold"
          class:bg-rose-100={seats === 0}
          class:text-rose-700={seats === 0}
          class:bg-sky={seats > 0}
          class:text-blue-700={seats > 0}>{seats === 0 ? '已满员' : `剩余 ${seats} 席`}</span
        >
      </div>
      <p class="mt-2 text-sm text-slate-600">{location.address}</p>
      <p class="mt-1 text-xs text-slate-500">
        {location.room} · 已报名 {location.enrolled}/{location.capacity}
      </p>
    </button>
  {/each}
</div>
