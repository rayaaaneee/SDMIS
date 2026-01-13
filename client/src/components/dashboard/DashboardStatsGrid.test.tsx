import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { DashboardStatsGrid, type StatItem } from '@/components/dashboard/DashboardStatsGrid';

describe('DashboardStatsGrid', () => {
    const defaultStats: StatItem[] = [
        { label: 'Total', value: 100, color: '#1976d2' },
        { label: 'Active', value: 75, color: '#2e7d32' },
        { label: 'Inactive', value: 25, color: '#d32f2f' },
    ];

    it('should render all stat items', () => {
        render(<DashboardStatsGrid stats={defaultStats} />);
        
        expect(screen.getByText('Total')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('Inactive')).toBeInTheDocument();
    });

    it('should render stat values', () => {
        render(<DashboardStatsGrid stats={defaultStats} />);
        
        expect(screen.getByText('100')).toBeInTheDocument();
        expect(screen.getByText('75')).toBeInTheDocument();
        expect(screen.getByText('25')).toBeInTheDocument();
    });

    it('should handle string values', () => {
        const statsWithStrings: StatItem[] = [
            { label: 'Status', value: 'Active', color: '#1976d2' },
        ];
        
        render(<DashboardStatsGrid stats={statsWithStrings} />);
        
        expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('should render empty grid when no stats provided', () => {
        render(<DashboardStatsGrid stats={[]} />);
        
        // Should render without errors
        expect(screen.queryByText('Total')).not.toBeInTheDocument();
    });

    it('should render single stat item', () => {
        const singleStat: StatItem[] = [
            { label: 'Single', value: 42, color: '#1976d2' },
        ];
        
        render(<DashboardStatsGrid stats={singleStat} />);
        
        expect(screen.getByText('Single')).toBeInTheDocument();
        expect(screen.getByText('42')).toBeInTheDocument();
    });

    it('should handle large numbers', () => {
        const largeStat: StatItem[] = [
            { label: 'Large', value: 1000000, color: '#1976d2' },
        ];
        
        render(<DashboardStatsGrid stats={largeStat} />);
        
        expect(screen.getByText('1000000')).toBeInTheDocument();
    });

    it('should handle zero values', () => {
        const zeroStat: StatItem[] = [
            { label: 'Zero', value: 0, color: '#1976d2' },
        ];
        
        render(<DashboardStatsGrid stats={zeroStat} />);
        
        expect(screen.getByText('Zero')).toBeInTheDocument();
        expect(screen.getByText('0')).toBeInTheDocument();
    });
});
