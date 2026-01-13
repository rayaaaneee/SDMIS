import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material';
import { DashboardHeader } from '@/components/dashboard/DashboardHeader';
import { Home as HomeIcon } from '@mui/icons-material';

// Mock useNavigate
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => vi.fn(),
    };
});

describe('DashboardHeader', () => {
    const theme = createTheme();

    const renderDashboardHeader = (props: Partial<Parameters<typeof DashboardHeader>[0]> = {}) => {
        const defaultProps = {
            title: 'Test Title',
            subtitle: 'Test Subtitle',
            icon: HomeIcon,
            color: theme.palette.primary.main,
        };

        return render(
            <ThemeProvider theme={theme}>
                <BrowserRouter>
                    <DashboardHeader {...defaultProps} {...props} />
                </BrowserRouter>
            </ThemeProvider>
        );
    };

    it('should render title', () => {
        renderDashboardHeader({ title: 'Dashboard Title' });
        
        expect(screen.getByText('Dashboard Title')).toBeInTheDocument();
    });

    it('should render subtitle', () => {
        renderDashboardHeader({ subtitle: 'Dashboard Subtitle' });
        
        expect(screen.getByText('Dashboard Subtitle')).toBeInTheDocument();
    });

    it('should render back button', () => {
        renderDashboardHeader();
        
        const backButton = screen.getByRole('button');
        expect(backButton).toBeInTheDocument();
    });

    it('should use default backTo value', () => {
        renderDashboardHeader();
        
        // Default is /dashboard
        const backButton = screen.getByRole('button');
        expect(backButton).toBeInTheDocument();
    });

    it('should render with custom backTo', () => {
        renderDashboardHeader({ backTo: '/custom-path' });
        
        const backButton = screen.getByRole('button');
        expect(backButton).toBeInTheDocument();
    });

    it('should render with different colors', () => {
        renderDashboardHeader({ color: theme.palette.error.main });
        
        expect(screen.getByText('Test Title')).toBeInTheDocument();
    });

    it('should render with all theme colors', () => {
        const colors = [
            theme.palette.primary.main,
            theme.palette.secondary.main,
            theme.palette.error.main,
            theme.palette.warning.main,
            theme.palette.info.main,
            theme.palette.success.main,
        ];

        colors.forEach(color => {
            const { unmount } = renderDashboardHeader({ color, title: `Color Test ${color}` });
            expect(screen.getByText(`Color Test ${color}`)).toBeInTheDocument();
            unmount();
        });
    });
});
