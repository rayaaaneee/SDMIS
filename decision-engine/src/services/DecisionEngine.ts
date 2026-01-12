import { Incident, Vehicle, VehicleRequirements, VehicleScore, IncidentRequest, DecisionResponse } from '../types/DecisionTypes';

export class DecisionEngine {
  
  /**
   * Main method to analyze an incident and recommend vehicles
   */
  async analyzeIncident(request: IncidentRequest): Promise<DecisionResponse> {
    const startTime = Date.now();
    
    // Calculate requirements based on incident
    const requirements = this.calculateRequirements(request.incident);
    
    // Score and rank vehicles
    const scoredVehicles = this.scoreVehicles(request.incident, request.availableVehicles, requirements);
    
    // Sort by score (highest first)
    const recommendedVehicles = scoredVehicles.sort((a, b) => b.score - a.score);
    
    const processingTime = Date.now() - startTime;
    
    return {
      incident: request.incident,
      requirements,
      recommendedVehicles,
      analysis: {
        totalVehiclesAnalyzed: request.availableVehicles.length,
        averageDistance: this.calculateAverageDistance(scoredVehicles),
        averageScore: this.calculateAverageScore(scoredVehicles),
        processingTime
      },
      timestamp: new Date().toISOString()
    };
  }

  /**
   * Calculate vehicle requirements based on incident type and severity
   */
  calculateRequirements(incident: Incident): VehicleRequirements {
    const type = incident.type.toLowerCase();
    const severity = incident.severity || 1;
    
    let requirements: VehicleRequirements = {
      besoinEau: 0,
      besoinEchelle: false,
      besoinMedecin: false,
      priorite: 'LOW'
    };

    // Use incident's specific requirements if available
    if (incident.besoinEau !== undefined) {
      requirements.besoinEau = incident.besoinEau;
    }
    if (incident.besoinEchelle !== undefined) {
      requirements.besoinEchelle = incident.besoinEchelle;
    }
    if (incident.besoinMedecin !== undefined) {
      requirements.besoinMedecin = incident.besoinMedecin;
    }

    // If no specific requirements, calculate based on type
    if (incident.besoinEau === undefined && incident.besoinEchelle === undefined && incident.besoinMedecin === undefined) {
      if (type.includes('fire') || type.includes('feu') || type.includes('incendie')) {
        requirements.besoinEau = severity >= 3 ? 3000 : 1500;
        requirements.besoinEchelle = type.includes('building') || type.includes('immeuble');
        requirements.besoinMedecin = false;
        requirements.priorite = severity >= 3 ? 'HIGH' : 'MEDIUM';
      } else if (type.includes('malaise') || type.includes('medical') || type.includes('urgence')) {
        requirements.besoinEau = 0;
        requirements.besoinEchelle = false;
        requirements.besoinMedecin = true;
        requirements.priorite = severity >= 3 ? 'CRITICAL' : 'HIGH';
      } else if (type.includes('accident') || type.includes('sauvetage')) {
        requirements.besoinEau = 500;
        requirements.besoinEchelle = true;
        requirements.besoinMedecin = true;
        requirements.priorite = 'HIGH';
      } else if (type.includes('hazmat') || type.includes('dangereuses')) {
        requirements.besoinEau = 2000;
        requirements.besoinEchelle = false;
        requirements.besoinMedecin = true;
        requirements.priorite = 'CRITICAL';
      } else {
        requirements.besoinEau = 1000;
        requirements.besoinEchelle = false;
        requirements.besoinMedecin = false;
        requirements.priorite = 'MEDIUM';
      }
    }

    // Set priority based on severity if not already set
    if (severity >= 4) {
      requirements.priorite = 'CRITICAL';
    } else if (severity >= 3) {
      requirements.priorite = 'HIGH';
    } else if (severity >= 2) {
      requirements.priorite = 'MEDIUM';
    }

    return requirements;
  }

