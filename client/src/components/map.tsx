import React, {
    useCallback,
    useMemo,
    useRef,
    useState,
    type FC,
} from "react";
import {
    GoogleMap,
    Marker,
    TrafficLayer,
    Autocomplete,
    OverlayView,
    useJsApiLoader,
} from "@react-google-maps/api";
import { IoMdClose } from "react-icons/io";

import IncidentsSidebar, { type Incident } from "./incidents-sidebar";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";
import buildingFire from "@/assets/icons/building_3433446.png";

import { useIncidents } from "./utils/useIncidents";
import { useCasernes, type Caserne } from "./utils/useCasernes";
import { buildIcon, normalizeType } from "./utils/mapIcons";
import { InputAdornment, Paper, TextField } from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "100vh",
};

const libraries: (
    "places" | "drawing" | "geometry" | "visualization"
)[] = ["places"];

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
    const [place, setPlace] =
        useState<google.maps.places.PlaceResult | null>(null);

    const { activeIncidents, historyIncidents } = useIncidents();
    const { casernes } = useCasernes();

    const [incidentIconMap, setIncidentIconMap] =
        useState<Map<string, google.maps.Icon> | null>(null);
    const [stationIcon, setStationIcon] =
        useState<google.maps.Icon | null>(null);

    const [showTraffic, setShowTraffic] = useState(false);
    const [mapType, setMapType] =
        useState<"roadmap" | "satellite" | "hybrid" | "terrain">("terrain");

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

    const { isLoaded, loadError } = useJsApiLoader({
        id: "sdmis-google-map",
        googleMapsApiKey: apiKey,
        libraries,
    });

    const onLoadMap = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        map.setMapTypeId("terrain");
        map.setOptions({
            mapTypeControl: false,
            streetViewControl: true,
            zoomControl: true,
            fullscreenControl: true,
            styles: [
                {
                    featureType: "poi",
                    elementType: "all",
                    stylers: [{ visibility: "off" }],
                },
                {
                    featureType: "transit",
                    elementType: "all",
                    stylers: [{ visibility: "off" }],
                },
            ],
        });

        const icons = new Map<string, google.maps.Icon>();
        icons.set("fire", buildIcon(fire));
        icons.set("building_fire", buildIcon(buildingFire));
        icons.set("building fire", buildIcon(buildingFire));
        icons.set("", buildIcon(fire));
        icons.set("default", buildIcon(fire));

        setIncidentIconMap(icons);
        setStationIcon(buildIcon(station));
    }, []);

    const onUnmountMap = useCallback(() => {
        mapRef.current = null;
    }, []);

    const onLoadAutocomplete = useCallback(
        (ac: google.maps.places.Autocomplete) => {
            ac.setFields(["name", "formatted_address", "geometry"]);
            autocompleteRef.current = ac;
        },
        []
    );

    const onPlaceChanged = useCallback(() => {
        const ac = autocompleteRef.current;
        const map = mapRef.current;
        if (!ac || !map) return;

        const p = ac.getPlace();
        if (!p?.geometry?.location) {
            showModal(
                "Erreur de recherche",
                "Aucun détail disponible pour cette entrée."
            );
            setMarkerPosition(initialCenter);
            return;
        }

        const loc = p.geometry.location;
        if (p.geometry.viewport) {
            map.fitBounds(p.geometry.viewport);
        } else {
            map.setCenter({ lat: loc.lat(), lng: loc.lng() });
        }

        setMarkerPosition({
            lat: loc.lat(),
            lng: loc.lng(),
            zoom: 17,
            name: p.name || "",
        });
        setPlace(p);
    }, [initialCenter, showModal]);

    const handleSelectIncident = useCallback((inc: Incident) => {
        if (inc.latitude == null || inc.longitude == null) return;
        mapRef.current?.setCenter({
            lat: inc.latitude,
            lng: inc.longitude,
        });
        mapRef.current?.setZoom(17);
    }, []);

    const handleMapTypeChange = useCallback(
        (type: "roadmap" | "satellite" | "hybrid" | "terrain") => {
            setMapType(type);
            mapRef.current?.setMapTypeId(type);
        },
        []
    );

    if (loadError) return <div>Erreur de chargement Google Maps</div>;
    if (!isLoaded) return <div>Chargement de la carte…</div>;

    return (
        <GoogleMap
            mapContainerStyle={containerStyle}
            center={{ lat: markerPosition.lat, lng: markerPosition.lng }}
            zoom={markerPosition.zoom}
            onLoad={onLoadMap}
            onUnmount={onUnmountMap}
        >
            
            <Paper
                elevation={3}
                sx={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    zIndex: 10,
                    width: { xs: '90%', sm: 350 },
                    maxWidth: 400,
                }}
            >
                <form onSubmit={(e) => e.preventDefault()}>
                    <Autocomplete onLoad={onLoadAutocomplete} onPlaceChanged={onPlaceChanged}>
                        <TextField
                            defaultValue={markerPosition.name}
                            inputRef={autocompleteInputRef}
                            fullWidth
                            placeholder="Search a place..."
                            variant="outlined"
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <SearchIcon color="action" />
                                    </InputAdornment>
                                ),
                                sx: {
                                    bgcolor: 'background.paper',
                                    '& fieldset': {
                                        border: 'none',
                                    },
                                },
                            }}
                            sx={{
                                '& .MuiOutlinedInput-root': {
                                    borderRadius: 2,
                                },
                            }}
                        />
                    </Autocomplete>
                </form>
            </Paper>

            {/* Controls */}
            <div className="absolute top-4 right-4 z-10 flex gap-2">
                <div className="flex bg-white rounded-md shadow border overflow-hidden">
                    {[
                        ["roadmap", "🗺️ Plan"],
                        ["hybrid", "🛰️ Satellite"],
                        ["terrain", "⛰️ Relief"],
                    ].map(([type, label]) => (
                        <button
                            key={type}
                            onClick={() =>
                                handleMapTypeChange(
                                    type as typeof mapType
                                )
                            }
                            className={`px-3 py-1.5 text-sm ${mapType === type
                                ? "bg-blue-500 text-white"
                                : "hover:bg-gray-100"
                                }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <button
                    onClick={() => setShowTraffic((v) => !v)}
                    className={`px-3 py-1.5 rounded-md shadow text-sm ${showTraffic
                        ? "bg-red-500 text-white"
                        : "bg-white border"
                        }`}
                >
                    {showTraffic ? "🚦 Trafic" : "🚗 Trafic"}
                </button>
            </div>

            {/* Casernes */}
            {casernes.map(
                (c: Caserne) =>
                    c.latitude != null &&
                    c.longitude != null && (
                        <Marker
                            key={c.id}
                            position={{
                                lat: c.latitude,
                                lng: c.longitude,
                            }}
                            icon={stationIcon ?? undefined}
                            title={c.name}
                        />
                    )
            )}

            {/* Incidents */}
            {incidentIconMap &&
                activeIncidents.map(
                    (inc: Incident) =>
                        inc.latitude != null &&
                        inc.longitude != null && (
                            <Marker
                                key={inc.id}
                                position={{
                                    lat: inc.latitude,
                                    lng: inc.longitude,
                                }}
                                icon={
                                    incidentIconMap.get(
                                        normalizeType(inc.type)
                                    ) ??
                                    incidentIconMap.get("default")
                                }
                            />
                        )
                )}

            {place && (
                <OverlayView
                    position={markerPosition}
                    mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                >
                    <div className="relative bg-white p-4 rounded-lg shadow-lg">
                        <IoMdClose
                            className="absolute top-2 right-2 cursor-pointer"
                            onClick={() => setPlace(null)}
                        />
                        <strong>{place.name}</strong>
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
    );
};

export default MapView;
