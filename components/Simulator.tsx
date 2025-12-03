import React, { useState } from 'react';
import { InventionContext, SimulationResult } from '../types';
import { runSimulation } from '../services/geminiService';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface Props {
  invention: InventionContext;
}

const Simulator: React.FC<Props> = ({ invention }) => {
  const [scenario, setScenario] = useState('');
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [loading, setLoading] = useState(false);

  const presets = [
    "Extreme heat (50°C) continuous operation",
    "Dropped from 2 meters onto concrete",
    "Mass production cost analysis",
    "User fatigue after 1 hour of use"
  ];

  const handleSimulate = async () => {
    if (!scenario) return;
    setLoading(true);
    try {
      const data = await runSimulation(invention, scenario);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("Simulation crashed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Critical': return '#ef4444';
      case 'Warning': return '#f59e0b';
      case 'Stable': return '#3b82f6';
      case 'Optimal': return '#10b981';
      default: return '#94a3b8';
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto h-full flex flex-col">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-rose-400">Feasibility Simulator</h2>
        <p className="text-slate-400">Stress-test <span className="text-white">{invention.name}</span> in virtual environments.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 col-span-1 lg:col-span-1">
          <label className="block text-sm font-medium text-slate-300 mb-2">Simulation Scenario</label>
          <textarea
            value={scenario}
            onChange={(e) => setScenario(e.target.value)}
            className="w-full bg-slate-900 border border-slate-600 rounded-lg p-3 text-white h-32 focus:ring-rose-500 focus:border-rose-500"
            placeholder="Describe a test case..."
          />
          <div className="mt-3 space-y-2">
            <p className="text-xs text-slate-500 uppercase font-bold">Presets</p>
            {presets.map((p, i) => (
              <button
                key={i}
                onClick={() => setScenario(p)}
                className="block w-full text-left text-xs bg-slate-700/50 hover:bg-slate-700 px-3 py-2 rounded text-slate-300 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
          <button
            onClick={handleSimulate}
            disabled={loading || !scenario}
            className="w-full mt-6 bg-rose-600 hover:bg-rose-500 disabled:bg-slate-700 text-white font-bold py-3 rounded-lg shadow-lg shadow-rose-600/20 transition-all"
          >
            {loading ? 'Simulating Physics...' : 'Run Simulation'}
          </button>
        </div>

        <div className="bg-slate-900 p-6 rounded-xl border border-slate-700 col-span-1 lg:col-span-2 relative min-h-[400px]">
          {!result ? (
            <div className="absolute inset-0 flex items-center justify-center text-slate-600">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"></path></svg>
                <p>Ready to compute</p>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col">
                <div className="flex-1 min-h-[250px] mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={result.metrics} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                        <XAxis type="number" domain={[0, 100]} stroke="#94a3b8" />
                        <YAxis dataKey="name" type="category" width={100} stroke="#cbd5e1" tick={{fontSize: 12}} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f1f5f9' }}
                            cursor={{fill: '#334155', opacity: 0.4}}
                        />
                        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={20}>
                            {result.metrics.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getStatusColor(entry.status)} />
                            ))}
                        </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-800 p-4 rounded-lg">
                        <h4 className="text-sm font-bold text-slate-400 uppercase mb-2">AI Feedback</h4>
                        <p className="text-sm text-slate-200">{result.feedback}</p>
                    </div>
                    <div className="bg-slate-800 p-4 rounded-lg">
                        <h4 className="text-sm font-bold text-slate-400 uppercase mb-2">Recommendations</h4>
                        <ul className="list-disc list-inside text-sm text-slate-200 space-y-1">
                            {result.recommendations.map((rec, i) => <li key={i}>{rec}</li>)}
                        </ul>
                    </div>
                </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Simulator;