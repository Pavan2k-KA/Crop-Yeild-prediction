export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  soilPh: number;
  timestamp: string;
}

export interface DiseaseResult {
  crop: string;
  disease: string;
  confidence: number;
  severity: 'Low' | 'Medium' | 'High';
  recommendations: string[];
}

export interface YieldPrediction {
  crop: string;
  predictedYield: number; // tons per hectare
  factors: {
    weather: string;
    soil: string;
    satellite: string;
  };
  confidence: number;
}
