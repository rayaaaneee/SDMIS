// src/lib/fetchWithAuth.ts
import keycloak, { updateToken } from "@/auth/keycloak";

export const fetchWithAuth = async (
    url: string,
    options: RequestInit = {}
): Promise<Response> => {
    // Attend que Keycloak ait un token, et rafraîchit si nécessaire
    await updateToken(30);

    const token = keycloak.token;
    if (!token) {
        throw new Error("No authentication token available");
    }

    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${token}`);
    headers.set("Accept", "application/json");

    // Set JSON content type if body is present and not already set
    if (options.body != null && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }

    const doFetch = () =>
        fetch(url, {
            ...options,
            headers,
            // ⚠️ Mets "include" uniquement si ton API utilise des cookies.
            // credentials: "include",
        });

    let res = await doFetch();

    if (res.status === 401) {
        console.warn("[fetchWithAuth] 401 on", url, {
            hasToken: Boolean(keycloak.token),
            tokenHead: keycloak.token?.slice(0, 15) + "...",
        });

        // force refresh once
        const refreshed = await updateToken(-1);
        if (refreshed && keycloak.token) {
            headers.set("Authorization", `Bearer ${keycloak.token}`);
            res = await doFetch();
        }
    }

    return res;
};

export const getWithAuth = async <T>(url: string): Promise<T> => {
    const res = await fetchWithAuth(url, { method: "GET" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};

export const postWithAuth = async <T>(url: string, data: unknown): Promise<T> => {
    const res = await fetchWithAuth(url, {
        method: "POST",
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};

export const putWithAuth = async <T>(url: string, data: unknown): Promise<T> => {
    const res = await fetchWithAuth(url, {
        method: "PUT",
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};

export const deleteWithAuth = async <T>(url: string): Promise<T> => {
    const res = await fetchWithAuth(url, { method: "DELETE" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
};