  /**
   * Score vehicles based on incident requirements
   */
  private scoreVehicles(incident: Incident, vehicles: Vehicle[], requirements: VehicleRequirements): VehicleScore[] {
    return vehicles.map(vehicle => {
      const distance = this.calculateDistance(incident.latitude, incident.longitude, vehicle.latitude, vehicle.longitude);
      const travelTime = this.estimateTravelTime(distance);
      
      let score = 0;
      const reasons: string[] = [];
      
      // Distance score (40% weight) - closer is better
      const distanceScore = Math.max(0, 100 - (distance * 10)); // Plus pénalisant : -10 points par km
      score += distanceScore * 0.4;
      reasons.push(`Distance: ${distance.toFixed(1)}km (${distanceScore.toFixed(0)} pts)`);
      
      // Specialization score (40% weight)
      let specializationScore = 0;
      const vehicleType = (vehicle.type || '').toUpperCase();
      
      // Water requirement check
      if (requirements.besoinEau > 0) {
        const vehicleWater = vehicle.waterCapacity || 0;
        if (vehicleWater >= requirements.besoinEau) {
          specializationScore += 50;
          reasons.push(`Eau: ${vehicleWater}L >= ${requirements.besoinEau}L requis (+50 pts)`);
        } else if (vehicleWater > 0) {
          specializationScore += 20;
          reasons.push(`Eau: ${vehicleWater}L < ${requirements.besoinEau}L requis (+20 pts)`);
        } else {
          specializationScore -= 30;
          reasons.push(`Pas d'eau disponible (-30 pts)`);
        }
      }
      
      // Medical requirement check
      if (requirements.besoinMedecin) {
        if (vehicle.estMedicalise || vehicleType === 'VSAV') {
          specializationScore += 60; // Bonus plus important pour médical
          reasons.push(`Véhicule médicalisé (+60 pts)`);
        } else {
          specializationScore -= 30; // Pénalité plus forte si pas médicalisé
          reasons.push(`Non médicalisé (-30 pts)`);
        }
      } else {
        // Si pas besoin médical, léger bonus pour les véhicules médicalisés (polyvalence)
        if (vehicle.estMedicalise || vehicleType === 'VSAV') {
          specializationScore += 10;
          reasons.push(`Véhicule médicalisé - polyvalent (+10 pts)`);
        }
      }
      
      // Ladder requirement check
      if (requirements.besoinEchelle) {
        if (vehicleType === 'ECHELLE-PIVOTANTE-AUTO' || vehicleType === 'EPA') {
          specializationScore += 40;
          const portee = vehicle.porteeEchelle || 0;
          reasons.push(`Échelle ${portee}m (+40 pts)`);
        } else {
          specializationScore -= 10;
          reasons.push(`Pas d'échelle (-10 pts)`);
        }
      }
      
      // Vehicle type bonus
      if (vehicleType === 'FOURGON-POMPE-TONNE' || vehicleType === 'FPT') {
        specializationScore += 10;
        reasons.push(`FPT polyvalent (+10 pts)`);
      } else if (vehicleType === 'CAMION-CITERNE-FEUX' || vehicleType === 'CCF') {
        specializationScore += 15;
        reasons.push(`CCF grande capacité (+15 pts)`);
      }
      
      score += Math.max(0, specializationScore) * 0.4;
      
      // Availability score (20% weight)
      let availabilityScore = 0;
      const status = (vehicle.status || '').toUpperCase();
      
      if (status === 'CASERNE') {
        availabilityScore = 100;
        reasons.push(`En caserne (+100 pts)`);
      } else if (status === 'PATROUILLE') {
        availabilityScore = 95; // Légèrement moins que caserne mais très bon
        reasons.push(`En patrouille (+95 pts)`);
      } else if (status === 'EN_ROUTE') {
        availabilityScore = 20;
        reasons.push(`En route (+20 pts)`);
      } else if (status === 'SUR_INTERVENTION') {
        availabilityScore = 10;
        reasons.push(`En intervention (+10 pts)`);
      } else {
        availabilityScore = 50;
        reasons.push(`Statut inconnu (+50 pts)`);
      }
      
      score += availabilityScore * 0.2;
      
      return {
        vehicle,
        score: Math.round(score),
        distance,
        travelTime,
        reasons,
        distanceScore: Math.round(distanceScore),
        specializationScore: Math.round(specializationScore),
        availabilityScore: Math.round(availabilityScore)
      };
    });
  }

  /**
   * Calculate distance between two points using Haversine formula
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth's radius in kilometers
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  /**
   * Estimate travel time based on distance
   */
  private estimateTravelTime(distance: number): number {
    // Assume average speed of 50 km/h for emergency vehicles in urban areas
    return (distance / 50) * 60; // Return time in minutes
  }

  /**
   * Convert degrees to radians
   */
  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  /**
   * Calculate average distance of scored vehicles
   */
  private calculateAverageDistance(vehicles: VehicleScore[]): number {
    if (vehicles.length === 0) return 0;
    const totalDistance = vehicles.reduce((sum, v) => sum + v.distance, 0);
    return Math.round((totalDistance / vehicles.length) * 100) / 100;
  }

  /**
   * Calculate average score of vehicles
   */
  private calculateAverageScore(vehicles: VehicleScore[]): number {
    if (vehicles.length === 0) return 0;
    const totalScore = vehicles.reduce((sum, v) => sum + v.score, 0);
    return Math.round((totalScore / vehicles.length) * 100) / 100;
  }
}