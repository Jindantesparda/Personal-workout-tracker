import React, { useEffect, useState } from 'react';
import { getLogs, saveLog, deleteLog, getLogsJSON, importLogsJSON } from './services/storageService';
import { generateInsight } from './services/geminiService';
import { WorkoutLog, AIInsight, ExerciseType } from './types';
import { Dashboard } from './components/Dashboard';
import { LogWorkout } from './components/LogWorkout';

// Icon Components
const ChartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>;
const BrainIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"></path><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"></path></svg>;
const ListIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>;
const SyncIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"></path><path d="M16 21h5v-5"></path></svg>;

enum Tab {
  DASHBOARD = 'DASHBOARD',
  LOG = 'LOG',
  HISTORY = 'HISTORY',
  INSIGHTS = 'INSIGHTS'
}

const App: React.FC = () => {
  const [logs, setLogs] = useState<WorkoutLog[]>([]);
  const [activeTab, setActiveTab] = useState<Tab>(Tab.DASHBOARD);
  const [insight, setInsight] = useState<AIInsight | null>(null);
  const [isLoadingInsight, setIsLoadingInsight] = useState(false);
  
  // Sync Modal State
  const [showSync, setShowSync] = useState(false);
  const [importCode, setImportCode] = useState('');
  const [exportCode, setExportCode] = useState('');
  const [syncStatus, setSyncStatus] = useState<string>('');

  useEffect(() => {
    setLogs(getLogs());
  }, []);

  useEffect(() => {
    if (showSync) {
      setExportCode(getLogsJSON());
      setImportCode('');
      setSyncStatus('');
    }
  }, [showSync, logs]);

  const handleSaveLog = (log: WorkoutLog) => {
    const updatedLogs = saveLog(log);
    setLogs(updatedLogs);
    setActiveTab(Tab.DASHBOARD);
  };

  const handleDeleteLog = (id: string) => {
    const updatedLogs = deleteLog(id);
    setLogs(updatedLogs);
  };

  const handleImport = () => {
    if (!importCode.trim()) return;
    const imported = importLogsJSON(importCode);
    if (imported) {
      setLogs(imported);
      setSyncStatus('Data loaded successfully!');
      setTimeout(() => {
        setShowSync(false);
        setSyncStatus('');
      }, 1500);
    } else {
      setSyncStatus('Invalid data code.');
    }
  };

  const fetchInsight = async () => {
    setIsLoadingInsight(true);
    try {
      const result = await generateInsight(logs);
      setInsight(result);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoadingInsight(false);
    }
  };

  const getLogLabel = (log: WorkoutLog) => {
    switch(log.type) {
      case ExerciseType.JUMP_ROPE: return 'bg-primary/20 text-primary';
      case ExerciseType.PUSHUPS: return 'bg-secondary/20 text-secondary';
      case ExerciseType.PULLUPS: return 'bg-accent/20 text-accent';
      case ExerciseType.SQUATS: return 'bg-yellow-500/20 text-yellow-500';
      case ExerciseType.BODY_WEIGHT: return 'bg-purple-500/20 text-purple-500';
      default: return 'bg-slate-700 text-white';
    }
  };

  // Render History View
  const HistoryView = () => (
    <div className="space-y-4 pb-20">
      <h2 className="text-2xl font-bold text-white mb-4">Workout History</h2>
      {logs.length === 0 ? (
        <div className="text-center py-10 text-slate-500">No workouts found.</div>
      ) : (
        logs.map(log => (
          <div key={log.id} className="bg-card border border-slate-700 p-4 rounded-lg flex justify-between items-center shadow-sm animate-fade-in">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold px-2 py-1 rounded uppercase ${getLogLabel(log)}`}>
                  {log.type.replace('_', ' ')}
                </span>
                <span className="text-slate-400 text-sm">{log.date}</span>
              </div>
              <div className="text-white text-lg font-medium">
                {log.type === ExerciseType.JUMP_ROPE ? (
                  <span>{log.jumps} jumps <span className="text-slate-500 text-sm">({log.durationMinutes} mins)</span></span>
                ) : log.type === ExerciseType.BODY_WEIGHT ? (
                  <span>{log.bodyWeight} lbs</span>
                ) : (
                  <span>{log.reps} reps <span className="text-slate-500 text-sm">x {log.sets} sets {log.addedWeight ? `+ ${log.addedWeight}lbs` : ''}</span></span>
                )}
              </div>
            </div>
            <button 
              onClick={() => handleDeleteLog(log.id)}
              className="text-red-500 hover:bg-red-500/10 p-2 rounded-full transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        ))
      )}
    </div>
  );

  // Render Insights View
  const InsightsView = () => (
    <div className="space-y-6 pb-20">
      <div className="flex justify-between items-end mb-4">
        <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-purple-500">
          AI Coach
        </h2>
        {!isLoadingInsight && (
          <button 
            onClick={fetchInsight}
            className="bg-slate-800 hover:bg-slate-700 text-primary border border-primary/30 px-4 py-2 rounded-lg text-sm font-bold transition flex items-center gap-2"
          >
            <BrainIcon /> Analyze Now
          </button>
        )}
      </div>

      {isLoadingInsight ? (
        <div className="flex flex-col items-center justify-center py-20 text-slate-400 animate-pulse">
          <BrainIcon />
          <p className="mt-4">Crunching the numbers...</p>
        </div>
      ) : insight ? (
        <div className="space-y-4 animate-fade-in">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl">
            <h3 className="text-slate-400 text-xs uppercase tracking-widest font-bold mb-2">Current Trend Analysis</h3>
            <p className="text-white leading-relaxed text-lg">{insight.analysis}</p>
          </div>

          <div className="bg-gradient-to-br from-indigo-900/50 to-purple-900/50 p-6 rounded-xl border border-indigo-500/30 shadow-xl">
            <h3 className="text-indigo-300 text-xs uppercase tracking-widest font-bold mb-2">Coach Recommendation</h3>
            <p className="text-indigo-100 font-medium text-lg flex gap-3">
              <span className="text-2xl">💡</span>
              {insight.recommendation}
            </p>
          </div>

          <div className="bg-emerald-900/20 p-6 rounded-xl border border-emerald-500/30">
            <p className="text-emerald-400 italic text-center text-xl">"{insight.encouragement}"</p>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-card rounded-xl border border-slate-700 border-dashed">
          <p className="text-slate-400 mb-4">Get personalized feedback on your performance.</p>
          <button 
            onClick={fetchInsight}
            className="bg-primary text-white px-6 py-3 rounded-full font-bold shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition transform hover:scale-105"
          >
            Generate Insights
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-dark text-slate-200 relative">
      {/* Sync Modal */}
      {showSync && (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-slate-700 p-6 rounded-xl shadow-2xl w-full max-w-md animate-fade-in">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold text-white flex items-center gap-2"><SyncIcon /> Data Sync</h3>
              <button onClick={() => setShowSync(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            
            <p className="text-sm text-slate-400 mb-4">
              Copy the code below to transfer data to another device. Paste a code from another device to load it here.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-primary mb-1">YOUR DATA CODE (COPY THIS)</label>
                <textarea 
                  readOnly 
                  value={exportCode}
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-300 font-mono h-20 focus:outline-none focus:ring-1 focus:ring-primary"
                  onClick={(e) => e.currentTarget.select()}
                />
              </div>

              <div className="flex items-center justify-center">
                <div className="h-px bg-slate-700 flex-1"></div>
                <span className="px-3 text-xs text-slate-500">OR</span>
                <div className="h-px bg-slate-700 flex-1"></div>
              </div>

              <div>
                <label className="block text-xs font-bold text-secondary mb-1">LOAD DATA CODE (PASTE HERE)</label>
                <textarea 
                  value={importCode}
                  onChange={(e) => setImportCode(e.target.value)}
                  placeholder="Paste code here..."
                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-white font-mono h-20 focus:outline-none focus:ring-1 focus:ring-secondary"
                />
              </div>

              {syncStatus && <p className={`text-sm text-center font-bold ${syncStatus.includes('Invalid') ? 'text-red-400' : 'text-green-400'}`}>{syncStatus}</p>}

              <button 
                onClick={handleImport}
                className="w-full bg-secondary hover:bg-sky-600 text-white font-bold py-3 rounded-lg transition"
              >
                Load Data
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Bar */}
      <header className="sticky top-0 z-50 bg-dark/80 backdrop-blur-md border-b border-slate-800 p-4 flex justify-between items-center">
        <div className="w-8"></div> {/* Spacer for centering */}
        <h1 className="text-xl font-black tracking-tighter italic text-white">
          JUMP <span className="text-primary">&</span> PUMP
        </h1>
        <button 
          onClick={() => setShowSync(true)}
          className="w-8 h-8 flex items-center justify-center bg-slate-800 text-slate-400 rounded-full hover:bg-slate-700 hover:text-white transition"
          title="Sync Data"
        >
          <SyncIcon />
        </button>
      </header>

      {/* Main Content Area */}
      <main className="p-4 max-w-3xl mx-auto min-h-[calc(100vh-140px)]">
        {activeTab === Tab.DASHBOARD && <Dashboard logs={logs} />}
        {activeTab === Tab.LOG && <LogWorkout onSave={handleSaveLog} onCancel={() => setActiveTab(Tab.DASHBOARD)} />}
        {activeTab === Tab.HISTORY && <HistoryView />}
        {activeTab === Tab.INSIGHTS && <InsightsView />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-card border-t border-slate-800 p-2 px-6 safe-area-bottom z-50">
        <div className="max-w-md mx-auto flex justify-between items-center">
          <NavButton 
            active={activeTab === Tab.DASHBOARD} 
            onClick={() => setActiveTab(Tab.DASHBOARD)} 
            icon={<ChartIcon />} 
            label="Stats" 
          />
           <NavButton 
            active={activeTab === Tab.HISTORY} 
            onClick={() => setActiveTab(Tab.HISTORY)} 
            icon={<ListIcon />} 
            label="History" 
          />
          {/* FAB for Logging */}
          <div className="-mt-8">
            <button 
              onClick={() => setActiveTab(Tab.LOG)}
              className="bg-primary text-white p-4 rounded-full shadow-lg shadow-orange-500/40 hover:bg-orange-600 transition transform hover:scale-110 active:scale-95"
            >
              <PlusIcon />
            </button>
          </div>
          <NavButton 
            active={activeTab === Tab.INSIGHTS} 
            onClick={() => setActiveTab(Tab.INSIGHTS)} 
            icon={<BrainIcon />} 
            label="AI Coach" 
          />
        </div>
      </nav>
    </div>
  );
};

// Helper Nav Component
const NavButton = ({ active, onClick, icon, label }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 p-2 rounded-lg transition w-16 ${
      active ? 'text-primary font-bold' : 'text-slate-500 hover:text-slate-300'
    }`}
  >
    {icon}
    <span className="text-[10px] uppercase tracking-wide">{label}</span>
  </button>
);

export default App;