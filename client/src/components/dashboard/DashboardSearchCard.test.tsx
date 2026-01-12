import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DashboardSearchCard, type TabItem } from '@/components/dashboard/DashboardSearchCard';

describe('DashboardSearchCard', () => {
    const defaultProps = {
        searchQuery: '',
        onSearchChange: vi.fn(),
        searchPlaceholder: 'Search...',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render search input with placeholder', () => {
        render(<DashboardSearchCard {...defaultProps} />);
        
        const searchInput = screen.getByPlaceholderText('Search...');
        expect(searchInput).toBeInTheDocument();
    });

    it('should display current search query', () => {
        render(<DashboardSearchCard {...defaultProps} searchQuery="test query" />);
        
        const searchInput = screen.getByPlaceholderText('Search...') as HTMLInputElement;
        expect(searchInput.value).toBe('test query');
    });

    it('should call onSearchChange when typing', async () => {
        const onSearchChange = vi.fn();
        render(
            <DashboardSearchCard
                {...defaultProps}
                onSearchChange={onSearchChange}
            />
        );
        
        const searchInput = screen.getByPlaceholderText('Search...');
        fireEvent.change(searchInput, { target: { value: 'new search' } });
        
        expect(onSearchChange).toHaveBeenCalledWith('new search');
    });

    it('should render tabs when provided', () => {
        const tabs: TabItem[] = [
            { label: 'All', count: 10 },
            { label: 'Active', count: 5 },
            { label: 'Inactive', count: 5 },
        ];
        const onTabChange = vi.fn();

        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={tabs}
                tabValue={0}
                onTabChange={onTabChange}
            />
        );
        
        expect(screen.getByText('All (10)')).toBeInTheDocument();
        expect(screen.getByText('Active (5)')).toBeInTheDocument();
        expect(screen.getByText('Inactive (5)')).toBeInTheDocument();
    });

    it('should render tabs without count', () => {
        const tabs: TabItem[] = [
            { label: 'Tab 1' },
            { label: 'Tab 2' },
        ];
        const onTabChange = vi.fn();

        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={tabs}
                onTabChange={onTabChange}
            />
        );
        
        expect(screen.getByText('Tab 1')).toBeInTheDocument();
        expect(screen.getByText('Tab 2')).toBeInTheDocument();
    });

    it('should call onTabChange when tab is clicked', async () => {
        const tabs: TabItem[] = [
            { label: 'Tab 1' },
            { label: 'Tab 2' },
        ];
        const onTabChange = vi.fn();

        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={tabs}
                tabValue={0}
                onTabChange={onTabChange}
            />
        );
        
        const tab2 = screen.getByText('Tab 2');
        fireEvent.click(tab2);
        
        expect(onTabChange).toHaveBeenCalledWith(1);
    });

    it('should not render tabs when tabs array is empty', () => {
        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={[]}
                onTabChange={vi.fn()}
            />
        );
        
        // Tabs should not be rendered
        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    });

    it('should not render tabs when onTabChange is not provided', () => {
        const tabs: TabItem[] = [{ label: 'Tab 1' }];

        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={tabs}
            />
        );
        
        // Tabs should not be rendered without onTabChange
        expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
    });

    it('should render children when provided', () => {
        render(
            <DashboardSearchCard {...defaultProps}>
                <div data-testid="child-content">Child Content</div>
            </DashboardSearchCard>
        );
        
        expect(screen.getByTestId('child-content')).toBeInTheDocument();
        expect(screen.getByText('Child Content')).toBeInTheDocument();
    });

    it('should use default tabValue of 0', () => {
        const tabs: TabItem[] = [
            { label: 'Tab 1' },
            { label: 'Tab 2' },
        ];
        const onTabChange = vi.fn();

        render(
            <DashboardSearchCard
                {...defaultProps}
                tabs={tabs}
                onTabChange={onTabChange}
            />
        );
        
        // The first tab should be selected by default
        const tabs_elements = screen.getAllByRole('tab');
        expect(tabs_elements[0]).toHaveAttribute('aria-selected', 'true');
    });
});
