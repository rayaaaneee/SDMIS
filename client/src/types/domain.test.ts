import { describe, it, expect } from 'vitest';
import type {
    Incident,
    Vehicle,
    Caserne,
    CalculatedRoute,
    Position,
    MapMarkerPosition,
} from '@/types/domain';

// Type tests - these tests verify that types are correctly defined
// They don't test runtime behavior, but ensure TypeScript compilation works correctly

describe('Domain Types', () => {
    describe('Incident', () => {
        it('should allow creating valid incident objects', () => {
            const incident: Incident = {
                id: 1,
                type: 'fire',
                latitude: 45.75,
                longitude: 4.85,
                severity: 3,
                gravite: 3,
                status: 'en_cours',
                besoinEau: 1000,
                besoinEchelle: true,
                besoinMedecin: false,
                description: 'Test incident',
            };

            expect(incident.id).toBe(1);
            expect(incident.type).toBe('fire');
        });

        it('should allow partial incident objects', () => {
            const incident: Incident = {
                latitude: 45.75,
                longitude: 4.85,
            };

            expect(incident.latitude).toBe(45.75);
            expect(incident.id).toBeUndefined();
        });

        it('should allow nested typeIncident', () => {
            const incident: Incident = {
                typeIncident: { nom: 'Incendie', name: 'Fire' },
            };

            expect(incident.typeIncident?.nom).toBe('Incendie');
        });
    });

    describe('Vehicle', () => {
        it('should allow creating valid vehicle objects', () => {
            const vehicle: Vehicle = {
                id: 1,
                licensePlate: 'AB-123-CD',
                radioName: 'Alpha 1',
                type: 'FPT',
                status: 'CASERNE',
                availability: true,
                available: true,
                waterCapacity: 5000,
                porteeEchelle: 30,
                estMedicalise: false,
                placesAssis: 6,
                height: 3.5,
                weight: 15000,
                barracksId: 1,
                latitude: 45.75,
                longitude: 4.85,
            };

            expect(vehicle.id).toBe(1);
            expect(vehicle.status).toBe('CASERNE');
        });

        it('should accept valid status values', () => {
            const statuses: Vehicle['status'][] = [
                'CASERNE',
                'PATROUILLE',
                'EN_ROUTE',
                'SUR_INTERVENTION',
                'MAINTENANCE',
            ];

            statuses.forEach((status) => {
                const vehicle: Vehicle = { status };
                expect(vehicle.status).toBe(status);
            });
        });

        it('should allow lastPosition', () => {
            const vehicle: Vehicle = {
                lastPosition: {
                    latitude: 45.75,
                    longitude: 4.85,
                    timestamp: '2024-01-15T10:00:00Z',
                },
            };

            expect(vehicle.lastPosition?.latitude).toBe(45.75);
        });
    });

    describe('Caserne', () => {
        it('should require all fields', () => {
            const caserne: Caserne = {
                id: 1,
                name: 'Caserne Lyon',
                latitude: 45.75,
                longitude: 4.85,
            };

            expect(caserne.id).toBe(1);
            expect(caserne.name).toBe('Caserne Lyon');
        });
    });

    describe('CalculatedRoute', () => {
        it('should contain route info', () => {
            const route: CalculatedRoute = {
                id: 'route-1',
                vehicleId: 1,
                incidentId: 1,
                info: {
                    distance: '5.2 km',
                    duration: '12 min',
                    durationValue: 720,
                },
            };

            expect(route.info.distance).toBe('5.2 km');
            expect(route.info.durationValue).toBe(720);
        });
    });

    describe('Position', () => {
        it('should have lat and lng', () => {
            const position: Position = {
                lat: 45.75,
                lng: 4.85,
            };

            expect(position.lat).toBe(45.75);
            expect(position.lng).toBe(4.85);
        });
    });

    describe('MapMarkerPosition', () => {
        it('should extend Position with zoom', () => {
            const markerPosition: MapMarkerPosition = {
                lat: 45.75,
                lng: 4.85,
                zoom: 15,
                name: 'Test Location',
            };

            expect(markerPosition.lat).toBe(45.75);
            expect(markerPosition.zoom).toBe(15);
            expect(markerPosition.name).toBe('Test Location');
        });
    });
});
