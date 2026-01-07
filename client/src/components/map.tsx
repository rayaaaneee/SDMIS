import React, { useCallback, useEffect, useMemo, useRef, useState, type FC } from "react";
import { GoogleMap, Marker, TrafficLayer, Autocomplete, OverlayView, useJsApiLoader } from "@react-google-maps/api";
import { IoMdClose } from "react-icons/io";
import { Paper, TextField, InputAdornment, IconButton, Box, CircularProgress, Typography, Alert, Container } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';

import IncidentsSidebar, { type Incident } from "./incidents-sidebar";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";
import buildingFire from "@/assets/icons/building_3433446.png";

import { useIncidents } from "./utils/useIncidents";
import { buildIcon } from "./utils/mapIcons";
import { Client } from "@stomp/stompjs";

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "100vh",
};

const libraries: ("places")[] = ["places"];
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

    const handleSelectIncident = useCallback((inc: any) => {
        if (inc.latitude == null || inc.longitude == null) return;
        mapRef.current?.setCenter({
            lat: inc.latitude,
            lng: inc.longitude,
        });
        mapRef.current?.setZoom(17);
    }, []);

    const onUnmountMap = useCallback(() => {
        mapRef.current = null;
    }, []);

        // 🧠 fonction de mise à jour centrale, utilisée par la WebSocket
    const applyIncidentFromServer = useCallback((payload: Incident) => {
        if (payload.latitude == null || payload.longitude == null) {
            console.warn("[INCIDENT] Incident sans coordonnées, ignoré");
            return;
        }

    }, []);

    // STOMP : création + mise à jour temps réel
    useEffect(() => {
        const client = new Client({
            brokerURL: "ws://localhost:8081/ws",
            reconnectDelay: 5000,
            debug: (str: string) => console.debug("[STOMP]", str),
        });

        client.onConnect = () => {
            console.log("[STOMP] Connected");

            client.subscribe("/topic/incidents", (msg) => {
                try {
                    const payload = JSON.parse(msg.body) as Incident;
                    console.log("[STOMP] message reçu :", payload);
                    applyIncidentFromServer(payload);
                } catch (e) {
                    console.error("Failed parsing incident message", e);
                }
            });
        };

        client.onStompError = (frame) => {
            console.error(
                "[STOMP] Broker error",
                frame.headers["message"],
                frame.body
            );
        };

        client.activate();

        return () => {
            client.deactivate();
        };
    }, [applyIncidentFromServer]);

    // ✅ gestion des états de chargement/erreur Google Maps
    if (loadError) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                }}
            >
                <Container maxWidth="sm">
                    <Alert severity="error" sx={{ fontSize: '1rem' }}>
                        Erreur de chargement de Google Maps
                    </Alert>
                </Container>
            </Box>
        );
    }

    if (!isLoaded) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '100vh',
                    bgcolor: 'background.default',
                    gap: 3,
                }}
            >
                <CircularProgress size={60} />
                <Typography variant="h6" color="text.secondary">
                    Chargement de la carte...
                </Typography>
            </Box>
        );
    }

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
                (c: any) =>
                    c.latitude != null &&
                    c.longitude != null && (
                        <Marker
                            key={c.id}
                            position={{
                                lat: c.latitude,
                                lng: c.longitude,
                            }}
                            icon={stationIcon ?? undefined}
                            title={c.nom}
                        />
                    )
            )}

            {/* Incidents */}
            {incidentIconMap &&
                activeIncidents.map(
                    (inc: any) =>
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
                <OverlayView position={markerPosition} mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}>
                    <Paper
                        elevation={4}
                        sx={{
                            position: 'relative',
                            cursor: 'auto',
                            width: { xs: 280, sm: 320 },
                            maxHeight: 500,
                            overflowY: 'auto',
                            p: 2,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 2,
                        }}
                    >
                        <IconButton
                            onClick={() => setPlace(null)}
                            sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                color: 'text.secondary',
                                '&:hover': {
                                    color: 'text.primary',
                                },
                            }}
                            size="small"
                        >
                            <IoMdClose size={20} />
                        </IconButton>
                        {/* ...keep your existing overlay markup here... */}
                    </Paper>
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
