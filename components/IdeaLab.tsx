import React, { useState } from 'react';
import { InventionContext } from '../types';
import { refineIdea } from '../services/geminiService';

interface Props {
  onInventionCreated: (invention: InventionContext) => void;
}

const IdeaLab: React.FC<Props> = ({ onInventionCreated }) => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBrainstorm = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    try {
      const result = await refineIdea(input);
      onInventionCreated(result);
    } catch (e) {
      setError("Failed to refine idea. Please try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-indigo-400 mb-4">The Idea Lab</h2>
        <p className="text-slate-400">Describe your invention in plain English. We'll structure it into a technical concept.</p>
      </div>

      <div className="bg-slate-800 rounded-xl p-6 shadow-lg border border-slate-700">
        <textarea
          className="w-full h-40 bg-slate-900 border border-slate-600 rounded-lg p-4 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all placeholder-slate-500"
          placeholder="e.g., A self-watering plant pot that uses solar power to condense moisture from the air..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        
        {error && <p className="text-red-400 mt-2 text-sm">{error}</p>}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleBrainstorm}
            disabled={loading || !input}
            className={`px-6 py-3 rounded-lg font-semibold flex items-center space-x-2 transition-all ${
              loading 
                ? 'bg-slate-700 text-slate-500 cursor-not-allowed' 
                : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/30'
            }`}
          >
            {loading ? (
              <>
                <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Processing Idea...</span>
              </>
            ) : (
              <>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z" clipRule="evenodd" />
                </svg>
                <span>Materialize Concept</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { icon: "💡", title: "Brainstorm", desc: "Start with a vague thought." },
          { icon: "🔧", title: "Refine", desc: "Get specs & technical details." },
          { icon: "🚀", title: "Launch", desc: "Move to design & patenting." }
        ].map((item, i) => (
          <div key={i} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50">
            <div className="text-2xl mb-2">{item.icon}</div>
            <h3 className="font-semibold text-slate-200">{item.title}</h3>
            <p className="text-sm text-slate-400">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IdeaLab;