import { Bot, Download, AlertTriangle, Star, Zap } from 'lucide-react';
import { useState } from 'react';
import { useBots } from './BotContext';

const bots = [
  {
    id: 1,
    name: 'Over Under Bot V1',
    description: 'Trades Over/Under based on last digit analysis with Martingale recovery.',
    strategy: 'Martingale',
    winRate: '72%',
    rating: 4.5,
    downloads: 1250,
    risk: 'Medium',
  },
  {
    id: 2,
    name: 'Under-Destroyer',
    description: 'Aggressive Under strategy with pattern detection and auto-adjustment.',
    strategy: 'Anti-Martingale',
    winRate: '68%',
    rating: 4.2,
    downloads: 980,
    risk: 'High',
  },
  {
    id: 3,
    name: 'Rise Fall Sniper',
    description: 'Precision Rise/Fall bot using trend detection and momentum analysis.',
    strategy: 'Trend Follow',
    winRate: '74%',
    rating: 4.7,
    downloads: 2100,
    risk: 'Low',
  },
];

function getRiskColor(risk: string) {
  switch (risk) {
    case 'Low': return 'bg-success/10 text-success';
    case 'Medium': return 'bg-warning/10 text-warning';
    case 'High': return 'bg-destructive/10 text-destructive';
    default: return 'bg-muted text-muted-foreground';
  }
}

export function FreeBots() {
  const [loadedBots, setLoadedBots] = useState<number[]>([]);
  const { selectBot } = useBots();

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground">Free Bots Library</h1>
        <p className="text-sm text-muted-foreground">Choose a bot from your uploaded library or prebuilt list</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bots.map((bot) => (
          <div key={bot.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all group">
            <div className="flex items-start justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <span className={`inline-flex px-2 py-0.5 rounded text-xs ${getRiskColor(bot.risk)}`}>{bot.risk} Risk</span>
            </div>

            <h3 className="text-foreground mb-1">{bot.name}</h3>
            <p className="text-xs text-muted-foreground mb-4">{bot.description}</p>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-secondary/30 rounded-lg px-2.5 py-1.5">
                <p className="text-[10px] text-muted-foreground">Win Rate</p>
                <p className="text-sm text-success font-[JetBrains_Mono,monospace]">{bot.winRate}</p>
              </div>
              <div className="bg-secondary/30 rounded-lg px-2.5 py-1.5">
                <p className="text-[10px] text-muted-foreground">Strategy</p>
                <p className="text-sm text-foreground">{bot.strategy}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-3.5 h-3.5 text-warning fill-warning" />
                <span className="text-xs text-foreground">{bot.rating}</span>
              </div>
              <div className="flex items-center gap-1">
                <Download className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{bot.downloads.toLocaleString()}</span>
              </div>
            </div>

            <button
              onClick={() => {
                setLoadedBots((prev) => (prev.includes(bot.id) ? prev : [...prev, bot.id]));
                selectBot(`bot-${bot.id}`);
              }}
              className={`w-full py-2 rounded-lg text-sm transition-all flex items-center justify-center gap-2 ${
                loadedBots.includes(bot.id)
                  ? 'bg-success/10 text-success border border-success/20'
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
            >
              {loadedBots.includes(bot.id) ? <><Zap className="w-3.5 h-3.5" />Loaded</> : 'Load Bot'}
            </button>
          </div>
        ))}
      </div>

      <div className="bg-destructive/5 border border-destructive/20 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-destructive shrink-0 mt-0.5" />
        <div>
          <p className="text-sm text-foreground mb-1">Risk Disclaimer</p>
          <p className="text-xs text-muted-foreground">Trading involves significant risk. Past performance of bots does not guarantee future results.</p>
        </div>
      </div>
    </div>
  );
}
