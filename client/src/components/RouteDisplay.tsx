import React from 'react';
import { DirectionsRenderer, Polyline } from '@react-google-maps/api';
import type { CalculatedRoute } from './utils/useRoutes';

interface Props {
  routes: CalculatedRoute[];
  showDirections?: boolean;
  showPolylines?: boolean;
}

const RouteDisplay: React.FC<Props> = ({ 
  routes, 
  showDirections = true, 
  showPolylines = false 
}) => {
  // Couleurs pour différencier les routes
  const routeColors = [
    '#FF0000', // Rouge
    '#0000FF', // Bleu
    '#00FF00', // Vert
    '#FF8000', // Orange
    '#8000FF', // Violet
    '#FF0080', // Rose
    '#00FF80', // Vert clair
    '#8080FF', // Bleu clair
  ];

  return (
    <>
      {routes.map((route, index) => {
        const color = routeColors[index % routeColors.length];
        
        if (showDirections && route.directionsResult) {
          // Utiliser DirectionsRenderer pour un rendu complet avec instructions
          return (
            <DirectionsRenderer
              key={route.id}
              directions={route.directionsResult}
              options={{
                suppressMarkers: true, // On garde nos propres marqueurs
                polylineOptions: {
                  strokeColor: color,
                  strokeWeight: 4,
                  strokeOpacity: 0.8,
                },
                panel: undefined, // Pas de panneau d'instructions
              }}
            />
          );
        } else if (showPolylines && route.polylinePath.length > 0) {
          // Utiliser Polyline pour un rendu simple
          return (
            <Polyline
              key={route.id}
              path={route.polylinePath}
              options={{
                strokeColor: color,
                strokeWeight: 4,
                strokeOpacity: 0.8,
                geodesic: true,
              }}
            />
          );
        }
        
        return null;
      })}
    </>
  );
};

export default RouteDisplay;