<script lang="ts">
  import type { DynamicField } from '$lib/types/training';
  let {
    fields,
    answers,
    errors = {}
  }: {
    fields: DynamicField[];
    answers: Record<string, string | string[]>;
    errors?: Record<string, string>;
  } = $props();
  const textValue = (fieldId: string) =>
    typeof answers[fieldId] === 'string' ? (answers[fieldId] as string) : '';
  const isChecked = (fieldId: string, option: string) =>
    Array.isArray(answers[fieldId]) && answers[fieldId].includes(option);
  function toggleOption(fieldId: string, option: string, checked: boolean) {
    const current = Array.isArray(answers[fieldId]) ? (answers[fieldId] as string[]) : [];
    answers[fieldId] = checked
      ? [...new Set([...current, option])]
      : current.filter((item) => item !== option);
  }
</script>

{#each fields as field (field.id)}
  <div class="space-y-2">
    <label class="block text-sm font-semibold text-slate-700" for={field.id}
      >{field.label}{#if field.required}<span class="ml-1 text-rose-600">*</span>{/if}</label
    >
    {#if field.type === 'textarea'}
      <textarea
        id={field.id}
        rows="3"
        placeholder={field.placeholder}
        class="w-full rounded-xl border border-slate-300 px-3 py-2.5 transition outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        value={textValue(field.id)}
        oninput={(event) => (answers[field.id] = event.currentTarget.value)}></textarea>
    {:else if field.type === 'select'}
      <select
        id={field.id}
        class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        value={textValue(field.id)}
        onchange={(event) => (answers[field.id] = event.currentTarget.value)}
      >
        <option value="">请选择</option>{#each field.options ?? [] as option (option)}<option
            value={option}>{option}</option
          >{/each}
      </select>
    {:else if field.type === 'checkbox'}
      <div class="flex flex-wrap gap-2">
        {#each field.options ?? [] as option (option)}<label
            class="cursor-pointer rounded-lg border px-3 py-2 text-sm"
            class:border-teal-600={isChecked(field.id, option)}
            class:bg-mint={isChecked(field.id, option)}
            ><input
              class="mr-2 accent-teal-700"
              type="checkbox"
              checked={isChecked(field.id, option)}
              onchange={(event) => toggleOption(field.id, option, event.currentTarget.checked)}
            />{option}</label
          >{/each}
      </div>
    {:else if field.type === 'radio'}
      <div class="flex flex-wrap gap-2">
        {#each field.options ?? [] as option (option)}<label
            class="cursor-pointer rounded-lg border px-3 py-2 text-sm"
            class:border-teal-600={answers[field.id] === option}
            class:bg-mint={answers[field.id] === option}
            ><input
              class="sr-only"
              type="radio"
              name={field.id}
              value={option}
              checked={answers[field.id] === option}
              onchange={() => (answers[field.id] = option)}
            />{option}</label
          >{/each}
      </div>
    {:else}
      <input
        id={field.id}
        placeholder={field.placeholder}
        class="w-full rounded-xl border border-slate-300 px-3 py-2.5 transition outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
        value={textValue(field.id)}
        oninput={(event) => (answers[field.id] = event.currentTarget.value)}
      />
    {/if}
    {#if errors[field.id]}<p class="text-xs text-rose-600">{errors[field.id]}</p>{/if}
  </div>
{/each}
