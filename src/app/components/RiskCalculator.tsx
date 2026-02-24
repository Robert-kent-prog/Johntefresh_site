import { useState, useMemo } from 'react';
import { Calculator, AlertTriangle, Info } from 'lucide-react';

export function RiskCalculator() {
  const [initialCapital, setInitialCapital] = useState('100');
  const [riskPercentage, setRiskPercentage] = useState('2');
  const [takeProfitMultiplier, setTakeProfitMultiplier] = useState('5');
  const [maxConsecutiveLosses, setMaxConsecutiveLosses] = useState('4');

  const calculations = useMemo(() => {
    const capital = parseFloat(initialCapital) || 0;
    const riskPct = parseFloat(riskPercentage) || 2;
    const tpMult = parseFloat(takeProfitMultiplier) || 5;
    const maxLosses = parseInt(maxConsecutiveLosses) || 4;

    const stake = (capital * riskPct) / 100;
    const takeProfit = stake * tpMult;

    // Martingale progression
    const martingaleStakes: number[] = [];
    let currentStake = stake;
    let totalLoss = 0;
    for (let i = 0; i < maxLosses; i++) {
      martingaleStakes.push(currentStake);
      totalLoss += currentStake;
      currentStake *= 2;
    }

    const stopLoss = totalLoss;
    const riskReward = takeProfit / stopLoss;
    const requiredWinRate = (1 / (1 + riskReward)) * 100;

    return {
      stake,
      takeProfit,
      stopLoss,
      martingaleStakes,
      riskReward,
      requiredWinRate,
      totalLoss,
    };
  }, [initialCapital, riskPercentage, takeProfitMultiplier, maxConsecutiveLosses]);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground">Risk Calculator</h1>
        <p className="text-sm text-muted-foreground">Martingale risk analysis and position sizing</p>
      </div>

      {/* Input */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Calculator className="w-5 h-5 text-primary" />
          <h3 className="text-foreground">Parameters</h3>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Initial Capital ($)</label>
            <input
              type="number"
              value={initialCapital}
              onChange={(e) => setInitialCapital(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Risk per Trade (%)</label>
            <input
              type="number"
              value={riskPercentage}
              onChange={(e) => setRiskPercentage(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="0.5"
              max="10"
              step="0.5"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">TP Multiplier (x)</label>
            <input
              type="number"
              value={takeProfitMultiplier}
              onChange={(e) => setTakeProfitMultiplier(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
              max="20"
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Max Consecutive Losses</label>
            <input
              type="number"
              value={maxConsecutiveLosses}
              onChange={(e) => setMaxConsecutiveLosses(e.target.value)}
              className="w-full bg-secondary/50 border border-border rounded-lg px-3 py-2.5 text-sm text-foreground font-[JetBrains_Mono,monospace] focus:outline-none focus:border-primary"
              min="1"
              max="10"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Stake (per trade)', value: `$${calculations.stake.toFixed(2)}`, sub: `${riskPercentage}% of capital`, color: 'text-primary' },
          { label: 'Take Profit', value: `$${calculations.takeProfit.toFixed(2)}`, sub: `${takeProfitMultiplier}x Stake`, color: 'text-success' },
          { label: 'Stop Loss', value: `$${calculations.stopLoss.toFixed(2)}`, sub: `${maxConsecutiveLosses} losses sum`, color: 'text-destructive' },
          { label: 'Risk/Reward', value: `1:${calculations.riskReward.toFixed(1)}`, sub: `${calculations.requiredWinRate.toFixed(1)}% min WR`, color: 'text-warning' },
        ].map((item) => (
          <div key={item.label} className="bg-card border border-border rounded-xl p-5">
            <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
            <p className={`text-2xl font-[JetBrains_Mono,monospace] ${item.color}`}>{item.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{item.sub}</p>
          </div>
        ))}
      </div>

      {/* Martingale Progression */}
      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Info className="w-5 h-5 text-primary" />
          <h3 className="text-foreground">Martingale Progression</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-muted-foreground text-xs border-b border-border">
                <th className="text-left py-3">Round</th>
                <th className="text-right py-3">Stake</th>
                <th className="text-right py-3">Cumulative Loss</th>
                <th className="text-right py-3">Recovery Need</th>
                <th className="text-right py-3">% of Capital</th>
              </tr>
            </thead>
            <tbody>
              {calculations.martingaleStakes.map((stake, i) => {
                const cumLoss = calculations.martingaleStakes.slice(0, i + 1).reduce((a, b) => a + b, 0);
                const capital = parseFloat(initialCapital) || 100;
                const pctCapital = (cumLoss / capital) * 100;
                return (
                  <tr key={i} className="border-b border-border/50">
                    <td className="py-3 text-foreground">Round {i + 1}</td>
                    <td className="py-3 text-right font-[JetBrains_Mono,monospace] text-foreground">${stake.toFixed(2)}</td>
                    <td className="py-3 text-right font-[JetBrains_Mono,monospace] text-destructive">${cumLoss.toFixed(2)}</td>
                    <td className="py-3 text-right font-[JetBrains_Mono,monospace] text-warning">${(cumLoss + calculations.stake).toFixed(2)}</td>
                    <td className="py-3 text-right">
                      <span className={`font-[JetBrains_Mono,monospace] ${pctCapital > 50 ? 'text-destructive' : pctCapital > 25 ? 'text-warning' : 'text-success'}`}>
                        {pctCapital.toFixed(1)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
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
            Martingale strategies carry exponential risk. The calculator shows theoretical values only.
            In practice, consecutive losses can quickly deplete your account.
            Never trade with money you cannot afford to lose.
          </p>
        </div>
      </div>
    </div>
  );
}
