import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import DeleteConfirmationModal from '$lib/components/layout/cost-centres/DeleteConfirmationModal.svelte';
import type { CostCentre } from '$lib/types/cost-centres.js';

// Mock the UI components
vi.mock('$lib/components/ui/dialog', () => ({
  Dialog: {
    Root: ({ children, open }: any) => open ? children : null
  },
  DialogContent: ({ children }: any) => children,
  DialogHeader: ({ children }: any) => children,
  DialogTitle: ({ children }: any) => children,
  DialogDescription: ({ children }: any) => children,
  DialogFooter: ({ children }: any) => children
}));

vi.mock('$lib/components/ui/button', () => ({
  Button: ({ children, onclick, variant, disabled }: any) => ({
    children,
    onclick,
    variant,
    disabled
  })
}));

describe('DeleteConfirmationModal', () => {
  const mockCostCentre: CostCentre = {
    id: 'test-id',
    code: 'TEST',
    name: 'Test Cost Centre',
    description: 'Test description',
    type: 'location',
    isActive: true,
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render when open is true', () => {
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: true,
        item: mockCostCentre,
        itemType: 'location'
      }
    });

    expect(container.innerHTML).toContain('Delete Location');
    expect(container.innerHTML).toContain('Test Cost Centre');
  });

  it('should not render when open is false', () => {
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: false,
        item: mockCostCentre,
        itemType: 'location'
      }
    });

    expect(container.innerHTML).not.toContain('Delete Location');
  });

  it('should display correct item type label for location', () => {
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: true,
        item: mockCostCentre,
        itemType: 'location'
      }
    });

    expect(container.innerHTML).toContain('Delete Location');
  });

  it('should display correct item type label for role', () => {
    const roleCostCentre = { ...mockCostCentre, type: 'role' as const };
    
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: true,
        item: roleCostCentre,
        itemType: 'role'
      }
    });

    expect(container.innerHTML).toContain('Delete Role');
  });

  it('should display item name in description', () => {
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: true,
        item: mockCostCentre,
        itemType: 'location'
      }
    });

    expect(container.innerHTML).toContain('Test Cost Centre');
  });

  it('should handle missing item gracefully', () => {
    const { container } = render(DeleteConfirmationModal, {
      props: {
        open: true,
        item: null,
        itemType: 'location'
      }
    });

    expect(container.innerHTML).toContain('Delete Location');
    expect(container.innerHTML).toContain('Unknown');
  });
});



