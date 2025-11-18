import React, { useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend 
} from 'recharts';
import { ExerciseType, WorkoutLog } from '../types';

interface DashboardProps {
  logs: WorkoutLog[];
}

export const Dashboard: React.FC<DashboardProps> = ({ logs }) => {

  const { mergedData, weightStats } = useMemo(() => {
    const groupedMap = new Map<string, any>();
    const weightLogs: WorkoutLog[] = [];
    
    // Sort logs chronologically
    const sortedLogs = [...logs].sort((a, b) => a.timestamp - b.timestamp);

    sortedLogs.forEach(log => {
      if (log.type === ExerciseType.BODY_WEIGHT && log.bodyWeight) {
        weightLogs.push(log);
      } else if (log.type !== ExerciseType.BODY_WEIGHT) {
        if (!groupedMap.has(log.date)) {
          groupedMap.set(log.date, { 
            date: log.date, 
            jumps: 0, 
            pushups: 0, 
            pullups: 0,
            squats: 0,
            pushupWeight: 0,
            pullupWeight: 0,
            squatWeight: 0
          });
        }
        
        const entry = groupedMap.get(log.date);

        if (log.type === ExerciseType.JUMP_ROPE) {
          entry.jumps += (log.jumps || 0);
        } else if (log.type === ExerciseType.PUSHUPS) {
          entry.pushups += (log.reps || 0);
          entry.pushupWeight = Math.max(entry.pushupWeight, log.addedWeight || 0);
        } else if (log.type === ExerciseType.PULLUPS) {
          entry.pullups += (log.reps || 0);
          entry.pullupWeight = Math.max(entry.pullupWeight, log.addedWeight || 0);
        } else if (log.type === ExerciseType.SQUATS) {
          entry.squats += (log.reps || 0);
          entry.squatWeight = Math.max(entry.squatWeight, log.addedWeight || 0);
        }
      }
    });

    let weightStats = { start: 0, current: 0, diff: 0 };
    if (weightLogs.length > 0) {
      const start = weightLogs[0].bodyWeight || 0;
      const current = weightLogs[weightLogs.length - 1].bodyWeight || 0;
      weightStats = {
        start,
        current,
        diff: start - current // Positive means weight loss
      };
    }

    return { 
      mergedData: Array.from(groupedMap.values()), 
      weightStats 
    };
  }, [logs]);

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataEntry = payload[0].payload;

      return (
        <div className="bg-slate-800 border border-slate-700 p-3 rounded shadow-xl text-slate-200">
          <p className="text-slate-400 text-xs font-mono mb-2">{label}</p>
          {payload.map((entry: any, index: number) => {
            let weightInfo = '';
            if (entry.dataKey === 'pushups' && dataEntry.pushupWeight > 0) {
              weightInfo = `(+${dataEntry.pushupWeight}lbs)`;
            }
            if (entry.dataKey === 'pullups' && dataEntry.pullupWeight > 0) {
              weightInfo = `(+${dataEntry.pullupWeight}lbs)`;
            }
            if (entry.dataKey === 'squats' && dataEntry.squatWeight > 0) {
              weightInfo = `(+${dataEntry.squatWeight}lbs)`;
            }

            return (
              <p key={index} className="text-sm font-bold flex items-center gap-2" style={{ color: entry.color }}>
                <span>{entry.name}:</span>
                <span>{entry.value} {weightInfo}</span>
              </p>
            );
          })}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="w-full text-center py-6 animate-fade-in">
         <h2 className="text-2xl md:text-3xl font-black italic uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-blue-400 drop-shadow-lg">
           "I am the storm that is approaching"
         </h2>
      </div>

      <section>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="w-2 h-6 bg-gradient-to-b from-blue-500 via-red-500 to-yellow-500 rounded-full"></span>
            Performance Overview
          </h3>
        </div>
        
        <div className="bg-card p-4 rounded-xl shadow-lg border border-slate-700">
          {mergedData.length > 0 ? (
            <div className="h-96 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mergedData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis 
                    dataKey="date" 
                    stroke="#94a3b8" 
                    tick={{fontSize: 12}} 
                    tickFormatter={(val) => val.slice(5)} 
                    padding={{ left: 10, right: 10 }}
                  />
                  <YAxis 
                    yAxisId="jumps"
                    stroke="#3b82f6" 
                    tick={{fontSize: 12}} 
                    width={40}
                    label={{ value: 'Skips', angle: -90, position: 'insideLeft', fill: '#3b82f6', dy: 40, offset: 0 }}
                  />
                  <YAxis 
                    yAxisId="reps"
                    orientation="right" 
                    stroke="#cbd5e1" 
                    tick={{fontSize: 12}} 
                    width={40}
                    label={{ value: 'Reps', angle: 90, position: 'insideRight', fill: '#cbd5e1', dy: 40, offset: 0 }}
                  />
                  
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ paddingTop: '20px' }} />
                  
                  <Line 
                    yAxisId="jumps"
                    type="monotone" 
                    dataKey="jumps" 
                    name="Skips" 
                    stroke="#3b82f6" 
                    strokeWidth={3} 
                    dot={{r: 3, fill: '#3b82f6'}} 
                    activeDot={{r: 6}} 
                    connectNulls
                  />
                  <Line 
                    yAxisId="reps"
                    type="monotone" 
                    dataKey="pushups" 
                    name="Pushups" 
                    stroke="#ef4444" 
                    strokeWidth={3} 
                    dot={{r: 3, fill: '#ef4444'}} 
                    activeDot={{r: 6}} 
                    connectNulls
                  />
                  <Line 
                    yAxisId="reps"
                    type="monotone" 
                    dataKey="pullups" 
                    name="Pullups" 
                    stroke="#22c55e" 
                    strokeWidth={3} 
                    dot={{r: 3, fill: '#22c55e'}} 
                    activeDot={{r: 6}} 
                    connectNulls
                  />
                  <Line 
                    yAxisId="reps"
                    type="monotone" 
                    dataKey="squats" 
                    name="Squats" 
                    stroke="#eab308" // Yellow-500
                    strokeWidth={3} 
                    dot={{r: 3, fill: '#eab308'}} 
                    activeDot={{r: 6}} 
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center bg-slate-900/30 rounded-xl border border-slate-800 border-dashed">
              <p className="text-slate-500">Log workouts to see your trends.</p>
            </div>
          )}
        </div>
      </section>

      {/* Summary Stats Grid */}
      <div className="grid grid-cols-4 gap-2 md:gap-4">
        <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg border border-slate-700 text-center">
          <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold tracking-wider">Total Skips</p>
          <p className="text-lg md:text-xl font-bold text-blue-500">
            {mergedData.reduce((acc, curr) => acc + curr.jumps, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg border border-slate-700 text-center">
          <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold tracking-wider">Pushups</p>
          <p className="text-lg md:text-xl font-bold text-red-500">
            {mergedData.reduce((acc, curr) => acc + curr.pushups, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg border border-slate-700 text-center">
          <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold tracking-wider">Pullups</p>
          <p className="text-lg md:text-xl font-bold text-green-500">
            {mergedData.reduce((acc, curr) => acc + curr.pullups, 0).toLocaleString()}
          </p>
        </div>
        <div className="bg-slate-800/50 p-2 md:p-3 rounded-lg border border-slate-700 text-center">
          <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-bold tracking-wider">Squats</p>
          <p className="text-lg md:text-xl font-bold text-yellow-500">
            {mergedData.reduce((acc, curr) => acc + curr.squats, 0).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Weight Loss Linear Bar */}
      <section className="w-full py-6 border-t border-slate-800 animate-fade-in">
        <div className="bg-slate-800/40 rounded-2xl p-6 border border-slate-700 shadow-lg">
          <h3 className="text-sm uppercase tracking-widest text-slate-400 font-bold mb-6 flex items-center gap-2">
             <span className="w-2 h-2 rounded-full bg-purple-500"></span>
             Weight Journey
          </h3>
          
          {weightStats.start > 0 ? (
            <div className="space-y-4">
              <div className="flex justify-between items-baseline">
                <div className="text-left">
                   <span className="text-xs font-bold text-slate-500 uppercase">Start</span>
                   <div className="text-xl font-mono text-slate-300">{weightStats.start}</div>
                </div>
                <div className="text-center px-4">
                   <span className={`text-3xl font-black ${weightStats.diff >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                     {weightStats.diff > 0 ? '-' : '+'}{Math.abs(weightStats.diff).toFixed(1)} <span className="text-sm">lbs</span>
                   </span>
                </div>
                <div className="text-right">
                   <span className="text-xs font-bold text-slate-500 uppercase">Current</span>
                   <div className="text-2xl font-black text-white">{weightStats.current}</div>
                </div>
              </div>

              {/* Relative Bar Visualization */}
              <div className="relative h-6 bg-slate-900/80 rounded-full overflow-hidden border border-slate-700">
                 {/* Logic: 
                     Container represents MAX value between start and current.
                     This allows direct comparison of magnitude on the same scale.
                 */}
                 {(() => {
                    const maxVal = Math.max(weightStats.start, weightStats.current);
                    if (maxVal === 0) return null;

                    const startPct = (weightStats.start / maxVal) * 100;
                    const currentPct = (weightStats.current / maxVal) * 100;

                    return (
                      <>
                        {/* Start Marker/Bar */}
                        <div 
                          className="absolute top-0 bottom-0 left-0 bg-slate-600/30 border-r-2 border-slate-500 transition-all duration-1000"
                          style={{ width: `${startPct}%` }}
                        ></div>

                        {/* Current Marker/Bar */}
                        <div 
                          className={`absolute top-0 bottom-0 left-0 transition-all duration-1000 ${weightStats.diff >= 0 ? 'bg-gradient-to-r from-emerald-600 to-emerald-400' : 'bg-gradient-to-r from-rose-600 to-rose-400'}`}
                          style={{ width: `${currentPct}%` }}
                        ></div>
                      </>
                    )
                 })()}
              </div>
              <p className="text-center text-xs text-slate-500 pt-2">
                 {weightStats.diff >= 0 ? 'Great progress! Keep pushing.' : 'Tracking your gains.'}
              </p>
            </div>
          ) : (
            <div className="text-center py-4 text-slate-500">
               Log your body weight to see your progress bar here.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};