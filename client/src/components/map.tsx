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
    useJsApiLoader,
    OverlayView,
} from "@react-google-maps/api";
import CloseIcon from "@mui/icons-material/Close";

import IncidentsSidebar, { type Incident } from "./incidents-sidebar";
import VehiclesSidebar from "./VehiclesSidebar";
import UnifiedVehicleAssignmentDialog from "./UnifiedVehicleAssignmentDialog";
import BarracksDialog from "./BarracksDialog";
import RouteDisplay from "./RouteDisplay";
import CreateIncidentDialog from "./CreateIncidentDialog";
import CreateVehicleDialog from "./CreateVehicleDialog";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import station from "@/assets/icons/station.svg";

import { useIncidents } from "./utils/useIncidents";
import { useCasernes } from "./utils/useCasernes";
import type { Caserne } from "@/types/domain";
import { useVehicles } from "./utils/useVehicles";
import type { Vehicle } from "@/types/domain";
import type { CalculatedRoute } from "./utils/useRoutes";
import { useVehiclePositions } from "./utils/useVehiclePositions";
import { useVehicleStatus } from "./utils/useVehicleStatus";
import { buildIcon, getIncidentEmoji, createEmojiIcon } from "./utils/mapIcons";
import { getVehicleTypeLabel, createCarIcon, getVehicleColor } from "./utils/vehicleIcons";
import { Alert, Box, CircularProgress, InputAdornment, Paper, TextField, Typography, Fab, AlertTitle } from "@mui/material";
import { Search as SearchIcon, Add as AddIcon, MyLocation as LocationIcon, ErrorOutline as ErrorIcon } from "@mui/icons-material";
import type { Position, MapMarkerPosition } from "@/types/domain";
import { useGoogleMapsConfig } from "@/hooks/useGoogleMapsConfig";

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "100vh",
};

const libraries: (
    "places" | "drawing" | "geometry" | "visualization"
)[] = ["places"];

/**
 * MapViewContent: The actual map component that uses useJsApiLoader
 * This is a separate component so we can pass the API key as a prop
 * and ensure useJsApiLoader is only called once the key is available
 */
interface MapViewContentProps {
    apiKey: string;
}

