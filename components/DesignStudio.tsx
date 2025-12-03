import React, { useState } from 'react';
import { InventionContext } from '../types';
import { generateBlueprint } from '../services/geminiService';

interface Props {
  invention: InventionContext;
  onUpdate: (updated: InventionContext) => void;
}

const DesignStudio: React.FC<Props> = ({ invention, onUpdate }) => {
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!invention.visualDescription) return;
    setLoading(true);
    try {
      const url = await generateBlueprint(invention.visualDescription);
      onUpdate({ ...invention, imageUrl: url });
    } catch (e) {
      console.error(e);
      alert("Failed to generate blueprint.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-6">
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl font-bold text-teal-400">Design Studio</h2>
          <p className="text-slate-400">Visualizing <span className="text-white font-semibold">{invention.name}</span></p>
        </div>
        <button
            onClick={handleGenerate}
            disabled={loading}
            className="bg-teal-600 hover:bg-teal-500 disabled:bg-slate-700 text-white px-5 py-2 rounded-lg font-medium transition-colors shadow-lg shadow-teal-500/20"
          >
            {loading ? 'Rendering Blueprint...' : invention.imageUrl ? 'Regenerate Blueprint' : 'Generate Blueprint'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 flex-grow">
        {/* Specs Panel */}
        <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 overflow-y-auto">
          <h3 className="text-xl font-semibold text-slate-200 mb-4 flex items-center">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
            Technical Specifications
          </h3>
          <div className="space-y-4">
            <div className="p-4 bg-slate-900 rounded-lg border border-slate-700/50">
              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Visual Description</label>
              <p className="text-slate-300 text-sm">{invention.visualDescription}</p>
            </div>
            <div className="p-4 bg-slate-900 rounded-lg border border-slate-700/50">
              <label className="block text-xs uppercase tracking-wider text-slate-500 mb-1">Technical Details</label>
              <p className="text-slate-300 text-sm whitespace-pre-line">{invention.technicalSpecs}</p>
            </div>
          </div>
        </div>

        {/* Visual Panel */}
        <div className="bg-slate-900 rounded-xl border-2 border-dashed border-slate-700 flex items-center justify-center relative overflow-hidden group">
          {invention.imageUrl ? (
            <>
              <img src={invention.imageUrl} alt="Blueprint" className="max-w-full max-h-full object-contain shadow-2xl" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center pb-6">
                <a href={invention.imageUrl} download="blueprint.png" className="text-white bg-slate-800/80 px-4 py-2 rounded-full backdrop-blur-sm hover:bg-white hover:text-slate-900 transition-colors">
                  Download Blueprint
                </a>
              </div>
            </>
          ) : (
            <div className="text-center p-8">
              <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl">
                🎨
              </div>
              <p className="text-slate-500 font-medium">No blueprint generated yet.</p>
              <p className="text-slate-600 text-sm mt-2">Click generate to visualize your invention.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DesignStudio;