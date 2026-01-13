import { fetchWithAuth } from "@/lib/api";
import { getApiUrl } from "@/lib/apiConfig";

/**
 * User API service for managing user profile
 */

export interface UserProfile {
    username: string;
    email: string | null;
    name: string | null;
    firstName: string | null;
    lastName: string | null;
    profilePictureUrl?: string | null;
    roles: string[];
    createdAt: number | null;
}

export interface UpdateProfileRequest {
    firstName?: string;
    lastName?: string;
    email?: string;
}

/**
 * Fetch the current user's profile from the backend
 */
export const getUserProfile = async (): Promise<UserProfile> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/profile"));
    
    if (!response.ok) {
        throw new Error(`Failed to fetch user profile: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Update the current user's profile
 */
export const updateUserProfile = async (data: UpdateProfileRequest): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/profile"), {
        method: "PUT",
        body: JSON.stringify(data),
    });
    
    if (!response.ok) {
        throw new Error(`Failed to update user profile: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Change user password
 */
export const changePassword = async (currentPassword: string, newPassword: string): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/change-password"), {
        method: "POST",
        body: JSON.stringify({
            currentPassword,
            newPassword
        }),
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || `Failed to change password: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Enable 2FA and get QR code
 */
export interface Enable2FAResponse {
    qrCode: string;
    secret: string;
    message: string;
}

export const enable2FA = async (): Promise<Enable2FAResponse> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/2fa/enable"), {
        method: "POST",
    });
    
    if (!response.ok) {
        throw new Error(`Failed to enable 2FA: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Verify 2FA code
 */
export const verify2FA = async (code: string): Promise<{ 
    success: string; 
    message: string;
    recoveryCodes?: string[];
}> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/2fa/verify"), {
        method: "POST",
        body: JSON.stringify({ code }),
    });
    
    if (!response.ok) {
        throw new Error(`Failed to verify 2FA code: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Disable 2FA
 */
export const disable2FA = async (): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/2fa/disable"), {
        method: "POST",
    });
    
    if (!response.ok) {
        throw new Error(`Failed to disable 2FA: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Get 2FA status
 */
export const get2FAStatus = async (): Promise<{ enabled: boolean }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/2fa/status"));
    
    if (!response.ok) {
        throw new Error(`Failed to get 2FA status: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Upload profile picture
 */
export const uploadProfilePicture = async (imageBlob: Blob): Promise<{ message: string; imageUrl: string }> => {
    const formData = new FormData();
    formData.append("profilePicture", imageBlob, "profile.jpg");
    
    const response = await fetchWithAuth(getApiUrl("/api/user/profile-picture"), {
        method: "POST",
        body: formData,
        headers: {
            // Don't set Content-Type - let browser set it with boundary for multipart/form-data
        },
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || `Failed to upload profile picture: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Delete user's profile picture
 */
export const deleteProfilePicture = async (): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/profile-picture"), {
        method: "DELETE",
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || `Failed to delete profile picture: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Fetch profile picture with authentication and return blob URL
 * This allows displaying images that require authentication
 */
export const getProfilePictureBlobUrl = async (username: string): Promise<string> => {
    const response = await fetchWithAuth(getApiUrl(`/api/user/profile-picture/${username}`));
    
    if (!response.ok) {
        throw new Error(`Failed to fetch profile picture: ${response.statusText}`);
    }
    
    const blob = await response.blob();
    return URL.createObjectURL(blob);
};

/**
 * Update user's own barracks assignment
 */
export const updateMyBarracks = async (barracksId: number | null): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/barracks"), {
        method: "PUT",
        body: JSON.stringify({ barracksId }),
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || `Failed to update barracks: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Get current user's barracks
 */
export const getMyBarracks = async (): Promise<{ id: number; name: string } | null> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/barracks"));
    
    if (!response.ok) {
        if (response.status === 404) {
            return null;
        }
        throw new Error(`Failed to get barracks: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Update user's own vehicle assignment
 */
export const updateMyVehicle = async (vehicleId: number | null): Promise<{ message: string }> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/vehicle"), {
        method: "PUT",
        body: JSON.stringify({ vehicleId }),
    });
    
    if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: response.statusText }));
        throw new Error(errorData.message || `Failed to update vehicle: ${response.statusText}`);
    }
    
    return await response.json();
};

/**
 * Get current user's vehicle
 */
export const getMyVehicle = async (): Promise<{ id: number; licensePlate: string } | null> => {
    const response = await fetchWithAuth(getApiUrl("/api/user/vehicle"));
    
    if (!response.ok) {
        if (response.status === 404) {
            return null;
        }
        throw new Error(`Failed to get vehicle: ${response.statusText}`);
    }
    
    return await response.json();
};
