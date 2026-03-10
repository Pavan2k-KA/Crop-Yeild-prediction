import React, { useState, useEffect, useRef } from 'react';
import { 
  Sprout, 
  Thermometer, 
  Droplets, 
  Wind, 
  Camera, 
  BarChart3, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  RefreshCw,
  Info,
  Leaf
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SensorData, DiseaseResult, YieldPrediction } from './types';
import { detectDisease, predictYield } from './services/geminiService';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'detection' | 'yield'>('dashboard');
  const [sensors, setSensors] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(false);
  const [diseaseResult, setDiseaseResult] = useState<DiseaseResult | null>(null);
  const [yieldResult, setYieldResult] = useState<YieldPrediction | null>(null);
  const [selectedCrop, setSelectedCrop] = useState('Rice');
  const [image, setImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const crops = ['Rice', 'Wheat', 'Maize', 'Tomato', 'Potato', 'Cotton', 'Sugarcane'];

  useEffect(() => {
    fetchSensors();
    const interval = setInterval(fetchSensors, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchSensors = async () => {
    try {
      const res = await fetch('/api/sensors');
      const data = await res.json();
      setSensors(data);
    } catch (e) {
      console.error("Failed to fetch sensors", e);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        analyzeDisease(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeDisease = async (base64: string) => {
    setLoading(true);
    setDiseaseResult(null);
    try {
      const result = await detectDisease(base64);
      setDiseaseResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handlePredictYield = async () => {
    if (!sensors) return;
    setLoading(true);
    setYieldResult(null);
    try {
      const result = await predictYield(selectedCrop, sensors);
      setYieldResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans pb-24">
      {/* Header */}
      <header className="bg-emerald-700 text-white p-6 rounded-b-3xl shadow-lg sticky top-0 z-50">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Sprout className="w-8 h-8" />
              AgriSmart AI
            </h1>
            <p className="text-emerald-100 text-sm">Precision Farming Assistant</p>
          </div>
          <div className="bg-emerald-600 p-2 rounded-full">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} onClick={fetchSensors} />
          </div>
        </div>
      </header>

      <main className="p-4 max-w-md mx-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Sensor Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center text-center">
                  <div className="bg-orange-100 p-3 rounded-full mb-2">
                    <Thermometer className="w-6 h-6 text-orange-600" />
                  </div>
                  <span className="text-stone-500 text-xs uppercase font-semibold tracking-wider">Temp</span>
                  <span className="text-2xl font-bold">{sensors?.temperature.toFixed(1)}°C</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center text-center">
                  <div className="bg-blue-100 p-3 rounded-full mb-2">
                    <Droplets className="w-6 h-6 text-blue-600" />
                  </div>
                  <span className="text-stone-500 text-xs uppercase font-semibold tracking-wider">Humidity</span>
                  <span className="text-2xl font-bold">{sensors?.humidity.toFixed(1)}%</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center text-center">
                  <div className="bg-emerald-100 p-3 rounded-full mb-2">
                    <Wind className="w-6 h-6 text-emerald-600" />
                  </div>
                  <span className="text-stone-500 text-xs uppercase font-semibold tracking-wider">Moisture</span>
                  <span className="text-2xl font-bold">{sensors?.soilMoisture.toFixed(1)}%</span>
                </div>
                <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-100 flex flex-col items-center text-center">
                  <div className="bg-purple-100 p-3 rounded-full mb-2">
                    <Info className="w-6 h-6 text-purple-600" />
                  </div>
                  <span className="text-stone-500 text-xs uppercase font-semibold tracking-wider">Soil pH</span>
                  <span className="text-2xl font-bold">{sensors?.soilPh.toFixed(1)}</span>
                </div>
              </div>

              {/* Status Card */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  Field Status
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-stone-50 rounded-xl">
                    <span className="text-stone-600">Irrigation</span>
                    <span className="text-emerald-600 font-semibold">Not Required</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-stone-50 rounded-xl">
                    <span className="text-stone-600">Pest Risk</span>
                    <span className="text-orange-600 font-semibold">Low</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-stone-50 rounded-xl">
                    <span className="text-stone-600">Last Sync</span>
                    <span className="text-stone-400 text-xs">{sensors ? new Date(sensors.timestamp).toLocaleTimeString() : '...'}</span>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-3">
                <button 
                  onClick={() => setActiveTab('detection')}
                  className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold flex justify-between items-center hover:bg-emerald-700 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <Camera className="w-5 h-5" />
                    Detect Disease
                  </span>
                  <ChevronRight className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setActiveTab('yield')}
                  className="w-full bg-stone-800 text-white p-4 rounded-2xl font-bold flex justify-between items-center hover:bg-stone-900 transition-colors"
                >
                  <span className="flex items-center gap-3">
                    <BarChart3 className="w-5 h-5" />
                    Predict Yield
                  </span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'detection' && (
            <motion.div
              key="detection"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h2 className="text-xl font-bold mb-2">Disease Detection</h2>
                <p className="text-stone-500 text-sm mb-6">Upload or take a photo of the infected leaf for AI analysis.</p>
                
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square bg-stone-50 border-2 border-dashed border-stone-200 rounded-3xl flex flex-col items-center justify-center cursor-pointer overflow-hidden relative"
                >
                  {image ? (
                    <img src={image} alt="Uploaded leaf" className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <Camera className="w-12 h-12 text-stone-300 mb-2" />
                      <span className="text-stone-400 font-medium">Tap to capture leaf</span>
                    </>
                  )}
                  {loading && (
                    <div className="absolute inset-0 bg-white/80 flex items-center justify-center">
                      <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                    </div>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
              </div>

              {diseaseResult && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-emerald-700 font-bold text-lg">{diseaseResult.crop}</h3>
                      <p className="text-xl font-extrabold text-stone-900">{diseaseResult.disease}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      diseaseResult.severity === 'High' ? 'bg-red-100 text-red-700' :
                      diseaseResult.severity === 'Medium' ? 'bg-orange-100 text-orange-700' :
                      'bg-emerald-100 text-emerald-700'
                    }`}>
                      {diseaseResult.severity} Severity
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-stone-500 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    Confidence: {(diseaseResult.confidence * 100).toFixed(0)}%
                  </div>

                  <div className="pt-4 border-t border-stone-100">
                    <h4 className="font-bold text-stone-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-orange-500" />
                      Recommendations
                    </h4>
                    <ul className="space-y-2">
                      {diseaseResult.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-3 text-sm text-stone-600">
                          <span className="w-5 h-5 bg-stone-100 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">{i+1}</span>
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {activeTab === 'yield' && (
            <motion.div
              key="yield"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100">
                <h2 className="text-xl font-bold mb-2">Yield Prediction</h2>
                <p className="text-stone-500 text-sm mb-6">Select your crop to predict harvest yield based on current conditions.</p>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-2 block">Select Crop</label>
                    <div className="grid grid-cols-3 gap-2">
                      {crops.map(crop => (
                        <button
                          key={crop}
                          onClick={() => setSelectedCrop(crop)}
                          className={`p-2 rounded-xl text-sm font-medium transition-all ${
                            selectedCrop === crop 
                            ? 'bg-emerald-600 text-white shadow-md' 
                            : 'bg-stone-50 text-stone-600 hover:bg-stone-100'
                          }`}
                        >
                          {crop}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button 
                    onClick={handlePredictYield}
                    disabled={loading}
                    className="w-full bg-emerald-600 text-white p-4 rounded-2xl font-bold flex justify-center items-center gap-3 hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <BarChart3 className="w-5 h-5" />}
                    Calculate Predicted Yield
                  </button>
                </div>
              </div>

              {yieldResult && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white p-6 rounded-3xl shadow-sm border border-stone-100 space-y-6"
                >
                  <div className="text-center">
                    <span className="text-stone-400 text-xs font-bold uppercase tracking-widest">Estimated Yield for {yieldResult.crop}</span>
                    <div className="text-4xl font-black text-emerald-700 mt-1">
                      {yieldResult.predictedYield.toFixed(1)} <span className="text-lg font-normal text-stone-400">tons/ha</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                      <div className="flex items-center gap-3 mb-1">
                        <Wind className="w-4 h-4 text-blue-500" />
                        <span className="text-xs font-bold text-stone-400 uppercase">Weather Impact</span>
                      </div>
                      <p className="text-sm font-medium text-stone-700">{yieldResult.factors.weather}</p>
                    </div>
                    <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                      <div className="flex items-center gap-3 mb-1">
                        <Leaf className="w-4 h-4 text-emerald-500" />
                        <span className="text-xs font-bold text-stone-400 uppercase">Soil Health</span>
                      </div>
                      <p className="text-sm font-medium text-stone-700">{yieldResult.factors.soil}</p>
                    </div>
                    <div className="p-4 bg-stone-50 rounded-2xl border border-stone-100">
                      <div className="flex items-center gap-3 mb-1">
                        <BarChart3 className="w-4 h-4 text-purple-500" />
                        <span className="text-xs font-bold text-stone-400 uppercase">Satellite Index</span>
                      </div>
                      <p className="text-sm font-medium text-stone-700">{yieldResult.factors.satellite}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-2 text-stone-400 text-xs">
                    <Info className="w-3 h-3" />
                    Prediction Confidence: {(yieldResult.confidence * 100).toFixed(0)}%
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 px-6 py-4 flex justify-between items-center z-50 shadow-[0_-4px_20px_rgba(0,0,0,0.05)]">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'dashboard' ? 'text-emerald-600' : 'text-stone-400'}`}
        >
          <Sprout className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('detection')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'detection' ? 'text-emerald-600' : 'text-stone-400'}`}
        >
          <Camera className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Detect</span>
        </button>
        <button 
          onClick={() => setActiveTab('yield')}
          className={`flex flex-col items-center gap-1 transition-colors ${activeTab === 'yield' ? 'text-emerald-600' : 'text-stone-400'}`}
        >
          <BarChart3 className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Yield</span>
        </button>
      </nav>
    </div>
  );
}
