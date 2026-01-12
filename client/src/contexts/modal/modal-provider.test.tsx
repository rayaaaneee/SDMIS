import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { ModalProvider } from '@/contexts/modal/modal-provider';
import { useModal } from '@/hooks/use-modal';

// Test component that uses the modal
function TestComponent() {
    const { showModal, hideModal } = useModal();

    return (
        <div>
            <button
                onClick={() => showModal('Test Title', 'Test Message')}
                data-testid="show-modal"
            >
                Show Modal
            </button>
            <button
                onClick={() =>
                    showModal('Confirm Title', 'Confirm Message', {
                        confirmText: 'Yes',
                        cancelText: 'No',
                        onConfirm: () => console.log('confirmed'),
                        onCancel: () => console.log('cancelled'),
                    })
                }
                data-testid="show-confirm-modal"
            >
                Show Confirm Modal
            </button>
            <button onClick={hideModal} data-testid="hide-modal">
                Hide Modal
            </button>
        </div>
    );
}

describe('ModalProvider', () => {
    it('should render children', () => {
        render(
            <ModalProvider>
                <div data-testid="child">Child Content</div>
            </ModalProvider>
        );

        expect(screen.getByTestId('child')).toBeInTheDocument();
    });

    it('should show modal when showModal is called', async () => {
        render(
            <ModalProvider>
                <TestComponent />
            </ModalProvider>
        );

        const showButton = screen.getByTestId('show-modal');
        
        await act(async () => {
            fireEvent.click(showButton);
        });

        expect(screen.getByText('Test Title')).toBeInTheDocument();
        expect(screen.getByText('Test Message')).toBeInTheDocument();
    });

    it('should hide modal when close button is clicked', async () => {
        render(
            <ModalProvider>
                <TestComponent />
            </ModalProvider>
        );

        // Show modal
        await act(async () => {
            fireEvent.click(screen.getByTestId('show-modal'));
        });

        expect(screen.getByText('Test Title')).toBeInTheDocument();

        // Click close button
        const closeButton = screen.getByRole('button', { name: /close/i });
        await act(async () => {
            fireEvent.click(closeButton);
        });

        expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
    });

    it('should show custom confirm and cancel text when onCancel is provided', async () => {
        render(
            <ModalProvider>
                <TestComponent />
            </ModalProvider>
        );

        await act(async () => {
            fireEvent.click(screen.getByTestId('show-confirm-modal'));
        });

        expect(screen.getByText('Confirm Title')).toBeInTheDocument();
        expect(screen.getByText('Yes')).toBeInTheDocument();
        // Cancel button only appears when onCancel is provided
        expect(screen.getByText('No')).toBeInTheDocument();
    });

    it('should close modal when clicking backdrop', async () => {
        render(
            <ModalProvider>
                <TestComponent />
            </ModalProvider>
        );

        await act(async () => {
            fireEvent.click(screen.getByTestId('show-modal'));
        });

        expect(screen.getByText('Test Title')).toBeInTheDocument();

        // Click backdrop (the overlay div)
        const backdrop = screen.getByText('Test Title').closest('.fixed');
        if (backdrop) {
            await act(async () => {
                fireEvent.click(backdrop);
            });
        }

        expect(screen.queryByText('Test Title')).not.toBeInTheDocument();
    });
});
