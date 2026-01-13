import { putWithAuth } from './src/lib/fetchWithAuth';
import { getApiUrl } from './src/lib/apiConfig';

async function resetAllVehicles() {
    console.log('🔄 Réinitialisation de tous les véhicules...');

    try {
        // Récupérer tous les véhicules
        const response = await fetch(getApiUrl('/api/vehicles'));
        const vehicles = await response.json();

        console.log(`📊 ${vehicles.length} véhicules trouvés`);

        // Réinitialiser chaque véhicule à CASERNE
        let resetCount = 0;
        for (const vehicle of vehicles) {
            try {
                await putWithAuth(
                    getApiUrl(`/api/vehicles/${vehicle.id}/state`),
                    {
                        status: 'CASERNE',
                        availability: true
                    }
                );
                console.log(`✅ Véhicule ${vehicle.id} (${vehicle.radioName}) → CASERNE`);
                resetCount++;
            } catch (err) {
                console.error(`❌ Erreur véhicule ${vehicle.id}:`, err);
            }
        }

        console.log(`\n🎉 ${resetCount}/${vehicles.length} véhicules réinitialisés à CASERNE !`);
    } catch (error) {
        console.error('❌ Erreur lors de la réinitialisation:', error);
    }
}

// Exécuter
resetAllVehicles();
