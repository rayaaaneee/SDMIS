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

/**
 * Creates a car icon that rotates based on heading/direction
 * @param heading - Direction in degrees (0 = North, 90 = East, 180 = South, 270 = West)
 * @param color - Color of the vehicle (default: red for fire trucks)
 */
export function createCarIcon(heading: number = 0, color: string = '#FF0000'): google.maps.Icon {
    const size = 32;

    // Simple car SVG pointing upward (North), will be rotated
    const carSvg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
            <g transform="rotate(${heading} ${size / 2} ${size / 2})">
                <rect x="${size / 2 - 5}" y="${size / 2 - 8}" width="10" height="16" fill="${color}" stroke="#000" stroke-width="1" rx="2"/>
                <rect x="${size / 2 - 4}" y="${size / 2 - 4}" width="8" height="8" fill="${color}" stroke="#000" stroke-width="1" rx="1"/>
                <rect x="${size / 2 - 3}" y="${size / 2 - 10}" width="6" height="2" fill="#FFF" rx="1"/>
                <circle cx="${size / 2 - 5}" cy="${size / 2 - 6}" r="2" fill="#333"/>
                <circle cx="${size / 2 + 5}" cy="${size / 2 - 6}" r="2" fill="#333"/>
                <circle cx="${size / 2 - 5}" cy="${size / 2 + 6}" r="2" fill="#333"/>
                <circle cx="${size / 2 + 5}" cy="${size / 2 + 6}" r="2" fill="#333"/>
            </g>
        </svg>
    `;

    const url = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(carSvg);

    return {
        url,
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(size / 2, size / 2),
    };
}

/**
 * Get vehicle color based on type
 */
export function getVehicleColor(type?: string): string {
    const t = (type ?? "").toLowerCase();

    if (t.includes("ambulance") || t.includes("vsav")) return "#4CAF50"; // Vert ambulance
    if (t.includes("police")) return "#2196F3"; // Bleu police  
    if (t.includes("fpt") || t.includes("fourgon")) return "#F44336"; // Rouge pompier
    if (t.includes("epa") || t.includes("echelle")) return "#FF9800"; // Orange échelle
    if (t.includes("ccf") || t.includes("citerne")) return "#2196F3"; // Bleu citerne

    return "#F44336"; // Rouge par défaut (pompier)
}
