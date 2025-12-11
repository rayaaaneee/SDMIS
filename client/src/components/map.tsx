import React, {
    FC,
    useCallback,
    useRef,
    useState,
} from "react";
import {
    GoogleMap,
    LoadScript,
    Marker,
    TrafficLayer,
    InfoWindow,
    Autocomplete,
} from "@react-google-maps/api";

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "400px",
};

const initialCenter = {
    lat: 48.8566, // Paris
    lng: 2.3522,
};

const Map: FC = () => {
    const mapRef = useRef<google.maps.Map | null>(null);
    const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);

    const [center, setCenter] = useState(initialCenter);
    const [markerPosition, setMarkerPosition] = useState<google.maps.LatLngLiteral | null>(initialCenter);
    const [infoOpen, setInfoOpen] = useState(false);
    const [placeName, setPlaceName] = useState<string | null>(null);
    const [placeAddress, setPlaceAddress] = useState<string | null>(null);

    const onLoadMap = useCallback((map: google.maps.Map) => {
        mapRef.current = map;

        // Même logique que ton init() : options de la carte
        map.setMapTypeId("terrain");
        map.setOptions({
            mapTypeControl: false,
            streetViewControl: false,
        });
    }, []);

    const onUnmountMap = useCallback(() => {
        mapRef.current = null;
    }, []);

    const onLoadAutocomplete = useCallback((autocomplete: google.maps.places.Autocomplete) => {
        autocompleteRef.current = autocomplete;
    }, []);

    const onPlaceChanged = useCallback(() => {
        const autocomplete = autocompleteRef.current;
        const map = mapRef.current;

        if (!autocomplete || !map) return;

        const place = autocomplete.getPlace();

        if (!place.geometry || !place.geometry.location) {
            window.alert(
                "Aucun détail disponible pour cette entrée."
            );
            setMarkerPosition(null);
            setInfoOpen(false);
            return;
        }

        const location = place.geometry.location;

        // Si viewport dispo → fitBounds, sinon center + zoom
        if (place.geometry.viewport) {
            map.fitBounds(place.geometry.viewport);
        } else {
            const latLng = {
                lat: location.lat(),
                lng: location.lng(),
            };
            setCenter(latLng);
            map.setZoom(17);
        }

        const latLng = {
            lat: location.lat(),
            lng: location.lng(),
        };

        setMarkerPosition(latLng);
        setPlaceName(place.name ?? "");
        setPlaceAddress(place.formatted_address ?? "");
        setInfoOpen(true);
    }, []);

    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

    return (
        <LoadScript
            googleMapsApiKey={apiKey}
            libraries={["places"]} // ⚠️ nécessaire pour Autocomplete
        >
            {/* Champ de recherche façon gmpx-place-picker */}
            <div style={{ marginBottom: 8 }}>
                <Autocomplete
                    onLoad={onLoadAutocomplete}
                    onPlaceChanged={onPlaceChanged}
                >
                    <input
                        type="text"
                        placeholder="Rechercher un lieu..."
                        style={{
                            width: "100%",
                            height: "40px",
                            padding: "0 12px",
                            boxSizing: "border-box",
                        }}
                    />
                </Autocomplete>
            </div>

            <GoogleMap
                mapContainerStyle={containerStyle}
                center={center}
                zoom={12}
                onLoad={onLoadMap}
                onUnmount={onUnmountMap}
            >
                {/* Marqueur à la position du lieu sélectionné */}
                {markerPosition && (
                    <Marker position={markerPosition} />
                )}

                {/* InfoWindow comme dans ton code JS */}
                {infoOpen && markerPosition && (
                    <InfoWindow
                        position={markerPosition}
                        onCloseClick={() => setInfoOpen(false)}
                    >
                        <div>
                            <strong>{placeName}</strong>
                            <br />
                            <span>{placeAddress}</span>
                        </div>
                    </InfoWindow>
                )}

                {/* ✅ Couche de trafic en temps réel */}
                <TrafficLayer />
            </GoogleMap>
        </LoadScript>
    );
};

export default Map;
