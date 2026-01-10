import { useCallback, useState } from "react";

export interface RoutePoint {
  lat: number;
  lng: number;
}

export interface RouteInfo {
  distance: string;
  duration: string;
  distanceValue: number; // en mètres
  durationValue: number; // en secondes
}

export interface CalculatedRoute {
  id: string;
  vehicleId: number;
  incidentId: number;
  origin: RoutePoint;
  destination: RoutePoint;
  waypoints: RoutePoint[];
  info: RouteInfo;
  polylinePath: google.maps.LatLng[];
  directionsResult?: google.maps.DirectionsResult;
}

export function useRoutes() {
  const [routes, setRoutes] = useState<CalculatedRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const calculateRoute = useCallback(async (
    vehicleId: number,
    incidentId: number,
    origin: RoutePoint,
    destination: RoutePoint
  ): Promise<CalculatedRoute | null> => {
    setLoading(true);
    setError(null);

    try {
      console.log(`🛣️ Calcul itinéraire véhicule ${vehicleId} → incident ${incidentId}`);

      // Utiliser l'API Google Directions
      const directionsService = new google.maps.DirectionsService();
      
      const request: google.maps.DirectionsRequest = {
        origin: new google.maps.LatLng(origin.lat, origin.lng),
        destination: new google.maps.LatLng(destination.lat, destination.lng),
        travelMode: google.maps.TravelMode.DRIVING,
        unitSystem: google.maps.UnitSystem.METRIC,
        avoidHighways: false,
        avoidTolls: false,
        optimizeWaypoints: true,
      };

      return new Promise((resolve, reject) => {
        directionsService.route(request, (result, status) => {
          if (status === google.maps.DirectionsStatus.OK && result) {
            const route = result.routes[0];
            const leg = route.legs[0];

            // Extraire les points du polyline
            const waypoints: RoutePoint[] = [];
            route.overview_path.forEach(point => {
              waypoints.push({
                lat: point.lat(),
                lng: point.lng()
              });
            });

            const calculatedRoute: CalculatedRoute = {
              id: `route-${vehicleId}-${incidentId}-${Date.now()}`,
              vehicleId,
              incidentId,
              origin,
              destination,
              waypoints,
              info: {
                distance: leg.distance?.text || '0 km',
                duration: leg.duration?.text || '0 min',
                distanceValue: leg.distance?.value || 0,
                durationValue: leg.duration?.value || 0,
              },
              polylinePath: route.overview_path,
              directionsResult: result,
            };

            console.log('✅ Itinéraire calculé:', calculatedRoute.info);
            resolve(calculatedRoute);
          } else {
            console.error('❌ Erreur calcul itinéraire:', status);
            reject(new Error(`Erreur Google Directions: ${status}`));
          }
        });
      });

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Erreur calcul itinéraire';
      setError(errorMsg);
      console.error('❌ Erreur calcul itinéraire:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const addRoute = useCallback((route: CalculatedRoute) => {
    setRoutes(prev => {
      // Supprimer les anciennes routes du même véhicule
      const filtered = prev.filter(r => r.vehicleId !== route.vehicleId);
      return [...filtered, route];
    });
  }, []);

  const removeRoute = useCallback((routeId: string) => {
    setRoutes(prev => prev.filter(r => r.id !== routeId));
  }, []);

  const removeRoutesByVehicle = useCallback((vehicleId: number) => {
    setRoutes(prev => prev.filter(r => r.vehicleId !== vehicleId));
  }, []);

  const removeRoutesByIncident = useCallback((incidentId: number) => {
    setRoutes(prev => prev.filter(r => r.incidentId !== incidentId));
  }, []);

  const clearAllRoutes = useCallback(() => {
    setRoutes([]);
  }, []);

  const getRouteByVehicle = useCallback((vehicleId: number): CalculatedRoute | undefined => {
    return routes.find(r => r.vehicleId === vehicleId);
  }, [routes]);

  const getRoutesByIncident = useCallback((incidentId: number): CalculatedRoute[] => {
    return routes.filter(r => r.incidentId === incidentId);
  }, [routes]);

  return {
    routes,
    loading,
    error,
    calculateRoute,
    addRoute,
    removeRoute,
    removeRoutesByVehicle,
    removeRoutesByIncident,
    clearAllRoutes,
    getRouteByVehicle,
    getRoutesByIncident,
  };
}