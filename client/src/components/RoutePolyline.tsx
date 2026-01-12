import React from 'react';
import { Polyline } from '@react-google-maps/api';
import { type RouteInfo } from '@/hooks/useRoutes';

interface Props {
  route: RouteInfo;
  onClick?: (route: RouteInfo) => void;
}

const RoutePolyline: React.FC<Props> = ({ route, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick(route);
    }
  };

  return (
    <Polyline
      path={route.path}
      options={{
        strokeColor: route.color,
        strokeOpacity: 0.8,
        strokeWeight: 4,
        clickable: true,
      }}
      onClick={handleClick}
    />
  );
};

export default RoutePolyline;