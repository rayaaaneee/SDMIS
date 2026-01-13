import { render } from '@testing-library/react';
import React from 'react';

// Test utilities for component testing
export const renderWithProviders = (ui: React.ReactElement) => {
    return render(ui);
};

// Re-export testing library utilities
// eslint-disable-next-line react-refresh/only-export-components
export * from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
