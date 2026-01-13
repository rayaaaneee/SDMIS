import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useContext } from 'react';
import { ModalContext } from '@/contexts/modal/modal-context';

describe('ModalContext', () => {
    it('should have default value as undefined', () => {
        // When no provider is present, context should be undefined
        const { result } = renderHook(() => useContext(ModalContext));
        expect(result.current).toBeUndefined();
    });

    it('should provide showModal and hideModal functions when wrapped in provider', () => {
        const mockShowModal = vi.fn();
        const mockHideModal = vi.fn();
<<<<<<< HEAD

=======
        
>>>>>>> main
        const wrapper = ({ children }: { children: React.ReactNode }) => (
            <ModalContext.Provider value={{ showModal: mockShowModal, hideModal: mockHideModal }}>
                {children}
            </ModalContext.Provider>
        );

        const { result } = renderHook(() => useContext(ModalContext), { wrapper });
<<<<<<< HEAD

=======
        
>>>>>>> main
        expect(result.current?.showModal).toBeDefined();
        expect(result.current?.hideModal).toBeDefined();
    });
});
