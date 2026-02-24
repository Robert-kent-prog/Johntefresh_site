import { useMemo, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useDerivTicks } from './useDerivTicks';
import { VOLATILITY_MARKETS, VOLATILITY_TO_SYMBOL } from '../constants/volatilityMarkets';

export function AnalysisTool() {
  const [selectedMarket, setSelectedMarket] = useState('Volatility 10 (1s) Index');
  const symbol = VOLATILITY_TO_SYMBOL[selectedMarket] || 'R_10';
  const { ticks, latest, isConnected, error } = useDerivTicks(symbol);

  const chartData = useMemo(
    () => ticks.map((item) => ({
      time: new Date(item.epoch * 1000).toLocaleTimeString(),
      price: item.quote,
    })),
    [ticks],
  );

  const currentPrice = latest?.quote || 0;
  const lastDigit = Math.floor((currentPrice * 100) % 10);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-foreground">Analysis Tool</h1>
          <p className="text-sm text-muted-foreground">Live charts and contract statistics from Deriv market feed</p>
        </div>
        <select
          value={selectedMarket}
          onChange={(e) => setSelectedMarket(e.target.value)}
          className="bg-secondary/50 border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary"
        >
          {VOLATILITY_MARKETS.map((market) => (
            <option key={market}>{market}</option>
          ))}
        </select>
      </div>

      <div className="text-xs sm:text-sm">
        {error ? <span className="text-destructive">{error}</span> : <span className="text-muted-foreground">{isConnected ? 'Live connected' : 'Connecting...'}</span>}
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground">{selectedMarket}</p>
              <p className="text-3xl font-[JetBrains_Mono,monospace] text-foreground">{currentPrice.toFixed(2)}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Last Digit</p>
              <p className="text-3xl font-[JetBrains_Mono,monospace] text-primary">{lastDigit || 0}</p>
            </div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis
                  dataKey="time"
                  stroke="#8899A6"
                  fontSize={10}
                  tickFormatter={(val) => String(val).split(':').slice(1).join(':')}
                />
                <YAxis
                  stroke="#8899A6"
                  fontSize={10}
                  domain={['dataMin - 0.5', 'dataMax + 0.5']}
                  tickFormatter={(val) => Number(val).toFixed(1)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#1A1A2E',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '8px',
                    color: '#E8E8E8',
                    fontSize: '12px',
                  }}
                  formatter={(val: number) => [val.toFixed(2), 'Price']}
                />
                <Line type="monotone" dataKey="price" stroke="#00A8E8" strokeWidth={2} dot={false} animationDuration={200} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-foreground mb-4">Digit Frequency</h3>
          <div className="space-y-2">
            {Array.from({ length: 10 }, (_, i) => {
              const count = chartData.reduce((acc, cur) => {
                const digit = Math.floor((cur.price * 100) % 10);
                return digit === i ? acc + 1 : acc;
              }, 0);
              const maxCount = Math.max(
                1,
                ...Array.from({ length: 10 }, (_, j) =>
                  chartData.reduce((acc, cur) => (Math.floor((cur.price * 100) % 10) === j ? acc + 1 : acc), 0),
                ),
              );
              const pct = (count / maxCount) * 100;

              return (
                <div key={i} className="flex items-center gap-2">
                  <span className={`w-5 text-center text-xs font-[JetBrains_Mono,monospace] ${i === lastDigit ? 'text-primary' : 'text-muted-foreground'}`}>
                    {i}
                  </span>
                  <div className="flex-1 h-4 bg-secondary/30 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${i === lastDigit ? 'bg-primary' : 'bg-primary/30'}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-[JetBrains_Mono,monospace] text-muted-foreground w-6 text-right">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
