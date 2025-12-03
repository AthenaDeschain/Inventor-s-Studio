import React, { useState } from 'react';
import { InventionContext } from '../types';
import { draftPatent } from '../services/geminiService';

interface Props {
  invention: InventionContext;
}

const PatentOffice: React.FC<Props> = ({ invention }) => {
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDraft = async () => {
    setLoading(true);
    try {
      const text = await draftPatent(invention);
      setDraft(text);
    } catch (e) {
      console.error(e);
      alert("Failed to draft patent.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
            <h2 className="text-3xl font-bold text-purple-400">IP & Patent Assistant</h2>
            <p className="text-slate-400">Drafting provisional application for <span className="text-white">{invention.name}</span>.</p>
        </div>
        <button
            onClick={handleDraft}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-500 disabled:bg-slate-700 text-white px-6 py-3 rounded-lg font-bold shadow-lg shadow-purple-500/20"
        >
            {loading ? 'Drafting Legalese...' : draft ? 'Redraft Application' : 'Generate Application'}
        </button>
      </div>

      <div className="flex-grow bg-slate-100 rounded-xl p-8 overflow-y-auto text-slate-900 font-serif shadow-inner border border-slate-300">
        {draft ? (
          <div className="prose prose-slate max-w-none whitespace-pre-line">
            {draft}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <svg className="w-16 h-16 mb-4 opacity-30 text-slate-500" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6zM6 20V4h7v5h5v11H6z"/></svg>
            <p className="font-sans">No patent draft generated.</p>
            <p className="font-sans text-sm mt-1">Click the button to generate a provisional patent structure.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PatentOffice;