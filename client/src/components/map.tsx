import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type FC,
} from "react";
import {
    GoogleMap,
    LoadScript,
    Marker,
    TrafficLayer,
    Autocomplete,
    OverlayView,
} from "@react-google-maps/api";
import { Client } from "@stomp/stompjs";

import { IoMdClose } from "react-icons/io";
import IncidentsSidebar, { type Incident as SidebarIncident } from "./incidents-sidebar";
import { Lyon } from "@/data/lyon";
import { useModal } from "@/hooks/use-modal";
import fire from "@/assets/icons/fire.svg";
import station from "@/assets/icons/station.svg";

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "100vh",
};

type Incident = SidebarIncident;

const Map: FC = () => {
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

    const [markerPosition, setMarkerPosition] = useState<
        google.maps.LatLngLiteral & { zoom: number; name: string }
    >(initialCenter);
    // Station is fixed and should not follow searches/clicks
    const [stationPosition] = useState(initialCenter);

    // 🟢 incidents visibles sur la carte
    const [activeIncidents, setActiveIncidents] = useState<SidebarIncident[]>([]);
    // 🕒 incidents terminés (historique)
    const [historyIncidents, setHistoryIncidents] = useState<SidebarIncident[]>([]);

    const [incidentIcon, setIncidentIcon] =
        useState<google.maps.Icon | undefined>(undefined);
    const [centerIcon, setCenterIcon] =
        useState<google.maps.Icon | undefined>(undefined);

    const [place, setPlace] = useState<google.maps.places.PlaceResult | null>(null);

    // Charger les incidents existants au démarrage
    useEffect(() => {
        const loadIncidents = async () => {
            try {
                const res = await fetch("http://localhost:8081/api/incidents");
                if (!res.ok) {
                    console.error(
                        "Erreur chargement incidents initiaux",
                        res.status
                    );
                    return;
                }
                const data: Incident[] = await res.json();

                const withCoords = data.filter(
                    (i) => i.latitude != null && i.longitude != null
                );

                setActiveIncidents(
                    withCoords.filter((i) => i.statut !== "done")
                );
                setHistoryIncidents(
                    withCoords.filter((i) => i.statut === "done")
                );
            } catch (e) {
                console.error("Erreur réseau chargement incidents initiaux", e);
            }
        };

        loadIncidents();
    }, []);

    // Quand on ferme le panneau lieu, on recentre sur Lyon
    useEffect(() => {
        if (place) return;
        // eslint-disable-next-line react-hooks/exhaustive-deps
        setMarkerPosition(initialCenter);
        if (!autocompleteInputRef.current) return;
        autocompleteInputRef.current.value = initialCenter.name;
    }, [place, initialCenter]);

    const onLoadMap = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        map.setMapTypeId("terrain");
        map.setOptions({
            mapTypeControl: false,
            streetViewControl: true,
            styles: [
                {
                    featureType: "poi",
                    elementType: "all",
                    stylers: [{ visibility: "off" }],
                },
                {
                    featureType: "transit", // à remettre plus tard si besoin
                    elementType: "all",
                    stylers: [{ visibility: "off" }],
                },
            ],
        });

        // Icône incidents (feu)
        setIncidentIcon({
            url: fire,
            scaledSize: new google.maps.Size(32, 32),
            anchor: new google.maps.Point(16, 32),
        });

        // Icône centre (station)
        setCenterIcon({
            url: station,
            scaledSize: new google.maps.Size(32, 32),
            anchor: new google.maps.Point(16, 32),
        });
    }, []);

    const onUnmountMap = useCallback(() => {
        mapRef.current = null;
    }, []);

    const onLoadAutocomplete = useCallback(
        (autocomplete: google.maps.places.Autocomplete) => {
            autocomplete.setFields([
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
            ]);

            autocompleteRef.current = autocomplete;
        },
        []
    );

    const onPlaceChanged = useCallback(() => {
        const autocomplete = autocompleteRef.current;
        const map = mapRef.current;

        if (!autocomplete || !map) return;
        const place = autocomplete.getPlace();

        if (!place || !place.geometry || !place.geometry.location) {
            showModal(
                "Erreur de recherche",
                "Aucun détail disponible pour cette entrée."
            );
            setMarkerPosition(initialCenter);
            return;
        }

        const location = place.geometry.location;

        if (place.geometry.viewport) {
            map.fitBounds(place.geometry.viewport);
        } else {
            const latLng = {
                lat: location.lat(),
                lng: location.lng(),
            };
            map.setCenter(latLng);
        }

        const latLng = {
            lat: location.lat(),
            lng: location.lng(),
            zoom: 17,
            name: place.name || "",
        };

        setMarkerPosition(latLng);
        setPlace(place);
    }, [showModal, initialCenter]);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

    // 🧠 fonction de mise à jour centrale, utilisée par la WebSocket (et potentiellement un jour par un PUT direct côté front)
    const applyIncidentFromServer = useCallback((payload: Incident) => {
        if (payload.latitude == null || payload.longitude == null) {
            console.warn("[INCIDENT] Incident sans coordonnées, ignoré");
            return;
        }

        // 1️⃣ incidents actifs sur la carte
        setActiveIncidents((prevActive) => {
            const next = [...prevActive];

            // pas d'id : on ne peut pas faire de lien propre
            if (!payload.id) {
                if (payload.statut === "done") {
                    // done sans id => on ne l’affiche pas en actif
                    return next;
                }
                return [...next, payload];
            }

            const index = next.findIndex((inc) => inc.id === payload.id);

            // si DONE → on l'enlève de la liste active
            if (payload.statut === "done") {
                if (index !== -1) {
                    next.splice(index, 1);
                }
                return next;
            }

            // sinon (pas done) → upsert
            if (index === -1) {
                next.push(payload);
            } else {
                next[index] = { ...next[index], ...payload };
            }

            return next;
        });

        // 2️⃣ historique : on ne l’alimente que pour les "done"
        if (payload.statut === "done") {
            setHistoryIncidents((prevHist) => {
                if (!payload.id) {
                    return [...prevHist, payload];
                }
                const idx = prevHist.findIndex((inc) => inc.id === payload.id);
                if (idx === -1) {
                    return [...prevHist, payload];
                }
                const copy = [...prevHist];
                copy[idx] = { ...copy[idx], ...payload };
                return copy;
            });
        }
    }, []);

    // STOMP : création + mise à jour temps réel
    useEffect(() => {
        const client = new Client({
            brokerURL: "ws://localhost:8081/ws", // adapte si besoin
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

    const handleSelectIncident = (inc: SidebarIncident) => {
        if (inc.latitude == null || inc.longitude == null) return;
        if (mapRef.current) {
            mapRef.current.setCenter({ lat: inc.latitude, lng: inc.longitude });
            mapRef.current.setZoom(17);
        }
    };

    return (
        <LoadScript googleMapsApiKey={apiKey} libraries={["places"]}>
            <GoogleMap
                mapContainerStyle={containerStyle}
                center={{
                    lat: markerPosition.lat,
                    lng: markerPosition.lng,
                }}
                zoom={markerPosition.zoom}
                onLoad={onLoadMap}
                onUnmount={onUnmountMap}
            >
                {/* Barre de recherche */}
                <form
                    onSubmit={(e) => e.preventDefault()}
                    className="absolute top-4 left-4 z-10 w-[300px] bg-blue-200"
                >
                    <Autocomplete
                        onLoad={onLoadAutocomplete}
                        onPlaceChanged={onPlaceChanged}
                    >
                        <input
                            defaultValue={markerPosition.name}
                            name="autocomplete"
                            inputMode="search"
                            ref={autocompleteInputRef}
                            className="w-full bg-blue-300 text-black placeholder:text-gray-600 h-[40px] px-5 py-6 outline-none rounded-md box-border"
                            type="text"
                            placeholder="Search a place..."
                        />
                    </Autocomplete>
                </form>

                {/* Marqueur centre (station) */}
                {stationPosition && (
                    <Marker position={stationPosition} icon={centerIcon} />
                )}

                {/* Markers des incidents ACTIFS uniquement */}
                {activeIncidents.map((inc) =>
                    inc.latitude != null && inc.longitude != null ? (
                        <Marker
                            key={inc.id ?? `${inc.latitude}-${inc.longitude}`}
                            position={{ lat: inc.latitude, lng: inc.longitude }}
                            icon={incidentIcon}
                        />
                    ) : null
                )}

                {/* Overlay lieu sélectionné */}
                {place && (
                    <OverlayView
                        position={markerPosition}
                        mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                    >
                        <div className="relative cursor-auto bg-blue-200 w-[320px] max-h-[500px] overflow-y-auto p-4 rounded-lg shadow-lg text-black flex flex-col gap-3">
                            <IoMdClose
                                className="absolute top-3 right-3 cursor-pointer text-2xl font-bold text-gray-500 hover:text-gray-700"
                                onClick={() => setPlace(null)}
                            />

                            {place.icon_mask_base_uri && (
                                <img
                                    className="w-10 h-10 rounded-sm box-content p-3"
                                    src={`${place.icon_mask_base_uri}.png`}
                                    alt={place.name || "Icon"}
                                    style={{
                                        backgroundColor:
                                            place.icon_background_color,
                                    }}
                                />
                            )}

                            {place.photos && place.photos.length > 0 && (
                                <img
                                    className="w-full h-40 object-cover rounded-md"
                                    src={place.photos[0].getUrl()}
                                    alt={place.name || "Place Photo"}
                                />
                            )}

                            <h1 className="font-semibold text-xl pr-6">
                                {place.name}
                            </h1>

                            {place.rating && (
                                <div className="flex items-center gap-2">
                                    <span className="text-yellow-500 font-bold">
                                        ★ {place.rating}
                                    </span>
                                    {place.user_ratings_total && (
                                        <span className="text-gray-600 text-sm">
                                            ({place.user_ratings_total} avis)
                                        </span>
                                    )}
                                </div>
                            )}

                            {place.types && place.types.length > 0 && (
                                <div className="flex flex-wrap gap-1">
                                    {place.types.slice(0, 3).map((type, idx) => (
                                        <span
                                            key={idx}
                                            className="text-xs bg-gray-200 px-2 py-1 rounded"
                                        >
                                            {type.replace(/_/g, " ").toUpperCase()}
                                        </span>
                                    ))}
                                </div>
                            )}

                            {place.business_status && (
                                <div className="text-sm">
                                    <span
                                        className={
                                            place.business_status ===
                                                "OPERATIONAL"
                                                ? "text-green-600"
                                                : "text-red-600"
                                        }
                                    >
                                        {place.business_status === "OPERATIONAL"
                                            ? "✓ En activité"
                                            : "⚠ Fermé"}
                                    </span>
                                </div>
                            )}

                            {place.opening_hours && (
                                <div className="text-sm">
                                    <span
                                        className={
                                            place.opening_hours.isOpen?.()
                                                ? "text-green-600 font-medium"
                                                : "text-red-600 font-medium"
                                        }
                                    >
                                        {place.opening_hours.isOpen?.()
                                            ? "🟢 Ouvert"
                                            : "🔴 Fermé"}
                                    </span>
                                    {place.opening_hours.weekday_text && (
                                        <details className="mt-1 cursor-pointer">
                                            <summary className="text-blue-600 hover:underline">
                                                Voir les horaires
                                            </summary>
                                            <ul className="mt-2 text-xs text-gray-700 space-y-1">
                                                {place.opening_hours.weekday_text.map(
                                                    (day, idx) => (
                                                        <li key={idx}>{day}</li>
                                                    )
                                                )}
                                            </ul>
                                        </details>
                                    )}
                                </div>
                            )}

                            {place.price_level !== undefined && (
                                <div className="text-sm">
                                    <span className="text-gray-700">Prix: </span>
                                    <span className="font-medium">
                                        {"€".repeat(place.price_level)}
                                    </span>
                                </div>
                            )}

                            <div className="text-sm text-gray-700">
                                <span className="font-medium">📍 </span>
                                {place.formatted_address}
                            </div>

                            {place.formatted_phone_number && (
                                <div className="text-sm">
                                    <span className="font-medium">📞 </span>
                                    <a
                                        href={`tel:${place.formatted_phone_number}`}
                                        className="text-blue-600 hover:underline"
                                    >
                                        {place.formatted_phone_number}
                                    </a>
                                </div>
                            )}

                            {place.website && (
                                <div className="text-sm">
                                    <span className="font-medium">🌐 </span>
                                    <a
                                        href={place.website}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline"
                                    >
                                        Visiter le site web
                                    </a>
                                </div>
                            )}
                        </div>
                    </OverlayView>
                )}

                <TrafficLayer />
                {/* Sidebar list */}
                <IncidentsSidebar
                    activeIncidents={activeIncidents}
                    historyIncidents={historyIncidents}
                    onSelect={handleSelectIncident}
                />
            </GoogleMap>
        </LoadScript>
    );
};

export default Map;
