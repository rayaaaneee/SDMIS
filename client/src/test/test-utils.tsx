import { render } from '@testing-library/react';
import React from 'react';

// Test utilities for component testing
export const renderWithProviders = (ui: React.ReactElement) => {
    return render(ui);
};

// Re-export selected testing library utilities as named exports (avoid export *)
export { render as rtlRender } from '@testing-library/react';
export { default as userEvent } from '@testing-library/user-event';
