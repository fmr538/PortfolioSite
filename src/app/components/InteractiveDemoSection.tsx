import { useState } from 'react';
import { DataVisualization } from './DataVisualization';
import { BarChart3, TrendingUp, Target } from 'lucide-react';

export function InteractiveDemoSection() {
  const [selectedModel, setSelectedModel] = useState<'linear' | 'kmeans' | 'neural'>('linear');
  const [prediction, setPrediction] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState(50);

  const runPrediction = () => {
    // Simulate different model predictions
    let result = 0;
    switch (selectedModel) {
      case 'linear':
        result = inputValue * 1.5 + 20;
        break;
      case 'kmeans':
        result = Math.floor(inputValue / 25);
        break;
      case 'neural':
        result = Math.sin(inputValue / 10) * 50 + 50;
        break;
    }
    setPrediction(Math.round(result * 100) / 100);
  };

  return (
    <section
      id="demo"
      className="min-h-screen bg-black text-white relative overflow-hidden"
    >
      <div className="relative z-10 container mx-auto px-6 py-20 md:ml-64">
        <h2 className="text-6xl mb-4 text-orange-500">Interactive Demo</h2>
        <p className="text-gray-400 mb-12 max-w-2xl">
          Explore machine learning models in real-time. Adjust parameters and see
          instant predictions.
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Interactive Controls */}
          <div className="bg-zinc-900 rounded-2xl p-8 border border-zinc-800">
            <h3 className="text-2xl mb-6">Model Playground</h3>

            {/* Model Selection */}
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-3">
                Select Model
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setSelectedModel('linear')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedModel === 'linear'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-zinc-700 hover:border-zinc-600'
                  }`}
                >
                  <BarChart3 className="mx-auto mb-2" size={24} />
                  <div className="text-xs">Linear</div>
                </button>
                <button
                  onClick={() => setSelectedModel('kmeans')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedModel === 'kmeans'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-zinc-700 hover:border-zinc-600'
                  }`}
                >
                  <Target className="mx-auto mb-2" size={24} />
                  <div className="text-xs">K-Means</div>
                </button>
                <button
                  onClick={() => setSelectedModel('neural')}
                  className={`p-4 rounded-lg border-2 transition-all ${
                    selectedModel === 'neural'
                      ? 'border-orange-500 bg-orange-500/10'
                      : 'border-zinc-700 hover:border-zinc-600'
                  }`}
                >
                  <TrendingUp className="mx-auto mb-2" size={24} />
                  <div className="text-xs">Neural</div>
                </button>
              </div>
            </div>

            {/* Input Slider */}
            <div className="mb-6">
              <label className="block text-sm text-gray-400 mb-3">
                Input Value: <span className="text-white">{inputValue}</span>
              </label>
              <input
                type="range"
                min="0"
                max="100"
                value={inputValue}
                onChange={(e) => setInputValue(Number(e.target.value))}
                className="w-full h-2 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
              />
            </div>

            {/* Run Button */}
            <button
              onClick={runPrediction}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg transition-colors mb-6"
            >
              Run Prediction
            </button>

            {/* Result */}
            {prediction !== null && (
              <div className="bg-zinc-800 rounded-lg p-6 border border-orange-500/30">
                <div className="text-sm text-gray-400 mb-2">Prediction Result</div>
                <div className="text-4xl text-orange-500">{prediction}</div>
                <div className="text-xs text-gray-500 mt-2">
                  Model: {selectedModel.toUpperCase()}
                </div>
              </div>
            )}
          </div>

          {/* Visualization */}
          <div className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800">
            <div className="h-full min-h-[500px]">
              <DataVisualization />
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
            <h4 className="text-orange-500 mb-2">Real-time Processing</h4>
            <p className="text-sm text-gray-400">
              See predictions update instantly as you adjust parameters
            </p>
          </div>
          <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
            <h4 className="text-orange-500 mb-2">Multiple Models</h4>
            <p className="text-sm text-gray-400">
              Compare different ML algorithms side by side
            </p>
          </div>
          <div className="bg-zinc-900 p-6 rounded-lg border border-zinc-800">
            <h4 className="text-orange-500 mb-2">Visual Feedback</h4>
            <p className="text-sm text-gray-400">
              Understand model behavior through interactive visualization
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
