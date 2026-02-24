import { useState } from 'react';
import { Calculator, AlertTriangle, RefreshCw } from 'lucide-react';

interface DayPlan {
  day: number;
  startingCapital: number;
  expectedProfit: number;
  totalPnl: number;
  actualProfit: string;
  achieved: boolean;
}

export function MoneyManagement() {
  const [initialCapital, setInitialCapital] = useState('10');
  const [dailyTarget, setDailyTarget] = useState('10');
  const [numDays, setNumDays] = useState('10');

  const generatePlan = (): DayPlan[] => {
    const capital = parseFloat(initialCapital) || 10;
    const target = parseFloat(dailyTarget) || 10;
    const days = parseInt(numDays) || 10;

    const plan: DayPlan[] = [];
    let currentCapital = capital;

    for (let i = 1; i <= days; i++) {
      const expectedProfit = (currentCapital * target) / 100;
      const totalPnl = plan.reduce((sum, d) => sum + (parseFloat(d.actualProfit) || 0), 0);
      plan.push({
        day: i,
        startingCapital: currentCapital,
        expectedProfit,
        totalPnl,
        actualProfit: '',
        achieved: false,
      });
      currentCapital += expectedProfit;
    }
    return plan;
  };

  const [plan, setPlan] = useState<DayPlan[]>(generatePlan());

  const handleRegenerate = () => {
    setPlan(generatePlan());
  };

  const updateActualProfit = (dayIndex: number, value: string) => {
    setPlan((prev) =>
      prev.map((d, i) => {
        if (i === dayIndex) {
          const achieved = parseFloat(value) >= d.expectedProfit;
          return { ...d, actualProfit: value, achieved };
        }
        return d;
      })
    );
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground">Money Management Plan</h1>
        <p className="text-sm text-muted-foreground">Generate a daily trading plan to manage risk and track progress</p>
      </div>

      {/* Configuration */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-primary" />
          <h3 className="text-foreground">Plan Configuration</h3>
        </div>
        <div className="grid sm:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Starting Capital ($)</label>
            <input
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Daily Target (%)</label>
            <input
              type="number"
              value={dailyTarget}
              onChange={(e) => setDailyTarget(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
              max="100"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Number of Days</label>
            <input
              type="number"
              value={numDays}
              onChange={(e) => setNumDays(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
              max="30"
            />
          </div>
        </div>
        <button
          onClick={handleRegenerate}
          className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm transition-all"
        >
          <RefreshCw className="w-4 h-4" />
          Generate Plan
        </button>
      </div>

      {/* Plan Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-xs border-b border-border">
                <th className="text-left px-4 py-3">Day</th>
                <th className="text-right px-4 py-3">Starting Capital</th>
                <th className="text-right px-4 py-3">Expected Profit</th>
                <th className="text-right px-4 py-3">Total P&L</th>
                <th className="text-right px-4 py-3">Actual Profit</th>
                <th className="text-center px-4 py-3">Achieved</th>
              </tr>
            </thead>
            <tbody>
              {plan.map((day, i) => (
                <tr key={day.day} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                  <td className="px-4 py-3 text-foreground">Day {day.day}</td>
                  <td className="px-4 py-3 text-right font-[JetBrains_Mono,monospace] text-foreground">
                    ${day.startingCapital.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-[JetBrains_Mono,monospace] text-success">
                    ${day.expectedProfit.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right font-[JetBrains_Mono,monospace] text-muted-foreground">
                    ${day.totalPnl.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="number"
                      value={day.actualProfit}
                      onChange={(e) => updateActualProfit(i, e.target.value)}
                      placeholder="0.00"
                      className="w-20 bg-secondary/50 border border-border rounded px-2 py-1 text-sm text-right font-[JetBrains_Mono,monospace] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary"
                    />
                  </td>
                  <td className="px-4 py-3 text-center">
                    {day.actualProfit !== '' && (
                      <span className={`inline-flex px-2 py-0.5 rounded text-xs ${
                        day.achieved ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive'
                      }`}>
                        {day.achieved ? 'Yes' : 'No'}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Risk Disclaimer */}
      <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-foreground mb-1">Risk Disclaimer</p>
          <p className="text-xs text-muted-foreground">
            This plan is for educational purposes only. Actual trading results may vary significantly.
            Never risk more than you can afford to lose. Past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </div>
  );
}
