import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it } from 'vitest';
import DynamicFields from './DynamicFields.svelte';

describe('DynamicFields', () => {
  it('stores multiple checkbox answers from configuration', async () => {
    const answers: Record<string, string | string[]> = {};
    render(DynamicFields, {
      props: {
        answers,
        fields: [
          {
            id: 'topics',
            label: '关注主题',
            type: 'checkbox',
            options: ['数据清洗', '可视化']
          }
        ]
      }
    });
    await fireEvent.click(screen.getByRole('checkbox', { name: '数据清洗' }));
    await fireEvent.click(screen.getByRole('checkbox', { name: '可视化' }));
    expect(answers.topics).toEqual(['数据清洗', '可视化']);
  });
});
