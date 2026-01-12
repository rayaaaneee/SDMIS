import { describe, it, expect } from 'vitest';
import {
    getVehicleIconUrl,
    getVehicleTypeLabel,
    getVehicleStatusColor,
} from '@/components/utils/vehicleIcons';

describe('vehicleIcons', () => {
    describe('getVehicleIconUrl', () => {
        it('should return red icon for FPT vehicles', () => {
            expect(getVehicleIconUrl('FPT')).toContain('red');
            expect(getVehicleIconUrl('FOURGON-POMPE-TONNE')).toContain('red');
            expect(getVehicleIconUrl('fpt')).toContain('red');
        });

        it('should return orange icon for EPA vehicles', () => {
            expect(getVehicleIconUrl('EPA')).toContain('orange');
            expect(getVehicleIconUrl('ECHELLE-PIVOTANTE-AUTO')).toContain('orange');
        });

        it('should return green icon for VSAV vehicles', () => {
            expect(getVehicleIconUrl('VSAV')).toContain('green');
            expect(getVehicleIconUrl('AMBULANCE')).toContain('green');
        });

        it('should return blue icon for CCF vehicles', () => {
            expect(getVehicleIconUrl('CCF')).toContain('blue');
            expect(getVehicleIconUrl('CAMION-CITERNE-FEUX')).toContain('blue');
        });

        it('should return yellow icon for unknown types', () => {
            expect(getVehicleIconUrl('UNKNOWN')).toContain('yellow');
            expect(getVehicleIconUrl('')).toContain('yellow');
        });

        it('should return gray variant when not available', () => {
            expect(getVehicleIconUrl('FPT', false)).toContain('_gray');
            expect(getVehicleIconUrl('EPA', false)).toContain('_gray');
        });

        it('should not include gray when available', () => {
            expect(getVehicleIconUrl('FPT', true)).not.toContain('_gray');
        });
    });

    describe('getVehicleTypeLabel', () => {
        it('should return correct label for FPT', () => {
            expect(getVehicleTypeLabel('FPT')).toBe('🚒 Fourgon Pompe Tonne');
            expect(getVehicleTypeLabel('FOURGON-POMPE-TONNE')).toBe('🚒 Fourgon Pompe Tonne');
        });

        it('should return correct label for EPA', () => {
            expect(getVehicleTypeLabel('EPA')).toBe('🪜 Échelle Pivotante Auto');
            expect(getVehicleTypeLabel('ECHELLE-PIVOTANTE-AUTO')).toBe('🪜 Échelle Pivotante Auto');
        });

        it('should return correct label for VSAV', () => {
            expect(getVehicleTypeLabel('VSAV')).toBe('🚑 Véhicule de Secours');
            expect(getVehicleTypeLabel('AMBULANCE')).toBe('🚑 Véhicule de Secours');
        });

        it('should return correct label for CCF', () => {
            expect(getVehicleTypeLabel('CCF')).toBe('🚛 Camion Citerne Feux');
        });

        it('should return default label for unknown types', () => {
            expect(getVehicleTypeLabel('UNKNOWN')).toBe('🚐 Véhicule');
            expect(getVehicleTypeLabel('')).toBe('🚐 Véhicule');
        });

        it('should handle case insensitivity', () => {
            expect(getVehicleTypeLabel('fpt')).toBe('🚒 Fourgon Pompe Tonne');
            expect(getVehicleTypeLabel('Epa')).toBe('🪜 Échelle Pivotante Auto');
        });
    });

    describe('getVehicleStatusColor', () => {
        it('should return gray when not available', () => {
            expect(getVehicleStatusColor('CASERNE', false)).toBe('#9E9E9E');
            expect(getVehicleStatusColor('EN_ROUTE', false)).toBe('#9E9E9E');
        });

        it('should return green for CASERNE status', () => {
            expect(getVehicleStatusColor('CASERNE', true)).toBe('#4CAF50');
            expect(getVehicleStatusColor('caserne', true)).toBe('#4CAF50');
        });

        it('should return orange for EN_ROUTE status', () => {
            expect(getVehicleStatusColor('EN_ROUTE', true)).toBe('#FF9800');
        });

        it('should return red for SUR_INTERVENTION status', () => {
            expect(getVehicleStatusColor('SUR_INTERVENTION', true)).toBe('#F44336');
        });

        it('should return gray for MAINTENANCE status', () => {
            expect(getVehicleStatusColor('MAINTENANCE', true)).toBe('#9E9E9E');
        });

        it('should return blue for unknown status', () => {
            expect(getVehicleStatusColor('UNKNOWN', true)).toBe('#2196F3');
            expect(getVehicleStatusColor('', true)).toBe('#2196F3');
        });
    });
});
