import keycloak, { updateToken } from "@/auth/keycloak";

/**
 * Interceptor for API calls with automatic token refresh
 * Use this for all authenticated API requests
 */
export const fetchWithAuth = async (url: string, options: RequestInit = {}): Promise<Response> => {
    // Ensure token is valid (refresh if needed)
    await updateToken(30); // Refresh if token expires in less than 30 seconds

    // Get the token
    const token = keycloak.token;

    if (!token) {
        throw new Error("No authentication token available");
    }

    // Add Authorization header
    const headers = {
        ...options.headers,
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
    };

    // Make the request
    const response = await fetch(url, {
        ...options,
        headers,
    });

    // If unauthorized, try to refresh token once more
    if (response.status === 401) {
        console.warn("Unauthorized response, attempting token refresh...");
        
        const refreshed = await updateToken(-1); // Force refresh
        
        if (refreshed && keycloak.token) {
            // Retry the request with new token
            headers['Authorization'] = `Bearer ${keycloak.token}`;
            return fetch(url, { ...options, headers });
        } else {
            // Token refresh failed, redirect to login
            console.error("Token refresh failed, redirecting to login");
            keycloak.login();
            throw new Error("Authentication failed");
        }
    }

    return response;
};

/**
 * Helper for GET requests
 */
export const getWithAuth = async <T>(url: string): Promise<T> => {
    const response = await fetchWithAuth(url, { method: 'GET' });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
};

/**
 * Helper for POST requests
 */
export const postWithAuth = async <T>(url: string, data: unknown): Promise<T> => {
    const response = await fetchWithAuth(url, {
        method: 'POST',
        body: JSON.stringify(data),
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
};

/**
 * Helper for PUT requests
 */
export const putWithAuth = async <T>(url: string, data: unknown): Promise<T> => {
    const response = await fetchWithAuth(url, {
        method: 'PUT',
        body: JSON.stringify(data),
    });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
};

/**
 * Helper for DELETE requests
 */
export const deleteWithAuth = async <T>(url: string): Promise<T> => {
    const response = await fetchWithAuth(url, { method: 'DELETE' });
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return response.json();
};
