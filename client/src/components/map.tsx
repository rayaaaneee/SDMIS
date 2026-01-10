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

import IncidentsSidebar, { type Incident } from "./incidents-sidebar";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";
import buildingFire from "@/assets/icons/building_3433446.png";

import { useIncidents } from "./utils/useIncidents";
import { useCasernes, type Caserne } from "./utils/useCasernes";
import { buildIcon, normalizeType } from "./utils/mapIcons";
import { Alert, Box, CircularProgress, InputAdornment, Paper, TextField, Typography } from "@mui/material";
import { Search as SearchIcon, Close as CloseIcon, ErrorOutline as ErrorIcon } from "@mui/icons-material";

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
                "Search Error",
                "No details available for this entry."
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

    if (loadError) return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100vh',
                gap: 2,
                bgcolor: 'background.default',
            }}
        >
            <Alert
                severity="error"
                icon={<ErrorIcon fontSize="large" />}
                sx={{ maxWidth: 400 }}
            >
                <Typography variant="h6" gutterBottom>
                    Erreur de chargement
                </Typography>
                <Typography variant="body2">
                    Impossible de charger Google Maps. Veuillez vérifier votre connexion internet et réessayer.
                </Typography>
            </Alert>
        </Box>
    );

    if (!isLoaded) return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100vh',
                gap: 3,
                bgcolor: 'background.default',
            }}
        >
            <CircularProgress size={60} thickness={4} />
            <Typography variant="h6" color="text.secondary">
                Chargement de la carte...
            </Typography>
        </Box>
    );

    return (
        <>
            <style>
                {`
                    .pac-container {
                        width: 350px !important;
                        left: 275px !important;
                        top: 68px !important;
                        box-sizing: border-box !important;
                        border-radius: 8px !important;
                        margin-top: 4px !important;
                        box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1) !important;
                        border: 1px solid #e0e0e0 !important;
                    }
                    
                    @media (max-width: 600px) {
                        .pac-container {
                            width: 90vw !important;
                            max-width: 400px !important;
                            left: 5vw !important;
                            top: 68px !important;
                        }
                    }
                    
                    .pac-item {
                        padding: 8px 12px !important;
                        cursor: pointer !important;
                        border: none !important;
                    }
                    
                    .pac-item:hover {
                        background-color: #f5f5f5 !important;
                    }
                    
                    .pac-item-selected {
                        background-color: #e3f2fd !important;
                    }
                `}
            </style>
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
                        ["roadmap", "🗺️ Map"],
                        ["hybrid", "🛰️ Satellite"],
                        ["terrain", "⛰️ Terrain"],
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
                    {showTraffic ? "🚦 Traffic" : "🚗 Traffic"}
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
                        <CloseIcon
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
        </>
    );
};

export default MapView;
