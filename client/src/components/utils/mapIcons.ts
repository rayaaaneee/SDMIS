import fire from "@/assets/icons/fire.svg";
import buildingFire from "@/assets/icons/building_3433446.png";
import station from "@/assets/icons/station.svg";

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

export function getIncidentIconUrl(type?: string): string {
    const t = normalizeType(type);

    if (t === "building_fire" || t === "building fire") return buildingFire;
    if (t === "fire") return fire;

    return fire;
}

export function getStationIconUrl() {
    return station;
}
