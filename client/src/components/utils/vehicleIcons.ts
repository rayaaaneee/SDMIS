// Utilitaires pour les icônes de véhicules

export const buildVehicleIcon = (
    iconUrl: string,
    size: { width: number; height: number } = { width: 32, height: 32 }
): google.maps.Icon => ({
    url: iconUrl,
    scaledSize: new google.maps.Size(size.width, size.height),
    anchor: new google.maps.Point(size.width / 2, size.height / 2),
});

export const getVehicleIconUrl = (vehicleType: string, isAvailable: boolean = true): string => {
    const baseColor = isAvailable ? '' : '_gray';
    
    switch (vehicleType?.toUpperCase()) {
        case 'FOURGON-POMPE-TONNE':
        case 'FPT':
            return `https://maps.google.com/mapfiles/ms/icons/red${baseColor}-dot.png`;
        
        case 'ECHELLE-PIVOTANTE-AUTO':
        case 'EPA':
            return `https://maps.google.com/mapfiles/ms/icons/orange${baseColor}-dot.png`;
        
        case 'VSAV':
        case 'AMBULANCE':
            return `https://maps.google.com/mapfiles/ms/icons/green${baseColor}-dot.png`;
        
        case 'CAMION-CITERNE-FEUX':
        case 'CCF':
            return `https://maps.google.com/mapfiles/ms/icons/blue${baseColor}-dot.png`;
        
        default:
            return `https://maps.google.com/mapfiles/ms/icons/yellow${baseColor}-dot.png`;
    }
};

export const getVehicleTypeLabel = (vehicleType: string): string => {
    switch (vehicleType?.toUpperCase()) {
        case 'FOURGON-POMPE-TONNE':
        case 'FPT':
            return '🚒 Fourgon Pompe Tonne';
        
        case 'ECHELLE-PIVOTANTE-AUTO':
        case 'EPA':
            return '🪜 Échelle Pivotante Auto';
        
        case 'VSAV':
        case 'AMBULANCE':
            return '🚑 Véhicule de Secours';
        
        case 'CAMION-CITERNE-FEUX':
        case 'CCF':
            return '🚛 Camion Citerne Feux';
        
        default:
            return '🚐 Véhicule';
    }
};

export const getVehicleStatusColor = (status: string, available: boolean): string => {
    if (!available) return '#9E9E9E'; // Gris pour indisponible
    
    switch (status?.toUpperCase()) {
        case 'CASERNE':
            return '#4CAF50'; // Vert pour en caserne
        case 'EN_ROUTE':
            return '#FF9800'; // Orange pour en route
        case 'SUR_INTERVENTION':
            return '#F44336'; // Rouge pour en intervention
        case 'MAINTENANCE':
            return '#9E9E9E'; // Gris pour maintenance
        default:
            return '#2196F3'; // Bleu par défaut
    }
};