const MapViewContent: FC<MapViewContentProps> = ({ apiKey: mapsApiKey }) => {
    const mapRef = useRef<google.maps.Map | null>(null);
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
    const autocompleteInputRef = useRef<HTMLInputElement | null>(null);

    const { showModal } = useModal();
    // State for selected place from Autocomplete
    const [place, setPlace] = useState<google.maps.places.PlaceResult | null>(null);

    const initialCenter = useMemo(
        () => ({
            name: Lyon.formatted_address,
            lat: Lyon.geometry.location.lat,
            lng: Lyon.geometry.location.lng,
            zoom: 12,
        } as MapMarkerPosition),
        []
    );

    const { activeIncidents, historyIncidents, refetch: refetchIncidents } = useIncidents();
    const { casernes } = useCasernes();
    const { vehicles, refetch: refetchVehicles } = useVehicles();
    const { updateVehiclePosition } = useVehiclePositions();
    const { setVehicleToPatrol: setVehicleToPatrolStatus } = useVehicleStatus();

    const [stationIcon, setStationIcon] =
        useState<google.maps.Icon | null>(null);

    const [showTraffic, setShowTraffic] = useState(false);
    const [mapType, setMapType] =
        useState<"roadmap" | "satellite" | "hybrid" | "terrain">("terrain");


    // État pour la création d'incidents
    const [createIncidentOpen, setCreateIncidentOpen] = useState(false);
    const [clickedPosition, setClickedPosition] = useState<Position | null>(null);

    // État pour la création de véhicules
    const [createVehicleOpen, setCreateVehicleOpen] = useState(false);

    // État pour le placement de véhicules
    const [vehiclePlacementMode, setVehiclePlacementMode] = useState(false);
    const [selectedVehicleForPlacement, setSelectedVehicleForPlacement] = useState<Vehicle | null>(null);

    // État pour l'affectation de véhicules
    const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
    const [selectedIncidentForAssignment, setSelectedIncidentForAssignment] = useState<Incident | null>(null);

    // État pour la gestion des casernes
    const [barracksDialogOpen, setBarracksDialogOpen] = useState(false);
    const [selectedCaserne, setSelectedCaserne] = useState<Caserne | null>(null);

    // État pour le mode patrouille
    const [patrolMode, setPatrolMode] = useState(false);
    const [vehicleToPatrol, setVehicleToPatrol] = useState<Vehicle | null>(null);

    // État pour l'affichage des routes
    const [displayedRoutes, setDisplayedRoutes] = useState<CalculatedRoute[]>([]);

    // Initialize Maps loader with the provided API key
    const { isLoaded, loadError } = useJsApiLoader({
        id: "sdmis-google-map",
        googleMapsApiKey: mapsApiKey,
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

        // Icônes générées dynamiquement via emojis
        setStationIcon(buildIcon(station));
    }, []);

    const onUnmountMap = useCallback(() => {
        mapRef.current = null;
    }, []);

    const onLoadAutocomplete = useCallback(
        (ac: google.maps.places.Autocomplete) => {
            ac.setFields(["name", "formatted_address", "geometry"]);
            autocompleteRef.current = ac;

            // Préremplir avec Lyon et déclencher automatiquement
            setTimeout(() => {
                if (autocompleteInputRef.current && mapRef.current) {
                    // Déclencher la recherche de Lyon pour charger la carte
                    const map = mapRef.current;
                    // Lyon.geometry.location a déjà lat/lng comme propriétés directes
                    map.setCenter({ lat: Lyon.geometry.location.lat, lng: Lyon.geometry.location.lng });
                    map.setZoom(12);
                    console.log('🗺️ Carte initialisée sur Lyon');
                }
            }, 100);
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
            setPlace(null);
            return;
        }

        setPlace(p);
        const loc = p.geometry.location;
        if (p.geometry.viewport) {
            map.fitBounds(p.geometry.viewport);
        } else {
            map.setCenter({ lat: loc.lat(), lng: loc.lng() });
            map.setZoom(17);
        }
    }, [showModal]);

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

    const handleIncidentCreated = useCallback((incident: Incident) => {
        console.log('✅ Incident créé avec succès:', incident);
        // Rafraîchir la liste des incidents immédiatement
        refetchIncidents();
    }, [refetchIncidents]);

    const handleVehicleCreated = useCallback((vehicle: Vehicle) => {
        console.log('✅ Véhicule créé avec succès:', vehicle);
        // Refresh the vehicles list
        refetchVehicles();
    }, [refetchVehicles]);

    // const handleIncidentPositionUpdate = useCallback(async (incidentId: number, lat: number, lng: number) => {
    //     try {
    //         // Utiliser l'endpoint PUT standard pour l'instant
    //         const incident = activeIncidents.find(i => i.id === incidentId);
    //         if (incident) {
    //             const updatedIncident = {
    //                 ...incident,
    //                 latitude: lat,
    //                 longitude: lng
    //             };

    //             // Utiliser l'endpoint PUT standard
    //             const response = await fetch(getApiUrl(`/api/incidents/${incidentId}`), {
    //                 method: 'PUT',
    //                 headers: {
    //                     'Content-Type': 'application/json',
    //                 },
    //                 body: JSON.stringify(updatedIncident)
    //             });

    //             if (response.ok) {
    //                 console.log('✅ Position incident mise à jour');
    //             } else {
    //                 throw new Error('Erreur API');
    //             }
    //         }
    //     } catch (err) {
    //         console.error('❌ Erreur mise à jour position incident:', err);
    //         showModal(
    //             "Erreur",
    //             "Impossible de mettre à jour la position de l'incident."
    //         );
    //     }
    // }, [activeIncidents, showModal]);

    const handleVehiclePositionUpdate = useCallback(async (vehicleId: number, lat: number, lng: number) => {
        try {
            await updateVehiclePosition(vehicleId, lat, lng);

            // Refresh the vehicles list
            refetchVehicles();
        } catch (err) {
            console.error('❌ Erreur mise à jour position véhicule:', err);
            showModal(
                "Erreur",
                "Impossible de mettre à jour la position du véhicule."
            );
        }
    }, [updateVehiclePosition, refetchVehicles, showModal]);

    const handleVehicleMapClick = useCallback((vehicle: Vehicle) => {
        // Zoom sur le véhicule
        if (vehicle.latitude && vehicle.longitude) {
            mapRef.current?.setCenter({
                lat: vehicle.latitude,
                lng: vehicle.longitude,
            });
            mapRef.current?.setZoom(17);
        }

        // Afficher les infos du véhicule
        const infos = [
            `🚒 ${getVehicleTypeLabel(vehicle.type || '')}`,
            `📻 ${vehicle.radioName || 'Nom radio non défini'}`,
            `📍 Position: ${vehicle.latitude?.toFixed(6)}, ${vehicle.longitude?.toFixed(6)}`,
            `🏠 Statut: ${vehicle.status || 'Inconnu'}`,
        ];

        if (vehicle.waterCapacity && vehicle.waterCapacity > 0) {
            infos.push(`💧 Eau: ${vehicle.waterCapacity}L`);
        }

        if (vehicle.estMedicalise) {
            infos.push(`🏥 Véhicule médicalisé`);
        }

        if (vehicle.porteeEchelle && vehicle.porteeEchelle > 0) {
            infos.push(`🪜 Échelle: ${vehicle.porteeEchelle}m`);
        }

        showModal(
            `Véhicule ${vehicle.radioName || vehicle.id}`,
            infos.join('\n')
        );
    }, [showModal]);

    const handleVehicleSelect = useCallback((vehicle: Vehicle) => {
        // Centrer la carte sur le véhicule
        if (vehicle.latitude && vehicle.longitude) {
            mapRef.current?.setCenter({
                lat: vehicle.latitude,
                lng: vehicle.longitude,
            });
            mapRef.current?.setZoom(17);
        }
        setSelectedVehicleForPlacement(vehicle);
    }, []);

    const handleVehiclePositionMode = useCallback((vehicle: Vehicle) => {
        setSelectedVehicleForPlacement(vehicle);
        setVehiclePlacementMode(true);
        showModal(
            "Mode Placement Véhicule",
            `Cliquez sur la carte pour repositionner ${vehicle.radioName || 'le véhicule'}`
        );
    }, [showModal]);

    const handleIncidentAssignment = useCallback((incident: Incident) => {
        setSelectedIncidentForAssignment(incident);
        setAssignmentDialogOpen(true);
    }, []);

    // const handleVehicleAssignment = useCallback(async (vehicleId: number, incidentId: number, route: CalculatedRoute) => {
    //     try {
    //         console.log(`🚒 Affectation véhicule ${vehicleId} → incident ${incidentId}`);

    //         // Ajouter la route à l'affichage
    //         addRoute(route);

    //         // Ici, on pourrait appeler l'API pour enregistrer l'affectation
    //         // await postWithAuth(getApiUrl('/api/interventions'), {
    //         //   incident_id: incidentId,
    //         //   vehicule_ids: [vehicleId],
    //         //   decision_auto: false,
    //         // });

    //         showModal(
    //             "Affectation Réussie",
    //             `Véhicule ${vehicleId} affecté à l'incident ${incidentId}. Trajectoire affichée sur la carte.`
    //         );

    //     } catch (err) {
    //         console.error('❌ Erreur affectation:', err);
    //         showModal(
    //             "Erreur",
    //             "Impossible d'affecter le véhicule à l'incident."
    //         );
    //     }
    // }, [addRoute, showModal]);

    const handleCaserneClick = useCallback((caserne: Caserne) => {
        setSelectedCaserne(caserne);
        setBarracksDialogOpen(true);
    }, []);

    const handleVehicleToPatrol = useCallback((vehicle: Vehicle) => {
        setVehicleToPatrol(vehicle);
        setPatrolMode(true);
        showModal(
            "Mode Patrouille",
            `Cliquez sur la carte pour positionner ${vehicle.radioName || 'le véhicule'} en patrouille`
        );
    }, [showModal]);

    const handleVehiclePatrolPlacement = useCallback(async (vehicle: Vehicle, lat: number, lng: number) => {
        try {
            await setVehicleToPatrolStatus(vehicle, { lat, lng });
            refetchVehicles();
            setPatrolMode(false);
            setVehicleToPatrol(null);
            showModal(
                "Patrouille Activée",
                `${vehicle.radioName || 'Véhicule'} est maintenant en patrouille`
            );
        } catch (err) {
            console.error('❌ Erreur patrouille:', err);
            showModal(
                "Erreur",
                "Impossible de mettre le véhicule en patrouille."
            );
        }
    }, [setVehicleToPatrolStatus, refetchVehicles, showModal]);

    const handleMapClick = useCallback((event: google.maps.MapMouseEvent) => {
        if (event.latLng) {
            const lat = event.latLng.lat();
            const lng = event.latLng.lng();

            if (vehiclePlacementMode && selectedVehicleForPlacement) {
                // Mode placement de véhicule - mettre à jour la position
                handleVehiclePositionUpdate(selectedVehicleForPlacement.id!, lat, lng);
                setVehiclePlacementMode(false);
                setSelectedVehicleForPlacement(null);
            } else if (patrolMode && vehicleToPatrol) {
                // Mode patrouille - placer le véhicule en patrouille
                handleVehiclePatrolPlacement(vehicleToPatrol, lat, lng);
            } else {
                // Mode par défaut : création d'incident à l'endroit cliqué
                setClickedPosition({ lat, lng });
                setCreateIncidentOpen(true);
            }
        }
    }, [vehiclePlacementMode, selectedVehicleForPlacement, patrolMode, vehicleToPatrol, handleVehiclePositionUpdate, handleVehiclePatrolPlacement]);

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
                mapContainerStyle={{
                    ...containerStyle,
                    cursor: (vehiclePlacementMode || patrolMode) ? 'crosshair' : 'default'
                }}
                zoom={initialCenter.zoom}
                options={{
                    gestureHandling: 'greedy',
                }}
                onLoad={onLoadMap}
                onUnmount={onUnmountMap}
                onClick={handleMapClick}
            >

                {/* Indicateur mode placement */}
                {vehiclePlacementMode && (
                    <Paper
                        elevation={3}
                        sx={{
                            position: 'absolute',
                            top: 80,
                            left: 16,
                            zIndex: 10,
                            p: 2,
                            bgcolor: 'warning.light',
                            color: 'warning.contrastText',
                            borderRadius: 2,
                        }}
                    >
                        <Typography variant="body2" fontWeight="bold">
                            🎯 Mode Placement Véhicule
                        </Typography>
                        <Typography variant="caption">
                            {selectedVehicleForPlacement
                                ? `Véhicule sélectionné: ${selectedVehicleForPlacement.radioName || 'Véhicule'}`
                                : 'Cliquez sur un véhicule puis sur la carte'
                            }
                        </Typography>
                    </Paper>
                )}

                {/* Indicateur mode patrouille */}
                {patrolMode && (
                    <Paper
                        elevation={3}
                        sx={{
                            position: 'absolute',
                            top: 80,
                            left: 16,
                            zIndex: 10,
                            p: 2,
                            bgcolor: 'success.light',
                            color: 'success.contrastText',
                            borderRadius: 2,
                        }}
                    >
                        <Typography variant="body2" fontWeight="bold">
                            🚓 Mode Patrouille
                        </Typography>
                        <Typography variant="caption">
                            {vehicleToPatrol
                                ? `Positionnez ${vehicleToPatrol.radioName || 'le véhicule'} en patrouille`
                                : 'Cliquez sur la carte pour positionner'
                            }
                        </Typography>
                    </Paper>
                )}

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
                                defaultValue="Lyon, France"
                                inputRef={autocompleteInputRef}
                                fullWidth
                                placeholder="Rechercher un lieu..."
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
                                onClick={() => handleCaserneClick(c)}
                            />
                        )
                )}

                {/* Véhicules */}
                {vehicles.map(
                    (vehicle: Vehicle) =>
                        vehicle.latitude != null &&
                        vehicle.longitude != null && (
                            <Marker
                                key={`vehicle-${vehicle.id}`}
                                position={{
                                    lat: vehicle.latitude,
                                    lng: vehicle.longitude,
                                }}
                                icon={createCarIcon(
                                    vehicle.heading || 0,
                                    getVehicleColor(vehicle.type)
                                )}
                                title={`${getVehicleTypeLabel(vehicle.type || '')} - ${vehicle.radioName || 'Véhicule'} (${vehicle.status || 'Statut inconnu'})`}
                                draggable={true}
                                onClick={() => handleVehicleMapClick(vehicle)}
                                onDragEnd={(e) => {
                                    if (e.latLng) {
                                        handleVehiclePositionUpdate(
                                            vehicle.id!,
                                            e.latLng.lat(),
                                            e.latLng.lng()
                                        );
                                    }
                                }}
                            />
                        )
                )}

                {/* Incidents */}
                {activeIncidents.map(
                    (inc: Incident) =>
                        inc.latitude != null &&
                        inc.longitude != null && (
                            <Marker
                                key={inc.id}
                                position={{
                                    lat: inc.latitude,
                                    lng: inc.longitude,
                                }}
                                icon={createEmojiIcon(getIncidentEmoji(inc.type))}
                                title={`Incident ${inc.type || 'inconnu'} - ${inc.status || 'Statut inconnu'}`}
                                draggable={false}
                            />
                        )
                )}

                {place && place.geometry?.location && (
                    <OverlayView
                        position={{ lat: place.geometry.location.lat(), lng: place.geometry.location.lng() }}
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

                {/* Affichage des trajectoires */}
                <RouteDisplay routes={displayedRoutes} showDirections={true} />

                {/* Boutons flottants */}

                {/* Bouton "Créer un incident" */}
                {/* Espacement horizontal entre les boutons flottants */}
                {(() => {
                    const fabSpacing = 72; // px
                    return <>
                        <Fab
                            color="primary"
                            aria-label="Créer un incident"
                            sx={{
                                position: 'absolute',
                                bottom: 100,
                                left: 16,
                                zIndex: 1000,
                            }}
                            onClick={() => setCreateIncidentOpen(true)}
                        >
                            <AddIcon />
                        </Fab>
                        <Fab
                            color={vehiclePlacementMode ? "error" : "info"}
                            aria-label={vehiclePlacementMode ? "Annuler placement" : "Mode placement véhicule"}
                            sx={{
                                position: 'absolute',
                                bottom: 100,
                                left: 16 + fabSpacing,
                                zIndex: 1000,
                            }}
                            onClick={() => {
                                if (vehiclePlacementMode) {
                                    setVehiclePlacementMode(false);
                                    setSelectedVehicleForPlacement(null);
                                } else {
                                    showModal(
                                        "Mode Placement Véhicule",
                                        "Cliquez sur un véhicule puis sur la carte pour le repositionner, ou faites-le glisser directement."
                                    );
                                }
                            }}
                        >
                            <LocationIcon />
                        </Fab>
                    </>;
                })()}

                <IncidentsSidebar
                    activeIncidents={activeIncidents}
                    historyIncidents={historyIncidents}
                    onSelect={handleSelectIncident}
                    onAssign={handleIncidentAssignment}
                />

                <VehiclesSidebar
                    vehicles={vehicles}
                    casernes={casernes}
                    onVehicleSelect={handleVehicleSelect}
                    onVehiclePosition={handleVehiclePositionMode}
                    onVehicleUpdate={refetchVehicles}
                    selectedVehicle={selectedVehicleForPlacement}
                />

                {/* Dialogs */}
                <CreateIncidentDialog
                    open={createIncidentOpen}
                    onClose={() => {
                        setCreateIncidentOpen(false);
                        setClickedPosition(null);
                    }}
                    initialPosition={clickedPosition || undefined}
                    onIncidentCreated={handleIncidentCreated}
                />

                <CreateVehicleDialog
                    open={createVehicleOpen}
                    onClose={() => {
                        setCreateVehicleOpen(false);
                    }}
                    onVehicleCreated={handleVehicleCreated}
                />

                <UnifiedVehicleAssignmentDialog
                    open={assignmentDialogOpen}
                    onClose={() => {
                        setAssignmentDialogOpen(false);
                        setSelectedIncidentForAssignment(null);
                    }}
                    incident={selectedIncidentForAssignment}
                    availableVehicles={vehicles.filter(v => v.availability || v.available)}
                    onAssignmentComplete={() => {
                        // Rafraîchir les données après affectation
                        console.log('✅ Affectation terminée, rafraîchissement des données...');
                        // Les données seront automatiquement mises à jour via WebSocket
                    }}
                    onRouteDisplay={(routes) => {
                        // Afficher les routes sur la carte - ACCUMULER au lieu de remplacer
                        console.log('🗺️ [MAP] onRouteDisplay appelé avec:', {
                            nbRoutes: routes.length,
                            routes: routes.map(r => ({
                                id: r.id,
                                vehicleId: r.vehicleId,
                                incidentId: r.incidentId,
                                hasDirectionsResult: !!r.directionsResult,
                                polylineLength: r.polylinePath?.length || 0
                            }))
                        });

                        setDisplayedRoutes(prev => {
                            // Filtrer les routes des mêmes véhicules pour éviter les doublons
                            const newVehicleIds = new Set(routes.map(r => r.vehicleId).filter((id): id is number => id != null));
                            const filteredPrev = prev.filter(r => !newVehicleIds.has(r.vehicleId));

                            // Ajouter les nouvelles routes
                            const combined = [...filteredPrev, ...routes];
                            console.log('✅ [MAP] Routes accumulées:', {
                                avant: prev.length,
                                nouvelles: routes.length,
                                total: combined.length
                            });
                            return combined;
                        });
                    }}
                />

                <BarracksDialog
                    open={barracksDialogOpen}
                    onClose={() => {
                        setBarracksDialogOpen(false);
                        setSelectedCaserne(null);
                    }}
                    caserne={selectedCaserne}
                    vehicles={vehicles}
                    onVehicleUpdate={refetchVehicles}
                    onVehicleToPatrol={handleVehicleToPatrol}
                />
            </GoogleMap>
        </>
    );
};

/**
 * MapView: Wrapper component that fetches the Maps API key and renders MapViewContent
 * This ensures useJsApiLoader is only called once the key is available
 */
const MapView: FC = () => {
    const { apiKey, enabled: mapsEnabled, loading: configLoading, error: configError } = useGoogleMapsConfig();

    // Loading state: waiting for config
    if (configLoading) {
        return (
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
                <CircularProgress />
                <Typography>Loading maps configuration...</Typography>
            </Box>
        );
    }

    // Error or not enabled
    if (configError || !mapsEnabled || !apiKey) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '100%',
                    height: '100vh',
                    bgcolor: 'background.default',
                }}
            >
                <Alert severity="warning" sx={{ maxWidth: '500px' }}>
                    <AlertTitle>Google Maps not configured</AlertTitle>
                    Google Maps functionality is currently unavailable.
                    {configError && <Typography variant="caption">Error: {configError.message}</Typography>}
                </Alert>
            </Box>
        );
    }

    // Render map with the loaded API key
    return <MapViewContent apiKey={apiKey} />;
};

export default MapView;
