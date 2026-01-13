import station from "@/assets/icons/station.svg";

/**
 * Get emoji for incident type - EXACT match with CreateIncidentDialog
 * Lines 31-37 of CreateIncidentDialog.tsx
 */
export function getIncidentEmoji(type?: string): string {
    const t = (type ?? "").toLowerCase().trim();

    // Match exactly with CreateIncidentDialog incidentTypes
    if (t === "fire" || t.includes("incendie")) return "🔥";  // { value: 'fire', label: '🔥 Incendie' }
    if (t === "building_fire" || t.includes("immeuble") || t.includes("feu d'immeuble")) return "🏢";  // { value: 'building_fire', label: '🏢 Feu d\'immeuble' }
    if (t === "malaise") return "🤒";  // { value: 'malaise', label: '🤒 Malaise' }
    if (t === "medical_emergency" || (t.includes("urgence") && t.includes("médicale"))) return "🚑";  // { value: 'medical_emergency', label: '🚑 Urgence médicale' }
    if (t === "car_accident" || (t.includes("accident") && t.includes("route"))) return "🚗";  // { value: 'car_accident', label: '🚗 Accident de la route' }
    if (t === "rescue" || t.includes("sauvetage")) return "🆘";  // { value: 'rescue', label: '🆘 Sauvetage' }
    if (t === "hazmat" || t.includes("matières") || t.includes("dangereuses")) return "☢️";  // { value: 'hazmat', label: '☢️ Matières dangereuses' }

    // Default
    return "🔥";
}

/**
 * Creates a Google Maps icon from an emoji
 */
export function createEmojiIcon(emoji: string, size: number = 28): google.maps.Icon {
    // Create SVG with emoji
    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
            <text x="50%" y="50%" font-size="${size * 0.8}" text-anchor="middle" dominant-baseline="central">
                ${emoji}
            </text>
        </svg>
    `;

    const url = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);

    return {
        url,
        scaledSize: new google.maps.Size(size, size),
        anchor: new google.maps.Point(size / 2, size / 2),
    };
}

/**
 * Builds a google.maps.Icon with standard sizing and anchor
 */
export const buildIcon = (url: string): google.maps.Icon => ({
    url,
    scaledSize: new google.maps.Size(32, 32),
    anchor: new google.maps.Point(16, 32),
});

export const normalizeType = (t?: string): string =>
    (t ?? "").toLowerCase().trim().replace(/\s+/g, "_");

export function getStationIconUrl() {
    return station;
}
