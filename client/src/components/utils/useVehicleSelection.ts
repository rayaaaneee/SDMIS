import { useCallback } from "react";
import type { Vehicle } from "./useVehicles";
import type { Incident } from "@/types/domain";
import type { CalculatedRoute } from "./useRoutes";

export interface VehicleScore {
    vehicle: Vehicle;
    route?: CalculatedRoute;
    score: number;
    reasons: string[];
    distanceScore: number;
    specializationScore: number;
    availabilityScore: number;
}

export function useVehicleSelection() {

    const calculateVehicleScore = useCallback((
        vehicle: Vehicle,
        incident: Incident,
        route?: CalculatedRoute
    ): VehicleScore => {
        let score = 0;
        const reasons: string[] = [];

        // Score de distance (plus proche = meilleur)
        let distanceScore = 0;
        if (route) {
            const timeInMinutes = route.info.durationValue / 60;
            if (timeInMinutes <= 5) {
                distanceScore = 100;
                reasons.push("🚀 Très proche (≤5min)");
            } else if (timeInMinutes <= 10) {
                distanceScore = 80;
                reasons.push("⚡ Proche (≤10min)");
            } else if (timeInMinutes <= 15) {
                distanceScore = 60;
                reasons.push("🚗 Distance modérée (≤15min)");
            } else {
                distanceScore = Math.max(20, 60 - (timeInMinutes - 15) * 2);
                reasons.push(`🛣️ Distance: ${route.info.duration}`);
            }
        } else {
            distanceScore = 50; // Score neutre si pas de route
        }

        // ALGORITHME SELON LE GRAPHIQUE : FILTRAGE STRICT PAR ÉQUIPEMENTS
        const incidentType = (incident.type || '').toLowerCase();
        const vehicleType = (vehicle.type || '').toUpperCase();
        let specializationScore = 0;
        let isAdapted = false;

        // Utiliser les besoins réels de l'incident si disponibles
        const needsWater = (incident.besoinEau ?? 0) > 0;
        const needsLadder = incident.besoinEchelle === true;
        const needsMedical = incident.besoinMedecin === true;
        const waterNeeded = incident.besoinEau ?? 0;

        // Si pas de besoins définis, utiliser le type d'incident (fallback)
        const isFireIncident = incidentType.includes('feu') || incidentType.includes('fire') || incidentType.includes('incendie');
        const isMedicalIncident = incidentType.includes('malaise') || incidentType.includes('medical') || incidentType.includes('urgence');
        const isRescueIncident = incidentType.includes('accident') || incidentType.includes('sauvetage');

        if (needsWater || isFireIncident) {

            // Déterminer les besoins finaux (besoins explicites OU type d'incident)
            const finalNeedsWater = needsWater || isFireIncident;
            const finalNeedsMedical = needsMedical || isMedicalIncident;
            const finalNeedsLadder = needsLadder || isRescueIncident;
            const finalWaterNeeded = waterNeeded > 0 ? waterNeeded : (isFireIncident ? 2000 : 0);

            console.log(`🔍 Analyse véhicule ${vehicle.radioName || vehicle.id} pour incident ${incidentType}:`, {
                besoinsExplicites: { eau: needsWater, medical: needsMedical, echelle: needsLadder },
                typeIncident: { feu: isFireIncident, medical: isMedicalIncident, sauvetage: isRescueIncident },
                besoinsFinaux: { eau: finalNeedsWater, medical: finalNeedsMedical, echelle: finalNeedsLadder, eauQuantite: finalWaterNeeded }
            });

            if (finalNeedsWater) {
                // INCIDENT NÉCESSITANT DE L'EAU
                if (vehicleType === 'FOURGON-POMPE-TONNE' || vehicleType === 'FPT') {
                    const vehicleWater = vehicle.waterCapacity || 0;
                    if (vehicleWater >= finalWaterNeeded && vehicleWater >= 2000) {
                        specializationScore = 100;
                        isAdapted = true;
                        reasons.push(`🔥 FPT avec ${vehicleWater}L - PARFAIT (besoin: ${finalWaterNeeded}L)`);
                    } else if (vehicleWater >= Math.max(finalWaterNeeded * 0.7, 1000)) {
                        specializationScore = 80;
                        isAdapted = true;
                        reasons.push(`🔥 FPT avec ${vehicleWater}L - Correct (besoin: ${finalWaterNeeded}L)`);
                    } else if (vehicleWater > 0) {
                        specializationScore = 50;
                        isAdapted = true;
                        reasons.push(`⚠️ FPT avec seulement ${vehicleWater}L (besoin: ${finalWaterNeeded}L)`);
                    } else {
                        specializationScore = 10;
                        isAdapted = false;
                        reasons.push(`❌ FPT SANS EAU - Inutile (besoin: ${finalWaterNeeded}L) !`);
                    }
                } else if (vehicleType === 'CAMION-CITERNE-FEUX' || vehicleType === 'CCF') {
                    specializationScore = 100;
                    isAdapted = true;
                    reasons.push(`🚛 Camion Citerne - EXCELLENT (besoin: ${finalWaterNeeded}L)`);
                } else {
                    // VSAV, EPA, autres véhicules = EXCLUS pour incidents nécessitant de l'eau
                    specializationScore = 5;
                    isAdapted = false;
                    reasons.push(`❌ ${vehicleType || 'Véhicule'} INADAPTÉ - Pas d'eau (besoin: ${finalWaterNeeded}L) !`);
                }
            } else if (finalNeedsMedical) {
                // INCIDENT NÉCESSITANT DU MÉDICAL
                if (vehicle.estMedicalise || vehicleType === 'VSAV') {
                    specializationScore = 100;
                    isAdapted = true;
                    reasons.push("🏥 VÉHICULE MÉDICALISÉ - Parfait pour urgence médicale");
                } else {
                    specializationScore = 20;
                    isAdapted = false;
                    reasons.push("⚠️ VÉHICULE NON MÉDICALISÉ - Pas optimal pour urgence médicale");
                }
            } else if (finalNeedsLadder) {
                // INCIDENT NÉCESSITANT UNE ÉCHELLE
                if (vehicleType === 'ECHELLE-PIVOTANTE-AUTO' || vehicleType === 'EPA') {
                    specializationScore = 90;
                    isAdapted = true;
                    reasons.push("🪜 Échelle - Excellent pour sauvetage");
                    if (vehicle.porteeEchelle && vehicle.porteeEchelle >= 30) {
                        specializationScore += 10;
                        reasons.push(`🪜 Portée: ${vehicle.porteeEchelle}m - Parfait`);
                    }
                } else if (vehicleType === 'FOURGON-POMPE-TONNE' || vehicleType === 'FPT') {
                    specializationScore = 70;
                    isAdapted = true;
                    reasons.push("🚒 FPT - Polyvalent pour sauvetage");
                } else if (vehicle.estMedicalise || vehicleType === 'VSAV') {
                    specializationScore = 75;
                    isAdapted = true;
                    reasons.push("🏥 Véhicule médicalisé - Bon si blessés");
                } else {
                    specializationScore = 50;
                    isAdapted = true;
                    reasons.push("🚐 Véhicule adapté");
                }
            } else {
                // Incident générique
                if (vehicleType === 'FOURGON-POMPE-TONNE' || vehicleType === 'FPT') {
                    specializationScore = 80;
                    isAdapted = true;
                    reasons.push("🚒 FPT - Véhicule polyvalent");
                } else if (vehicle.estMedicalise || vehicleType === 'VSAV') {
                    specializationScore = 75;
                    isAdapted = true;
                    reasons.push("🏥 VÉHICULE MÉDICALISÉ - Polyvalent");
                } else {
                    specializationScore = 60;
                    isAdapted = true;
                    reasons.push("🚐 Véhicule standard");
                }
            }

            // Score de disponibilité
            let availabilityScore = 0;
            const status = (vehicle.status || '').toUpperCase();
            if (status === 'CASERNE') {
                availabilityScore = 100;
                reasons.push("🏠 En caserne - Immédiatement disponible");
            } else if (status === 'PATROUILLE') {
                availabilityScore = 90;
                reasons.push("🚓 En patrouille - Rapidement disponible");
            } else if (status === 'EN_ROUTE') {
                availabilityScore = 10;
                reasons.push("🚨 Déjà en route - Non disponible");
            } else if (status === 'SUR_INTERVENTION') {
                availabilityScore = 5;
                reasons.push("🔥 En intervention - Non disponible");
            } else if (status === 'MAINTENANCE') {
                availabilityScore = 0;
                reasons.push("🔧 En maintenance - Indisponible");
            } else {
                availabilityScore = 50;
                reasons.push("❓ Statut inconnu");
            }

            // CALCUL FINAL SELON LE GRAPHIQUE
            if (!isAdapted) {
                // Véhicule inadapté = score très faible peu importe la distance
                score = Math.min(15, (specializationScore * 0.7) + (availabilityScore * 0.3));
                reasons.unshift("🚫 VÉHICULE INADAPTÉ - Score pénalisé");
            } else {
                // Véhicule adapté = calcul normal avec priorité distance
                if (route && specializationScore >= 80 && availabilityScore >= 80) {
                    // Véhicules bien équipés et disponibles : prioriser la rapidité
                    score = (distanceScore * 0.6) + (specializationScore * 0.3) + (availabilityScore * 0.1);
                    if (route.info.durationValue <= 300) { // ≤ 5 minutes
                        score += 5;
                        reasons.unshift("⚡ TRÈS RAPIDE - Bonus priorité");
                    }
                } else {
                    // Cas standard
                    score = (distanceScore * 0.4) + (specializationScore * 0.4) + (availabilityScore * 0.2);
                }
            }

            return {
                vehicle,
                route,
                score: Math.round(score),
                reasons,
                distanceScore: Math.round(distanceScore),
                specializationScore: Math.round(specializationScore),
                availabilityScore: Math.round(availabilityScore),
            };
        }, []);

    const rankVehicles = useCallback((
        vehicles: Vehicle[],
        incident: Incident,
        routes: Map<number, CalculatedRoute>
    ): VehicleScore[] => {
        const scores = vehicles.map(vehicle => {
            const route = vehicle.id ? routes.get(vehicle.id) : undefined;
            return calculateVehicleScore(vehicle, incident, route);
        });

        // Trier par score décroissant
        return scores.sort((a, b) => b.score - a.score);
    }, [calculateVehicleScore]);

    const getBestVehicle = useCallback((
        vehicles: Vehicle[],
        incident: Incident,
        routes: Map<number, CalculatedRoute>
    ): VehicleScore | null => {
        const ranked = rankVehicles(vehicles, incident, routes);
        return ranked.length > 0 ? ranked[0] : null;
    }, [rankVehicles]);

    return {
        calculateVehicleScore,
        rankVehicles,
        getBestVehicle,
    };
}