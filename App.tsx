import React, { useState } from 'react';
import { AppView, InventionContext, NavItem } from './types';
import IdeaLab from './components/IdeaLab';
import DesignStudio from './components/DesignStudio';
import NoveltyCheck from './components/NoveltyCheck';
import Simulator from './components/Simulator';
import PatentOffice from './components/PatentOffice';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.IDEA_LAB);
  const [invention, setInvention] = useState<InventionContext | null>(null);

  const navItems: NavItem[] = [
    { id: AppView.IDEA_LAB, label: 'Idea Lab', icon: '💡', description: 'Brainstorm' },
    { id: AppView.DESIGN_STUDIO, label: 'Design', icon: '🎨', description: 'Visualize' },
    { id: AppView.NOVELTY_CHECK, label: 'Novelty', icon: '🔍', description: 'Search' },
    { id: AppView.SIMULATOR, label: 'Simulator', icon: '⚙️', description: 'Test' },
    { id: AppView.PATENT_OFFICE, label: 'Patents', icon: '⚖️', description: 'Protect' },
  ];

  const handleInventionCreated = (newInvention: InventionContext) => {
    setInvention(newInvention);
    setCurrentView(AppView.DESIGN_STUDIO);
  };

  const renderContent = () => {
    if (!invention && currentView !== AppView.IDEA_LAB) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center p-8">
                <h2 className="text-2xl font-bold text-slate-300 mb-4">No Active Invention</h2>
                <p className="text-slate-500 mb-6">You need to brainstorm an idea before you can design or test it.</p>
                <button 
                    onClick={() => setCurrentView(AppView.IDEA_LAB)}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-lg"
                >
                    Go to Idea Lab
                </button>
            </div>
        );
    }

    switch (currentView) {
      case AppView.IDEA_LAB:
        return <IdeaLab onInventionCreated={handleInventionCreated} />;
      case AppView.DESIGN_STUDIO:
        return invention ? <DesignStudio invention={invention} onUpdate={setInvention} /> : null;
      case AppView.NOVELTY_CHECK:
        return invention ? <NoveltyCheck invention={invention} /> : null;
      case AppView.SIMULATOR:
        return invention ? <Simulator invention={invention} /> : null;
      case AppView.PATENT_OFFICE:
        return invention ? <PatentOffice invention={invention} /> : null;
      default:
        return <IdeaLab onInventionCreated={handleInventionCreated} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-20 lg:w-64 bg-slate-900 border-r border-slate-800 flex flex-col flex-shrink-0 transition-all duration-300">
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-800">
          <span className="text-2xl mr-0 lg:mr-2">⚡</span>
          <h1 className="text-xl font-bold tracking-tight hidden lg:block bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
            Eureka!
          </h1>
        </div>
        
        <nav className="flex-1 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`w-full flex items-center px-4 py-3 transition-colors relative ${
                currentView === item.id 
                  ? 'bg-indigo-600/10 text-indigo-400 border-r-2 border-indigo-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
            >
              <span className="text-xl w-8 text-center">{item.icon}</span>
              <div className="ml-3 text-left hidden lg:block">
                <p className={`text-sm font-medium ${currentView === item.id ? 'text-indigo-300' : ''}`}>{item.label}</p>
                <p className="text-xs text-slate-500">{item.description}</p>
              </div>
            </button>
          ))}
        </nav>

        {invention && (
          <div className="p-4 border-t border-slate-800 hidden lg:block bg-slate-900/50">
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Active Project</p>
            <p className="text-sm font-medium text-slate-200 truncate">{invention.name}</p>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-6 z-10">
            <div className="flex items-center">
                <span className="lg:hidden text-xl font-bold mr-4 text-indigo-400">Eureka!</span>
                <h2 className="text-lg font-medium text-slate-200">
                    {navItems.find(n => n.id === currentView)?.label}
                </h2>
            </div>
            
            {/* Status Indicator */}
            <div className="flex items-center space-x-2">
                <span className={`h-2 w-2 rounded-full ${invention ? 'bg-emerald-500' : 'bg-slate-500'}`}></span>
                <span className="text-xs text-slate-500 font-mono">
                    {invention ? 'PROJECT ACTIVE' : 'IDLE'}
                </span>
            </div>
        </header>

        <div className="flex-1 overflow-y-auto scroll-smooth">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;