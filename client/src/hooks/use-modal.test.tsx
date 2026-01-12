import { describe, it, expect, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useModal } from '@/hooks/use-modal';
import { ModalContext, type ModalContextType } from '@/contexts/modal/modal-context';

describe('useModal', () => {
    const createWrapper = (contextValue: ModalContextType) => {
        return ({ children }: { children: React.ReactNode }) => (
            <ModalContext.Provider value={contextValue}>
                {children}
            </ModalContext.Provider>
        );
    };

    it('should throw error when used outside ModalProvider', () => {
        expect(() => {
            renderHook(() => useModal());
        }).toThrow('useModal must be used within a ModalProvider');
    });

    it('should return context value when used inside provider', () => {
        const mockShowModal = vi.fn();
        const mockHideModal = vi.fn();
        const contextValue: ModalContextType = {
            showModal: mockShowModal,
            hideModal: mockHideModal,
        };

        const { result } = renderHook(() => useModal(), {
            wrapper: createWrapper(contextValue),
        });

        expect(result.current.showModal).toBe(mockShowModal);
        expect(result.current.hideModal).toBe(mockHideModal);
    });

    it('should call showModal with correct arguments', () => {
        const mockShowModal = vi.fn();
        const mockHideModal = vi.fn();
        const contextValue: ModalContextType = {
            showModal: mockShowModal,
            hideModal: mockHideModal,
        };

        const { result } = renderHook(() => useModal(), {
            wrapper: createWrapper(contextValue),
        });

        act(() => {
            result.current.showModal('Test Title', 'Test Message', {
                confirmText: 'Confirm',
                cancelText: 'Cancel',
            });
        });

        expect(mockShowModal).toHaveBeenCalledWith('Test Title', 'Test Message', {
            confirmText: 'Confirm',
            cancelText: 'Cancel',
        });
    });

    it('should call hideModal', () => {
        const mockShowModal = vi.fn();
        const mockHideModal = vi.fn();
        const contextValue: ModalContextType = {
            showModal: mockShowModal,
            hideModal: mockHideModal,
        };

        const { result } = renderHook(() => useModal(), {
            wrapper: createWrapper(contextValue),
        });

        act(() => {
            result.current.hideModal();
        });

        expect(mockHideModal).toHaveBeenCalled();
    });
});
