import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Lightbulb, 
  Power, 
  Settings2, 
  Info, 
  Activity,
  RotateCcw,
  ArrowRight
} from 'lucide-react';
import { cn } from './lib/utils';

// --- Types ---
interface CircuitState {
  voltage: number;
  r1: number;
  r2: number;
  isOpen: boolean;
}

// --- Components ---

const Bulb = ({ 
  x, y, 
  resistance, 
  current, 
  label,
  isOn 
}: { 
  x: number; y: number; 
  resistance: number; 
  current: number; 
  label: string;
  isOn: boolean;
}) => {
  // Brightness is proportional to power P = I^2 * R
  const power = isOn ? Math.pow(current, 2) * resistance : 0;
  const maxPower = 100; // Reference for max brightness
  const brightness = Math.min(power / maxPower, 1);
  
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Glow Effect */}
      <AnimatePresence>
        {isOn && brightness > 0 && (
          <motion.circle
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: brightness * 0.6, scale: 1 + brightness * 0.5 }}
            exit={{ opacity: 0 }}
            cx="0" cy="0" r="30"
            fill="url(#bulbGlow)"
          />
        )}
      </AnimatePresence>
      
      {/* Bulb Body */}
      <circle cx="0" cy="0" r="20" fill={isOn ? "#fef08a" : "#e2e8f0"} stroke="#475569" strokeWidth="2" />
      <path d="M-10 10 Q0 25 10 10" fill="none" stroke="#475569" strokeWidth="2" />
      <path d="M-5 -5 L5 5 M-5 5 L5 -5" stroke={isOn ? "#ca8a04" : "#94a3b8"} strokeWidth="2" />
      
      <text x="0" y="40" textAnchor="middle" className="text-[10px] font-mono fill-slate-500">
        {label} ({resistance}Ω)
      </text>
      {isOn && (
        <text x="0" y="-30" textAnchor="middle" className="text-[10px] font-bold fill-amber-600">
          {(current * resistance).toFixed(1)}V
        </text>
      )}
    </g>
  );
};

const Switch = ({ x, y, isOpen, onToggle }: { x: number; y: number; isOpen: boolean; onToggle: () => void }) => {
  return (
    <g transform={`translate(${x}, ${y})`} className="cursor-pointer" onClick={onToggle}>
      <circle cx="-20" cy="0" r="4" fill="#475569" />
      <circle cx="20" cy="0" r="4" fill="#475569" />
      <motion.line
        animate={{ x2: isOpen ? 15 : 20, y2: isOpen ? -20 : 0 }}
        x1="-20" y1="0"
        stroke="#475569" strokeWidth="4" strokeLinecap="round"
      />
      <text x="0" y="25" textAnchor="middle" className="text-[10px] font-mono fill-slate-500">
        开关 ({isOpen ? '断开' : '闭合'})
      </text>
    </g>
  );
};

const Battery = ({ x, y, voltage }: { x: number; y: number; voltage: number }) => {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Positive Terminal */}
      <rect x="-15" y="-10" width="5" height="20" fill="#ef4444" rx="1" />
      <rect x="-12" y="-4" width="2" height="8" fill="#ef4444" />
      
      {/* Negative Terminal */}
      <rect x="10" y="-15" width="2" height="30" fill="#475569" rx="1" />
      
      <text x="0" y="35" textAnchor="middle" className="text-[10px] font-mono fill-slate-500">
        电源 ({voltage}V)
      </text>
      <text x="-25" y="0" textAnchor="middle" className="text-xs font-bold fill-red-500">+</text>
      <text x="25" y="0" textAnchor="middle" className="text-xs font-bold fill-slate-500">-</text>
    </g>
  );
};

