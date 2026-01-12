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
import VehiclesSidebar from "./VehiclesSidebar";
import UnifiedVehicleAssignmentDialog from "./UnifiedVehicleAssignmentDialog";
import BarracksDialog from "./BarracksDialog";
import RouteDisplay from "./RouteDisplay";
import CreateIncidentDialog from "./CreateIncidentDialog";
import CreateVehicleDialog from "./CreateVehicleDialog";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";

import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";
import buildingFire from "@/assets/icons/building_3433446.png";

import { useIncidents } from "./utils/useIncidents";
import { useCasernes, type Caserne } from "./utils/useCasernes";
import { useVehicles } from "./utils/useVehicles";
import { useVehiclePositions } from "./utils/useVehiclePositions";
import { useIncidentPositions } from "./utils/useIncidentPositions";
import { useVehicleStatus } from "./utils/useVehicleStatus";
import { useRoutes } from "./utils/useRoutes";
import { buildIcon, normalizeType } from "./utils/mapIcons";
import { buildVehicleIcon, getVehicleIconUrl, getVehicleTypeLabel } from "./utils/vehicleIcons";
import { getApiUrl } from "@/lib/apiConfig";
import { InputAdornment, Paper, TextField, Fab, Typography } from "@mui/material";
import { Search as SearchIcon, Add as AddIcon, DirectionsCar as CarIcon, MyLocation as LocationIcon } from "@mui/icons-material";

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
    const { vehicles, refetch: refetchVehicles } = useVehicles();
    const { updateVehiclePosition } = useVehiclePositions();
    const { updateIncidentPosition } = useIncidentPositions();
    const { setVehicleToPatrol: setVehicleToPatrolStatus } = useVehicleStatus();
    const { routes, addRoute } = useRoutes();

    const [incidentIconMap, setIncidentIconMap] =
        useState<Map<string, google.maps.Icon> | null>(null);
    const [stationIcon, setStationIcon] =
        useState<google.maps.Icon | null>(null);

    const [showTraffic, setShowTraffic] = useState(false);
    const [mapType, setMapType] =
        useState<"roadmap" | "satellite" | "hybrid" | "terrain">("terrain");

    // État pour la création d'incidents
    const [createIncidentOpen, setCreateIncidentOpen] = useState(false);
    const [clickedPosition, setClickedPosition] = useState<{ lat: number, lng: number } | null>(null);

    // État pour la création de véhicules
    const [createVehicleOpen, setCreateVehicleOpen] = useState(false);

    // État pour le placement de véhicules
    const [vehiclePlacementMode, setVehiclePlacementMode] = useState(false);
    const [selectedVehicleForPlacement, setSelectedVehicleForPlacement] = useState<any>(null);

    // État pour l'affectation de véhicules
    const [assignmentDialogOpen, setAssignmentDialogOpen] = useState(false);
    const [selectedIncidentForAssignment, setSelectedIncidentForAssignment] = useState<Incident | null>(null);

    // État pour la gestion des casernes
    const [barracksDialogOpen, setBarracksDialogOpen] = useState(false);
    const [selectedCaserne, setSelectedCaserne] = useState<Caserne | null>(null);

    // État pour le mode patrouille
    const [patrolMode, setPatrolMode] = useState(false);
    const [vehicleToPatrol, setVehicleToPatrol] = useState<any>(null);

    // État pour l'affichage des routes
    const [displayedRoutes, setDisplayedRoutes] = useState<any[]>([]);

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

    const handleIncidentCreated = useCallback((incident: any) => {
        console.log('✅ Incident créé avec succès:', incident);
        // L'incident sera automatiquement ajouté via le WebSocket
    }, []);

    const handleVehicleCreated = useCallback((vehicle: any) => {
        console.log('✅ Véhicule créé avec succès:', vehicle);
        // Refresh the vehicles list
        refetchVehicles();
    }, [refetchVehicles]);

    const handleIncidentPositionUpdate = useCallback(async (incidentId: number, lat: number, lng: number) => {
        try {
            // Utiliser l'endpoint PUT standard pour l'instant
            const incident = activeIncidents.find(i => i.id === incidentId);
            if (incident) {
                const updatedIncident = {
                    ...incident,
                    latitude: lat,
                    longitude: lng
                };

                // Utiliser l'endpoint PUT standard
                const response = await fetch(getApiUrl(`/api/incidents/${incidentId}`), {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(updatedIncident)
                });

                if (response.ok) {
                    console.log('✅ Position incident mise à jour');
                } else {
                    throw new Error('Erreur API');
                }
            }
        } catch (err) {
            console.error('❌ Erreur mise à jour position incident:', err);
            showModal(
                "Erreur",
                "Impossible de mettre à jour la position de l'incident."
            );
        }
    }, [activeIncidents, showModal]);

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

    const handleVehicleMapClick = useCallback((vehicle: any) => {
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

    const handleVehicleSelect = useCallback((vehicle: any) => {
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

    const handleVehiclePositionMode = useCallback((vehicle: any) => {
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

    const handleVehicleAssignment = useCallback(async (vehicleId: number, incidentId: number, route: any) => {
        try {
            console.log(`🚒 Affectation véhicule ${vehicleId} → incident ${incidentId}`);

            // Ajouter la route à l'affichage
            addRoute(route);

            // Ici, on pourrait appeler l'API pour enregistrer l'affectation
            // await postWithAuth(getApiUrl('/api/interventions'), {
            //   incident_id: incidentId,
            //   vehicule_ids: [vehicleId],
            //   decision_auto: false,
            // });

            showModal(
                "Affectation Réussie",
                `Véhicule ${vehicleId} affecté à l'incident ${incidentId}. Trajectoire affichée sur la carte.`
            );

        } catch (err) {
            console.error('❌ Erreur affectation:', err);
            showModal(
                "Erreur",
                "Impossible d'affecter le véhicule à l'incident."
            );
        }
    }, [addRoute, showModal]);

    const handleCaserneClick = useCallback((caserne: Caserne) => {
        setSelectedCaserne(caserne);
        setBarracksDialogOpen(true);
    }, []);

    const handleVehicleToPatrol = useCallback((vehicle: any) => {
        setVehicleToPatrol(vehicle);
        setPatrolMode(true);
        showModal(
            "Mode Patrouille",
            `Cliquez sur la carte pour positionner ${vehicle.radioName || 'le véhicule'} en patrouille`
        );
    }, [showModal]);

    const handleVehiclePatrolPlacement = useCallback(async (vehicle: any, lat: number, lng: number) => {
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
                handleVehiclePositionUpdate(selectedVehicleForPlacement.id, lat, lng);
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

    if (loadError) return <div>Erreur de chargement Google Maps</div>;
    if (!isLoaded) return <div>Chargement de la carte…</div>;

    return (
        <GoogleMap
            mapContainerStyle={{
                ...containerStyle,
                cursor: (vehiclePlacementMode || patrolMode) ? 'crosshair' : 'default'
            }}
            center={{ lat: markerPosition.lat, lng: markerPosition.lng }}
            zoom={markerPosition.zoom}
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
                            onClick={() => handleCaserneClick(c)}
                        />
                    )
            )}

            {/* Véhicules */}
            {vehicles.map(
                (vehicle) =>
                    vehicle.latitude != null &&
                    vehicle.longitude != null && (
                        <Marker
                            key={`vehicle-${vehicle.id}`}
                            position={{
                                lat: vehicle.latitude,
                                lng: vehicle.longitude,
                            }}
                            icon={buildVehicleIcon(
                                getVehicleIconUrl(vehicle.type || '', vehicle.availability || vehicle.available)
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
                                title={`Incident ${inc.type || 'inconnu'} - ${inc.status || 'Statut inconnu'}`}
                                draggable={true}
                                onDragEnd={(e) => {
                                    if (e.latLng && inc.id) {
                                        handleIncidentPositionUpdate(
                                            inc.id,
                                            e.latLng.lat(),
                                            e.latLng.lng()
                                        );
                                    }
                                }}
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

            {/* Affichage des trajectoires */}
            <RouteDisplay routes={displayedRoutes} showDirections={true} />

            {/* Boutons flottants */}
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
                color="secondary"
                aria-label="Créer un véhicule"
                sx={{
                    position: 'absolute',
                    bottom: 100,
                    left: 80,
                    zIndex: 1000,
                }}
                onClick={() => setCreateVehicleOpen(true)}
            >
                <CarIcon />
            </Fab>

            <Fab
                color={vehiclePlacementMode ? "error" : "info"}
                aria-label={vehiclePlacementMode ? "Annuler placement" : "Mode placement véhicule"}
                sx={{
                    position: 'absolute',
                    bottom: 100,
                    left: 144,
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

            <IncidentsSidebar
                activeIncidents={activeIncidents}
                historyIncidents={historyIncidents}
                onSelect={handleSelectIncident}
                onAssign={handleIncidentAssignment}
                onClearRoutes={() => setDisplayedRoutes([])}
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
                    // Afficher les routes sur la carte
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
                    setDisplayedRoutes(routes);
                    console.log('✅ [MAP] displayedRoutes state mis à jour');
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
    );
};

export default MapView;
