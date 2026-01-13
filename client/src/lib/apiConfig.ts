/**
 * Centralized API URL configuration
 * 
 * URL Convention:
 * - VITE_API_BASE_URL should be the domain only (e.g., https://domain)
 * - This module adds the /api prefix automatically
 * - getApiUrl("/vehicles") => "/api/vehicles" (relative) or "https://domain/api/vehicles" (absolute)
 * 
 * This ensures:
 * - No double /api/api paths
 * - Consistent URL construction
 * - Works with reverse proxy (Caddy) routing
 */

import { API_BASE_URL } from "./environment";

// Re-export for backwards compatibility
export { API_BASE_URL };

/**
 * Normalize a path to ensure it starts with / and doesn't have double slashes
 */
const normalizePath = (path: string): string => {
    if (!path) return "";
    // Ensure starts with /
    const withSlash = path.startsWith("/") ? path : `/${path}`;
    // Remove double slashes (except in protocol)
    return withSlash.replace(/([^:])(\/\/+)/g, "$1/");
};

/**
 * Remove trailing slash from a string
 */
const removeTrailingSlash = (str: string): string => {
    if (!str) return "";
    return str.endsWith("/") ? str.slice(0, -1) : str;
};

/**
 * Build a full API URL from a path.
 * 
 * @param path - The API endpoint path (e.g., "/vehicles" or "vehicles")
 * @returns Full URL (e.g., "/api/vehicles" or "https://domain/api/vehicles")
 * 
 * @example
 * // With VITE_API_BASE_URL=""
 * getApiUrl("/vehicles") // => "/api/vehicles"
 * getApiUrl("vehicles")  // => "/api/vehicles"
 * 
 * @example
 * // With VITE_API_BASE_URL="https://example.com"
 * getApiUrl("/vehicles") // => "https://example.com/api/vehicles"
 */
export const getApiUrl = (path: string): string => {
    // Normalize the input path
    const cleanPath = normalizePath(path);

    // Check if path already includes /api prefix to avoid duplication
    const hasApiPrefix = cleanPath.startsWith("/api/") || cleanPath === "/api";
    const apiPath = hasApiPrefix ? cleanPath : `/api${cleanPath}`;

    // If no base URL configured, use relative paths (same host via reverse proxy)
    if (!API_BASE_URL) {
        return apiPath;
    }

    // Build absolute URL
    const base = removeTrailingSlash(API_BASE_URL);
    return `${base}${apiPath}`;
};

/**
 * Get the base URL for API calls (for debugging/logging)
 */
export const getApiBaseUrl = (): string => {
    return API_BASE_URL || window.location.origin;
};