export default function App() {
  const [state, setState] = useState<CircuitState>({
    voltage: 12,
    r1: 10,
    r2: 10,
    isOpen: true,
  });

  const current = useMemo(() => {
    if (state.isOpen) return 0;
    const totalR = state.r1 + state.r2;
    return totalR === 0 ? 0 : state.voltage / totalR;
  }, [state]);

  const u1 = current * state.r1;
  const u2 = current * state.r2;

  const reset = () => setState({ voltage: 12, r1: 10, r2: 10, isOpen: true });

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="bg-amber-100 p-2 rounded-lg">
            <Zap className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">串联电路互动实验室</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Series Circuit Simulation</p>
          </div>
        </div>
        <button 
          onClick={reset}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          重置实验
        </button>
      </header>

      <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
        {/* Left: Circuit Visualization */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative aspect-[4/3] flex items-center justify-center">
            <div className="absolute top-6 left-6 flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-full">
              <Activity className={cn("w-4 h-4", !state.isOpen ? "text-green-500 animate-pulse" : "text-slate-400")} />
              <span className="text-xs font-bold text-slate-600">
                状态: {!state.isOpen ? '通路' : '断路'}
              </span>
            </div>

            <svg viewBox="0 0 600 450" className="w-full h-full max-w-[500px]">
              <defs>
                <radialGradient id="bulbGlow">
                  <stop offset="0%" stopColor="#fbbf24" stopOpacity="1" />
                  <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
                </radialGradient>
              </defs>

              {/* Main Circuit Path */}
              <rect x="100" y="100" width="400" height="250" fill="none" stroke="#cbd5e1" strokeWidth="4" rx="20" />
              
              {/* Electron Flow Animation */}
              {!state.isOpen && current > 0 && (
                <rect 
                  x="100" y="100" width="400" height="250" 
                  fill="none" stroke="#fbbf24" strokeWidth="4" rx="20"
                  className="electron-flow"
                  style={{ animationDuration: `${Math.max(0.2, 2 / current)}s` }}
                />
              )}

              {/* Components */}
              <Battery x={300} y={100} voltage={state.voltage} />
              <Switch x={300} y={350} isOpen={state.isOpen} onToggle={() => setState(s => ({ ...s, isOpen: !s.isOpen }))} />
              <Bulb x={100} y={225} resistance={state.r1} current={current} label="灯泡 L1" isOn={!state.isOpen} />
              <Bulb x={500} y={225} resistance={state.r2} current={current} label="灯泡 L2" isOn={!state.isOpen} />
              
              {/* Labels for Current */}
              {!state.isOpen && (
                <g transform="translate(400, 100)">
                  <rect x="-30" y="-15" width="60" height="30" rx="15" fill="white" stroke="#fbbf24" strokeWidth="2" />
                  <text x="0" y="5" textAnchor="middle" className="text-xs font-bold fill-amber-600">
                    {current.toFixed(2)}A
                  </text>
                </g>
              )}
            </svg>

            {/* Legend */}
            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <div className="w-3 h-3 rounded-full bg-amber-400" />
                  <span>黄色虚线表示电流方向 (电子流向相反)</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <div className="w-3 h-3 rounded-full bg-slate-300" />
                  <span>灰色实线表示导线</span>
                </div>
              </div>
              <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl space-y-1">
                <div className="text-[10px] uppercase tracking-widest opacity-50 font-bold">实时电流 I</div>
                <div className="text-2xl font-mono font-bold">{current.toFixed(3)} <span className="text-sm">A</span></div>
              </div>
            </div>
          </div>

          {/* Educational Info */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Info className="w-5 h-5 text-blue-500" />
              <h2>串联电路知识要点</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs font-bold text-slate-500 mb-1">电流规律</div>
                <div className="text-lg font-mono font-bold text-slate-800">I = I₁ = I₂</div>
                <p className="text-[11px] text-slate-500 mt-2">串联电路中，电流处处相等。</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs font-bold text-slate-500 mb-1">电压规律</div>
                <div className="text-lg font-mono font-bold text-slate-800">U = U₁ + U₂</div>
                <p className="text-[11px] text-slate-500 mt-2">总电压等于各用电器电压之和。</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs font-bold text-slate-500 mb-1">电阻规律</div>
                <div className="text-lg font-mono font-bold text-slate-800">R = R₁ + R₂</div>
                <p className="text-[11px] text-slate-500 mt-2">总电阻等于各电阻之和。</p>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Controls & Stats */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Controls */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Settings2 className="w-5 h-5 text-indigo-500" />
              <h2>实验参数控制</h2>
            </div>

            <div className="space-y-6">
              {/* Voltage Control */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">电源电压 (U)</label>
                  <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded text-xs font-mono font-bold">
                    {state.voltage}V
                  </span>
                </div>
                <input 
                  type="range" min="0" max="24" step="0.5"
                  value={state.voltage}
                  onChange={(e) => setState(s => ({ ...s, voltage: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              {/* R1 Control */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">灯泡 L1 电阻 (R₁)</label>
                  <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs font-mono font-bold">
                    {state.r1}Ω
                  </span>
                </div>
                <input 
                  type="range" min="1" max="50" step="1"
                  value={state.r1}
                  onChange={(e) => setState(s => ({ ...s, r1: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* R2 Control */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="text-sm font-medium text-slate-700">灯泡 L2 电阻 (R₂)</label>
                  <span className="px-2 py-1 bg-amber-50 text-amber-700 rounded text-xs font-mono font-bold">
                    {state.r2}Ω
                  </span>
                </div>
                <input 
                  type="range" min="1" max="50" step="1"
                  value={state.r2}
                  onChange={(e) => setState(s => ({ ...s, r2: parseFloat(e.target.value) }))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-amber-500"
                />
              </div>

              {/* Toggle Switch */}
              <button 
                onClick={() => setState(s => ({ ...s, isOpen: !s.isOpen }))}
                className={cn(
                  "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all active:scale-95",
                  state.isOpen 
                    ? "bg-slate-900 text-white hover:bg-slate-800" 
                    : "bg-red-50 text-red-600 border border-red-100 hover:bg-red-100"
                )}
              >
                <Power className="w-5 h-5" />
                {state.isOpen ? "闭合开关" : "断开开关"}
              </button>
            </div>
          </div>

          {/* Measurements */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
              <Activity className="w-5 h-5 text-green-500" />
              <h2>测量数据</h2>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">U₁</div>
                  <span className="text-sm text-slate-600">L1 两端电压</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{u1.toFixed(2)}V</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs">U₂</div>
                  <span className="text-sm text-slate-600">L2 两端电压</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{u2.toFixed(2)}V</span>
              </div>

              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">R总</div>
                  <span className="text-sm text-slate-600">总电阻</span>
                </div>
                <span className="font-mono font-bold text-slate-900">{(state.r1 + state.r2).toFixed(1)}Ω</span>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <ArrowRight className="w-3 h-3" />
                <span>计算公式: I = U / (R₁ + R₂)</span>
              </div>
            </div>
          </div>
        </aside>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 px-6 py-4 text-center">
        <p className="text-xs text-slate-400 font-medium">
          初中物理实验教学演示工具 · 基于 Ohm's Law 构建
        </p>
      </footer>
    </div>
  );
}
