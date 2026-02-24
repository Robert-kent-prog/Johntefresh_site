import { useState, useEffect, useRef } from 'react';
import { Radio, AlertTriangle, RefreshCw } from 'lucide-react';

const strategies = [
  '-- Select Strategy --',
  'Last Digit Over/Under',
  'Even/Odd Analysis',
  'Rise/Fall Trend',
  'Matches/Differs Pattern',
  'Digit Pattern Pro',
];

export function SignalCenter() {
  const [selectedStrategy, setSelectedStrategy] = useState(strategies[0]);
  const [ticksCollected, setTicksCollected] = useState(0);
  const [isCollecting, setIsCollecting] = useState(false);
  const [lastDigit, setLastDigit] = useState<number | null>(null);
  const [signals, setSignals] = useState<Array<{ time: string; signal: string; digit: number; confidence: number }>>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const targetTicks = 50;

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const startCollecting = () => {
    if (selectedStrategy === strategies[0]) return;
    setIsCollecting(true);
    setTicksCollected(0);
    setSignals([]);

    intervalRef.current = setInterval(() => {
      setTicksCollected((prev) => {
        const next = prev + 1;
        const digit = Math.floor(Math.random() * 10);
        setLastDigit(digit);

        if (next >= targetTicks) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          setIsCollecting(false);

          // Generate mock signals
          const mockSignals = Array.from({ length: 5 }, (_, i) => ({
            time: new Date(Date.now() + i * 60000).toLocaleTimeString(),
            signal: ['OVER 5', 'UNDER 5', 'EVEN', 'ODD', 'RISE'][Math.floor(Math.random() * 5)],
            digit: Math.floor(Math.random() * 10),
            confidence: Math.floor(Math.random() * 30) + 65,
          }));
          setSignals(mockSignals);
        }
        return next;
      });
    }, 100);
  };

  const progress = (ticksCollected / targetTicks) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground">Signal Center</h1>
        <p className="text-sm text-muted-foreground">Real-time signal analysis and digit hack tool</p>
      </div>

      {/* Strategy Selection */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Radio className="w-5 h-5 text-primary" />
          <h3 className="text-foreground">Signal Configuration</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Select Strategy</label>
            <select
              value={selectedStrategy}
              onChange={(e) => setSelectedStrategy(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
            >
              {strategies.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>

          <button
            onClick={startCollecting}
            disabled={isCollecting || selectedStrategy === strategies[0]}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed text-primary-foreground rounded-xl text-sm transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isCollecting ? 'animate-spin' : ''}`} />
            {isCollecting ? 'Collecting...' : 'Start Analysis'}
          </button>
        </div>
      </div>

      {/* Data Collection */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-xs text-muted-foreground mb-2">LAST DIGIT</p>
          <p className="text-5xl font-[JetBrains_Mono,monospace] text-primary">
            {lastDigit !== null ? lastDigit : '--'}
          </p>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <p className="text-xs text-muted-foreground mb-2">TICKS COLLECTED</p>
          <p className="text-5xl font-[JetBrains_Mono,monospace] text-foreground">
            {ticksCollected}
          </p>
        </div>
      </div>

      {/* Progress */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm text-muted-foreground">
            {isCollecting
              ? `Collecting data... Need ${targetTicks - ticksCollected} more ticks`
              : ticksCollected >= targetTicks
              ? 'Analysis complete!'
              : 'Select a strategy and start analysis'}
          </p>
          <span className="text-sm font-[JetBrains_Mono,monospace] text-primary">
            {ticksCollected}/{targetTicks}
          </span>
        </div>
        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-200"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>

      {/* Signals Output */}
      {signals.length > 0 && (
        <div className="bg-card border border-border rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-border">
            <h3 className="text-foreground">Generated Signals</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-muted-foreground text-xs border-b border-border">
                  <th className="text-left px-6 py-3">Time</th>
                  <th className="text-left px-6 py-3">Signal</th>
                  <th className="text-center px-6 py-3">Digit</th>
                  <th className="text-right px-6 py-3">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {signals.map((sig, i) => (
                  <tr key={i} className="border-b border-border/50">
                    <td className="px-6 py-3 font-[JetBrains_Mono,monospace] text-muted-foreground">{sig.time}</td>
                    <td className="px-6 py-3">
                      <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs">{sig.signal}</span>
                    </td>
                    <td className="px-6 py-3 text-center font-[JetBrains_Mono,monospace] text-foreground">{sig.digit}</td>
                    <td className="px-6 py-3 text-right">
                      <span className={`font-[JetBrains_Mono,monospace] ${sig.confidence >= 80 ? 'text-success' : sig.confidence >= 70 ? 'text-warning' : 'text-muted-foreground'}`}>
                        {sig.confidence}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Risk Disclaimer */}
      <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-foreground mb-1">Risk Disclaimer</p>
          <p className="text-xs text-muted-foreground">
            Signals are generated based on statistical analysis and do not guarantee future outcomes.
            Use signals as part of a broader trading strategy. Always apply proper risk management.
          </p>
        </div>
      </div>
    </div>
  );
}
