import { useCallback } from "react";
import { deleteWithAuth } from "@/lib/fetchWithAuth";
import { getApiUrl } from "@/lib/apiConfig";

export function useIncidentActions() {
    
    const deleteIncident = useCallback(async (incidentId: number): Promise<void> => {
        try {
            console.log(`🗑️ Suppression incident ${incidentId}...`);
            
            await deleteWithAuth(getApiUrl(`/api/incidents/${incidentId}`));
            
            console.log('✅ Incident supprimé avec succès');
        } catch (error) {
            console.error('❌ Erreur suppression incident:', error);
            throw error;
        }
    }, []);

    return {
        deleteIncident,
    };
}