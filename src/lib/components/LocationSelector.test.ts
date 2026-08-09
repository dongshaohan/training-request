import { fireEvent, render, screen } from '@testing-library/svelte';
import { describe, expect, it, vi } from 'vitest';
import LocationSelector from './LocationSelector.svelte';

describe('LocationSelector', () => {
  it('disables a full venue and selects an available venue', async () => {
    const onSelect = vi.fn();
    render(LocationSelector, {
      props: {
        selectedId: undefined,
        onSelect,
        locations: [
          {
            id: 'available',
            name: '上海培训中心',
            address: '浦东新区',
            room: '18F',
            capacity: 20,
            enrolled: 12
          },
          {
            id: 'full',
            name: '深圳学习中心',
            address: '福田区',
            room: '9F',
            capacity: 10,
            enrolled: 10
          }
        ]
      }
    });
    const available = screen.getByRole('button', { name: /上海培训中心/ });
    const full = screen.getByRole('button', { name: /深圳学习中心/ });
    expect(full.hasAttribute('disabled')).toBe(true);
    await fireEvent.click(available);
    expect(onSelect).toHaveBeenCalledWith('available');
  });
});
