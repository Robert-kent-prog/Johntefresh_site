import { Users, ExternalLink, Shield, Copy, TrendingUp, Star } from 'lucide-react';
import { useAuth } from './AuthContext';
import { useState } from 'react';

const topTraders = [
  { id: 1, name: 'AlphaTrader', winRate: 78, profit: 12450, copiers: 342, monthly: '+23.4%' },
  { id: 2, name: 'BotMaster99', winRate: 72, profit: 8920, copiers: 189, monthly: '+18.7%' },
  { id: 3, name: 'DerivPro', winRate: 81, profit: 15670, copiers: 567, monthly: '+31.2%' },
  { id: 4, name: 'VolatilityKing', winRate: 69, profit: 6340, copiers: 124, monthly: '+14.1%' },
  { id: 5, name: 'DigitWizard', winRate: 75, profit: 9870, copiers: 231, monthly: '+20.8%' },
  { id: 6, name: 'TrendFollower', winRate: 73, profit: 7890, copiers: 156, monthly: '+16.5%' },
];

export function CopyTrading() {
  const { isLoggedIn, login } = useAuth();
  const [token, setToken] = useState('');
  const [copying, setCopying] = useState<number[]>([]);

  if (!isLoggedIn) {
    return (
      <div className="max-w-lg mx-auto mt-12">
        <div className="bg-card border border-border rounded-2xl p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-foreground mb-2">Add Copy Trading Tokens</h2>
          <p className="text-sm text-muted-foreground mb-6">
            To use copy trading, create a Deriv API token with the "Trade" scope enabled.
            Users can browse all pages without login, but trading actions require Deriv authentication.
          </p>
          <button
            onClick={login}
            className="w-full py-3 px-6 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            CONTINUE WITH DERIV LOGIN
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-foreground">Copy Trading</h1>
        <p className="text-sm text-muted-foreground">Follow top traders and replicate their strategies</p>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="text-foreground">API Token</h3>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste your Deriv API token here..."
            className="flex-1 bg-secondary/50 border border-border rounded-lg px-4 py-2.5 text-sm text-foreground font-[JetBrains_Mono,monospace] placeholder:text-muted-foreground focus:outline-none focus:border-primary"
          />
          <button className="px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm transition-all flex items-center gap-2">
            <Copy className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topTraders.map((trader) => (
          <div key={trader.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-sm text-primary">{trader.name.charAt(0)}</span>
              </div>
              <div>
                <p className="text-sm text-foreground">{trader.name}</p>
                <div className="flex items-center gap-1">
                  <Star className="w-3 h-3 text-warning fill-warning" />
                  <span className="text-xs text-muted-foreground">{trader.copiers} copiers</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4">
              <div className="bg-secondary/30 rounded-lg px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Win Rate</p>
                <p className="text-sm font-[JetBrains_Mono,monospace] text-success">{trader.winRate}%</p>
              </div>
              <div className="bg-secondary/30 rounded-lg px-3 py-2">
                <p className="text-[10px] text-muted-foreground">Monthly</p>
                <p className="text-sm font-[JetBrains_Mono,monospace] text-success">{trader.monthly}</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-success" />
                <span className="text-xs text-muted-foreground">${trader.profit.toLocaleString()} profit</span>
              </div>
            </div>

            <button
              onClick={() => setCopying((prev) => prev.includes(trader.id) ? prev.filter(id => id !== trader.id) : [...prev, trader.id])}
              className={`w-full py-2 rounded-lg text-sm transition-all ${
                copying.includes(trader.id)
                  ? 'bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20'
                  : 'bg-primary hover:bg-primary/90 text-primary-foreground'
              }`}
            >
              {copying.includes(trader.id) ? 'Stop Copying' : 'Start Copying'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
