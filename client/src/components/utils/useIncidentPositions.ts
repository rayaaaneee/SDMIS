import { useCallback } from "react";
import { putWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";

export interface IncidentPosition {
    incidentId: number;
    latitude: number;
    longitude: number;
    timestamp?: string;
}

export function useIncidentPositions() {
    
    const updateIncidentPosition = useCallback(async (
        incidentId: number, 
        latitude: number, 
        longitude: number
    ): Promise<void> => {
        try {
            console.log(`🚨 Mise à jour position incident ${incidentId}:`, { latitude, longitude });
            
            // Utiliser l'endpoint de mise à jour des coordonnées
            await putWithAuth(
                getApiUrl(`/api/incidents/${incidentId}/coordinates`), 
                { latitude, longitude }
            );
            
            console.log('✅ Position incident mise à jour avec succès');
        } catch (error) {
            console.error('❌ Erreur mise à jour position incident:', error);
            throw error;
        }
    }, []);

    return {
        updateIncidentPosition,
    };
}