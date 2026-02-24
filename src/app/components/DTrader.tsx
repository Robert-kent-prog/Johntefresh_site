import { ExternalLink } from 'lucide-react';

export function DTrader() {
  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <h1>D-Trader</h1>
      <p className="text-sm text-muted-foreground">
        D-Trader is provided by Deriv. Use your Deriv account to open the official trading interface.
      </p>
      <a
        href="https://app.deriv.com"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-lg bg-primary text-primary-foreground px-4 py-2 text-sm"
      >
        Open D-Trader
        <ExternalLink className="w-4 h-4" />
      </a>
    </div>
  );
}
