import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { DecisionEngine } from './services/DecisionEngine';
import { IncidentRequest, DecisionResponse } from './types/DecisionTypes';

// Load environment variables
dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Decision Engine
const decisionEngine = new DecisionEngine();

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    service: 'SDMIS Decision Engine',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

// Main decision endpoint
app.post('/api/decision/analyze', async (req, res) => {
  try {
    const incidentRequest: IncidentRequest = req.body;
    
    console.log('🔍 [Decision Engine] Analyzing incident:', {
      type: incidentRequest.incident.type,
      severity: incidentRequest.incident.severity,
      location: `${incidentRequest.incident.latitude}, ${incidentRequest.incident.longitude}`,
      availableVehicles: incidentRequest.availableVehicles.length
    });

    const decision: DecisionResponse = await decisionEngine.analyzeIncident(incidentRequest);
    
    console.log('✅ [Decision Engine] Decision made:', {
      recommendedVehicles: decision.recommendedVehicles.length,
      totalScore: decision.recommendedVehicles.reduce((sum, v) => sum + v.score, 0)
    });

    res.json(decision);
  } catch (error) {
    console.error('❌ [Decision Engine] Error:', error);
    res.status(500).json({
      error: 'Decision analysis failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Vehicle requirements endpoint
app.post('/api/decision/requirements', (req, res) => {
  try {
    const { incident } = req.body;
    const requirements = decisionEngine.calculateRequirements(incident);
    
    console.log('📋 [Decision Engine] Requirements calculated:', requirements);
    
    res.json(requirements);
  } catch (error) {
    console.error('❌ [Decision Engine] Requirements error:', error);
    res.status(500).json({
      error: 'Requirements calculation failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 SDMIS Decision Engine running on port ${port}`);
  console.log(`📊 Health check: http://localhost:${port}/health`);
  console.log(`🧠 Decision API: http://localhost:${port}/api/decision/analyze`);
});

export { DecisionEngine };
export * from './types/DecisionTypes';