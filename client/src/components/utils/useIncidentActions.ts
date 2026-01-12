import { useCallback } from "react";
import { deleteWithAuth, putWithAuth } from "@/lib/fetchWithAuth";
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

    const updateIncidentStatus = useCallback(async (incidentId: number, status: string): Promise<void> => {
        try {
            console.log(`📝 Mise à jour statut incident ${incidentId} -> ${status}...`);
            
            // D'abord récupérer l'incident complet pour préserver toutes les données
            const response = await fetch(getApiUrl(`/api/incidents/${incidentId}`));
            if (!response.ok) {
                throw new Error(`Erreur lors de la récupération de l'incident: ${response.status}`);
            }
            const currentIncident = await response.json();
            
            console.log('📝 Incident actuel:', currentIncident);
            
            // Mettre à jour seulement le statut en préservant tout le reste, notamment les coordonnées
            const updatedIncident = {
                ...currentIncident,
                status: status,
                // S'assurer que les coordonnées sont préservées
                latitude: currentIncident.latitude,
                longitude: currentIncident.longitude
            };
            
            console.log('📝 Incident mis à jour:', updatedIncident);
            
            await putWithAuth(getApiUrl(`/api/incidents/${incidentId}`), updatedIncident);
            
            console.log('✅ Statut incident mis à jour avec succès');
        } catch (error) {
            console.error('❌ Erreur mise à jour statut incident:', error);
            throw error;
        }
    }, []);

    return {
        deleteIncident,
        updateIncidentStatus,
    };
}