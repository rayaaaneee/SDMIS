import { useState, useCallback } from 'react';

export interface RouteInfo {
  id: string;
  vehicleId: string;
  incidentId: string;
  path: google.maps.LatLng[];
  distance: number;
  duration: number;
  color: string;
}

export const useRoutes = () => {
  const [routes, setRoutes] = useState<RouteInfo[]>([]);
  const [directionsService, setDirectionsService] = useState<google.maps.DirectionsService | null>(null);

  const initializeDirectionsService = useCallback(() => {
    if (window.google && !directionsService) {
      setDirectionsService(new google.maps.DirectionsService());
    }
  }, [directionsService]);

  const addRoute = useCallback(async (
    vehicleId: string,
    incidentId: string,
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
    color: string = '#FF0000'
  ) => {
    if (!directionsService) {
      console.warn('DirectionsService not initialized');
      return;
    }

    try {
      const result = await new Promise<google.maps.DirectionsResult>((resolve, reject) => {
        directionsService.route(
          {
            origin,
            destination,
            travelMode: google.maps.TravelMode.DRIVING,
            avoidHighways: false,
            avoidTolls: false,
          },
          (result, status) => {
            if (status === 'OK' && result) {
              resolve(result);
            } else {
              reject(new Error(`Directions request failed: ${status}`));
            }
          }
        );
      });

      const route = result.routes[0];
      if (route) {
        const path = route.overview_path;
        const leg = route.legs[0];
        
        const routeInfo: RouteInfo = {
          id: `${vehicleId}-${incidentId}`,
          vehicleId,
          incidentId,
          path,
          distance: leg.distance?.value || 0,
          duration: leg.duration?.value || 0,
          color,
        };

        setRoutes(prev => {
          // Remplacer si existe déjà, sinon ajouter
          const filtered = prev.filter(r => r.id !== routeInfo.id);
          return [...filtered, routeInfo];
        });

        return routeInfo;
      }
    } catch (error) {
      console.error('Error calculating route:', error);
      return null;
    }
  }, [directionsService]);

  const removeRoute = useCallback((routeId: string) => {
    setRoutes(prev => prev.filter(r => r.id !== routeId));
  }, []);

  const removeRoutesByIncident = useCallback((incidentId: string) => {
    setRoutes(prev => prev.filter(r => r.incidentId !== incidentId));
  }, []);

  const removeRoutesByVehicle = useCallback((vehicleId: string) => {
    setRoutes(prev => prev.filter(r => r.vehicleId !== vehicleId));
  }, []);

  const clearAllRoutes = useCallback(() => {
    setRoutes([]);
  }, []);

  return {
    routes,
    addRoute,
    removeRoute,
    removeRoutesByIncident,
    removeRoutesByVehicle,
    clearAllRoutes,
    initializeDirectionsService,
  };
};