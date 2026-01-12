import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { DetailPageLayout } from '@/components/DetailPageLayout';
import { Error as ErrorIcon } from '@mui/icons-material';

// Mock useNavigate
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => vi.fn(),
    };
});

describe('DetailPageLayout', () => {
    const defaultProps = {
        backTo: '/dashboard',
        backTooltip: 'Back to dashboard',
        backButtonColor: '#1976d2',
        children: <div data-testid="content">Page Content</div>,
    };

    it('should render children when not loading and no error', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} />
            </BrowserRouter>
        );
        
        expect(screen.getByTestId('content')).toBeInTheDocument();
        expect(screen.getByText('Page Content')).toBeInTheDocument();
    });

    it('should render back button', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} />
            </BrowserRouter>
        );
        
        const backButton = screen.getByRole('button');
        expect(backButton).toBeInTheDocument();
    });

    it('should show loading spinner when isLoading is true', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} isLoading={true} />
            </BrowserRouter>
        );
        
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });

    it('should show error message when error is provided', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} error="Something went wrong" />
            </BrowserRouter>
        );
        
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        expect(screen.queryByTestId('content')).not.toBeInTheDocument();
    });

    it('should show default not found message with error', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} error="Error" />
            </BrowserRouter>
        );
        
        expect(screen.getByText('Élément non trouvé')).toBeInTheDocument();
    });

    it('should show custom not found message', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout
                    {...defaultProps}
                    error="Error"
                    notFoundMessage="Custom not found message"
                />
            </BrowserRouter>
        );
        
        expect(screen.getByText('Custom not found message')).toBeInTheDocument();
    });

    it('should render not found icon when provided', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout
                    {...defaultProps}
                    error="Error"
                    notFoundIcon={<ErrorIcon data-testid="error-icon" />}
                />
            </BrowserRouter>
        );
        
        expect(screen.getByTestId('error-icon')).toBeInTheDocument();
    });

    it('should prioritize loading over error', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout {...defaultProps} isLoading={true} error="Error" />
            </BrowserRouter>
        );
        
        // Loading should show, not error
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
        expect(screen.queryByText('Error')).not.toBeInTheDocument();
    });

    it('should render multiple children', () => {
        render(
            <BrowserRouter>
                <DetailPageLayout
                    {...defaultProps}
                    children={
                        <>
                            <div data-testid="child-1">Child 1</div>
                            <div data-testid="child-2">Child 2</div>
                        </>
                    }
                />
            </BrowserRouter>
        );
        
        expect(screen.getByTestId('child-1')).toBeInTheDocument();
        expect(screen.getByTestId('child-2')).toBeInTheDocument();
    });
});
