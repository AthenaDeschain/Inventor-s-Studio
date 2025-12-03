import React, { useState } from 'react';
import { InventionContext, NoveltyReport } from '../types';
import { checkNovelty } from '../services/geminiService';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

interface Props {
  invention: InventionContext;
}

const NoveltyCheck: React.FC<Props> = ({ invention }) => {
  const [report, setReport] = useState<NoveltyReport | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheck = async () => {
    setLoading(true);
    try {
      const result = await checkNovelty(invention);
      setReport(result);
    } catch (e) {
      console.error(e);
      alert("Search failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const scoreData = report ? [
    { name: 'Unique', value: report.score },
    { name: 'Common', value: 100 - report.score }
  ] : [];

  const COLORS = ['#10b981', '#334155'];

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="text-center mb-10">
        <h2 className="text-3xl font-bold text-amber-400 mb-2">Prior Art & Novelty Search</h2>
        <p className="text-slate-400">Searching global patent databases and public domains for conflicts with <span className="text-white">{invention.name}</span>.</p>
      </div>

      {!report && (
        <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-slate-700 border-dashed">
          <button
            onClick={handleCheck}
            disabled={loading}
            className="bg-amber-500 hover:bg-amber-600 disabled:bg-slate-700 text-slate-900 disabled:text-slate-500 font-bold px-8 py-4 rounded-full text-lg shadow-lg shadow-amber-500/20 transition-all transform hover:scale-105"
          >
            {loading ? 'Scouring the Web...' : 'Run Novelty Check'}
          </button>
          <p className="mt-4 text-slate-500 text-sm">Powered by Google Search Grounding</p>
        </div>
      )}

      {report && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Score Card */}
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg col-span-1">
            <h3 className="text-lg font-semibold text-slate-300 mb-4 text-center">Novelty Score</h3>
            <div className="h-48 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={scoreData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    paddingAngle={5}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {scoreData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className={`text-4xl font-bold ${report.score > 70 ? 'text-emerald-400' : report.score > 40 ? 'text-amber-400' : 'text-red-400'}`}>
                  {report.score}
                </span>
                <span className="text-xs text-slate-500 uppercase tracking-widest">/ 100</span>
              </div>
            </div>
            <div className="text-center mt-4">
               {report.isNovel ? 
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 text-sm font-bold">Likely Patentable</span>
                : <span className="inline-block px-3 py-1 rounded-full bg-red-500/20 text-red-400 border border-red-500/50 text-sm font-bold">High Conflict Risk</span>
               }
            </div>
          </div>

          {/* Analysis */}
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg col-span-1 md:col-span-2">
            <h3 className="text-lg font-semibold text-slate-300 mb-4">Search Analysis</h3>
            <div className="prose prose-invert prose-sm max-h-64 overflow-y-auto pr-2">
                <p className="whitespace-pre-wrap text-slate-300">{report.analysis}</p>
            </div>
          </div>

          {/* Existing Patents / Sources */}
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg col-span-1 md:col-span-3">
             <h3 className="text-lg font-semibold text-slate-300 mb-4">Related Prior Art & Sources</h3>
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {report.existingPatents.length > 0 ? report.existingPatents.map((pat, idx) => (
                    <a key={idx} href={pat.url} target="_blank" rel="noopener noreferrer" className="block p-4 bg-slate-900 hover:bg-slate-700 rounded-lg border border-slate-700 transition-colors group">
                        <div className="flex justify-between items-start">
                            <h4 className="font-medium text-indigo-400 group-hover:text-indigo-300 truncate pr-4">{pat.title}</h4>
                            <svg className="w-4 h-4 text-slate-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path></svg>
                        </div>
                        <p className="text-xs text-slate-500 mt-2 truncate">{pat.url}</p>
                    </a>
                )) : (
                    <p className="text-slate-500 col-span-2 text-center py-4">No direct web links returned for this query context.</p>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NoveltyCheck;