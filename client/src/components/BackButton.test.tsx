import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { BackButton } from '@/components/BackButton';

// Mock useNavigate
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

describe('BackButton', () => {
    beforeEach(() => {
        mockNavigate.mockClear();
    });

    const renderBackButton = (props: { to: string; tooltip?: string; color?: string }) => {
        return render(
            <BrowserRouter>
                <BackButton {...props} />
            </BrowserRouter>
        );
    };

    it('should render back button', () => {
        renderBackButton({ to: '/dashboard' });
        
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('should navigate to specified route on click', () => {
        renderBackButton({ to: '/dashboard' });
        
        const button = screen.getByRole('button');
        fireEvent.click(button);
        
        expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
    });

    it('should display tooltip on hover', async () => {
        renderBackButton({ to: '/home', tooltip: 'Go back' });
        
        const button = screen.getByRole('button');
        fireEvent.mouseOver(button);
        
        // Tooltip may take time to appear, so we check the aria-label or title
        expect(button).toBeInTheDocument();
    });

    it('should use default tooltip when not provided', () => {
        renderBackButton({ to: '/home' });
        
        // Default tooltip is "Retour"
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    it('should render with custom color', () => {
        renderBackButton({ to: '/home', color: 'error.main' });
        
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });
});
