import React, { useCallback, useMemo, useRef, useState, type FC } from "react";
import { GoogleMap, LoadScript, Marker, TrafficLayer, Autocomplete, OverlayView } from "@react-google-maps/api";
import { IoMdClose } from "react-icons/io";

import IncidentsSidebar from "./incidents-sidebar";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";
import buildingFire from "@/assets/icons/building_3433446.png";

import { useIncidents } from "./utils/useIncidents";
import { useCasernes } from "./utils/useCasernes";
import { buildIcon, normalizeType } from "./utils/mapIcons";

const containerStyle: React.CSSProperties = { width: "100%", height: "100vh" };
// Memoize libraries array to avoid LoadScript recreation
const mapLibraries: ("places")[] = ["places"];

const MapView: FC = () => {
    const mapRef = useRef<google.maps.Map | null>(null);
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const autocompleteInputRef = useRef<HTMLInputElement | null>(null);
    const { showModal } = useModal();

    const initialCenter = useMemo(
        () => ({
            name: Lyon.formatted_address,
            lat: Lyon.geometry.location.lat,
            lng: Lyon.geometry.location.lng,
            zoom: 12,
        }),
        []
    );

    const [markerPosition, setMarkerPosition] = useState(initialCenter);
    const [place, setPlace] = useState<google.maps.places.PlaceResult | null>(null);

    const { activeIncidents, historyIncidents } = useIncidents();
    const { casernes } = useCasernes();

    const [incidentIconMap, setIncidentIconMap] = useState<Map<string, google.maps.Icon> | null>(null);
    const [stationIcon, setStationIcon] = useState<google.maps.Icon | null>(null);
    const [showTraffic, setShowTraffic] = useState(false);
    const [mapType, setMapType] = useState<"roadmap" | "satellite" | "hybrid" | "terrain">("terrain");

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

    const onLoadMap = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        map.setMapTypeId("terrain");
        map.setOptions({
            mapTypeControl: false,
            streetViewControl: true,
            zoomControl: true,
            fullscreenControl: true,
            styles: [
                { featureType: "poi", elementType: "all", stylers: [{ visibility: "off" }] },
                { featureType: "transit", elementType: "all", stylers: [{ visibility: "off" }] },
            ],
        });

        // Build icons after map (and google API) is available
        const m = new globalThis.Map<string, google.maps.Icon>();
        m.set("fire", buildIcon(fire));
        m.set("building_fire", buildIcon(buildingFire));
        m.set("building fire", buildIcon(buildingFire));
        m.set("", buildIcon(fire)); // default for empty/null type
        m.set("default", buildIcon(fire));
        setIncidentIconMap(m);
        setStationIcon(buildIcon(station));
    }, []);

    const onLoadAutocomplete = useCallback((ac: google.maps.places.Autocomplete) => {
        ac.setFields([
            "name",
            "formatted_address",
            "geometry",
            "icon_mask_base_uri",
            "icon_background_color",
            "types",
            "rating",
            "user_ratings_total",
            "opening_hours",
            "formatted_phone_number",
            "website",
            "price_level",
            "business_status",
            "photos",
        ]);
        autocompleteRef.current = ac;
    }, []);

    const onPlaceChanged = useCallback(() => {
        const ac = autocompleteRef.current;
        const map = mapRef.current;
        if (!ac || !map) return;

        const p = ac.getPlace();
        if (!p?.geometry?.location) {
            showModal("Erreur de recherche", "Aucun détail disponible pour cette entrée.");
            setMarkerPosition(initialCenter);
            return;
        }

        const location = p.geometry.location;
        if (p.geometry.viewport) map.fitBounds(p.geometry.viewport);
        else map.setCenter({ lat: location.lat(), lng: location.lng() });

        setMarkerPosition({ lat: location.lat(), lng: location.lng(), zoom: 17, name: p.name || "" });
        setPlace(p);
    }, [showModal, initialCenter]);

    const handleSelectIncident = useCallback((inc: any) => {
        if (inc.latitude == null || inc.longitude == null) return;
        mapRef.current?.setCenter({ lat: inc.latitude, lng: inc.longitude });
        mapRef.current?.setZoom(17);
    }, []);

    const handleMapTypeChange = useCallback((type: "roadmap" | "satellite" | "hybrid" | "terrain") => {
        setMapType(type);
        mapRef.current?.setMapTypeId(type);
    }, []);

    return (
        <LoadScript googleMapsApiKey={apiKey} libraries={mapLibraries}>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={{ lat: markerPosition.lat, lng: markerPosition.lng }}
                zoom={markerPosition.zoom}
                onLoad={onLoadMap}
            >
                <form onSubmit={(e) => e.preventDefault()} className="absolute top-4 left-4 z-10 w-[300px] bg-blue-200">
                    <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
                        <input
                            defaultValue={markerPosition.name}
                            ref={autocompleteInputRef}
                            className="w-full bg-blue-300 text-black placeholder:text-gray-600 h-[40px] px-5 py-6 outline-none rounded-md box-border"
                            type="text"
                            placeholder="Search a place..."
                        />
                    </Autocomplete>
                </form>

                {/* Map Controls - Row with Map Type and Traffic */}
                <div className="absolute top-4 right-[10px] z-10 flex gap-2">
                    {/* Map Type Selector */}
                    <div className="flex bg-white rounded-md shadow-md border border-gray-300 overflow-hidden">
                        <button
                            onClick={() => handleMapTypeChange("roadmap")}
                            className={`px-3 py-1.5 text-sm font-medium transition-all duration-200 ${mapType === "roadmap"
                                ? "bg-blue-500 text-white"
                                : "bg-white text-gray-700 hover:bg-gray-100"
                                }`}
                        >
                            🗺️ Plan
                        </button>
                        <button
                            onClick={() => handleMapTypeChange("hybrid")}
                            className={`px-3 py-1.5 text-sm font-medium transition-all duration-200 border-l border-gray-300 ${mapType === "hybrid"
                                ? "bg-blue-500 text-white"
                                : "bg-white text-gray-700 hover:bg-gray-100"
                                }`}
                        >
                            🛰️ Satellite
                        </button>
                        <button
                            onClick={() => handleMapTypeChange("terrain")}
                            className={`px-3 py-1.5 text-sm font-medium transition-all duration-200 border-l border-gray-300 ${mapType === "terrain"
                                ? "bg-blue-500 text-white"
                                : "bg-white text-gray-700 hover:bg-gray-100"
                                }`}
                        >
                            ⛰️ Relief
                        </button>
                    </div>

                    {/* Traffic Toggle Button */}
                    <button
                        onClick={() => setShowTraffic(!showTraffic)}
                        className={`px-3 py-1.5 rounded-md shadow-md text-sm font-medium transition-all duration-200 ${showTraffic
                            ? "bg-red-500 hover:bg-red-600 text-white"
                            : "bg-white hover:bg-gray-100 text-gray-700 border border-gray-300"
                            }`}
                    >
                        {showTraffic ? "🚦 Trafic" : "🚗 Trafic"}
                    </button>
                </div>

                {/* Casernes de pompiers */}
                {casernes.map((caserne: any) =>
                    caserne.latitude != null && caserne.longitude != null ? (
                        <Marker
                            key={caserne.id ?? `${caserne.latitude}-${caserne.longitude}`}
                            position={{ lat: caserne.latitude, lng: caserne.longitude }}
                            icon={stationIcon || undefined}
                            title={caserne.nom || "Caserne"}
                        />
                    ) : null
                )}

                {/* Active incidents */}
                {activeIncidents.map((inc: any) =>
                    inc.latitude != null && inc.longitude != null ? (
                        <Marker
                            key={inc.id ?? `${inc.latitude}-${inc.longitude}`}
                            position={{ lat: inc.latitude, lng: inc.longitude }}
                            icon={incidentIconMap?.get(normalizeType(inc.type)) || undefined}
                        />
                    ) : null
                )}

                {/* Place overlay */}
                {place && (
                    <OverlayView position={markerPosition} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
                        <div className="relative cursor-auto bg-blue-200 w-[320px] max-h-[500px] overflow-y-auto p-4 rounded-lg shadow-lg text-black flex flex-col gap-3">
                            <IoMdClose
                                className="absolute top-3 right-3 cursor-pointer text-2xl font-bold text-gray-500 hover:text-gray-700"
                                onClick={() => setPlace(null)}
                            />
                            {/* ...keep your existing overlay markup here... */}
                        </div>
                    </OverlayView>
                )}

                {showTraffic && <TrafficLayer />}

                <IncidentsSidebar
                    activeIncidents={activeIncidents}
                    historyIncidents={historyIncidents}
                    onSelect={handleSelectIncident}
                />
            </GoogleMap>
        </LoadScript>
    );
};

export default MapView;
