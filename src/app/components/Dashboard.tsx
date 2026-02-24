import { useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { Bell, Monitor, Puzzle, HardDriveUpload, Database, AlertTriangle } from 'lucide-react';
import { useBots } from './BotContext';
import { useDerivTicks } from './useDerivTicks';
import { openGoogleDrivePicker } from './useGoogleDriveImport';

const quickCards = [
  { key: 'computer', title: 'My computer', icon: Monitor },
  { key: 'drive', title: 'Google Drive', icon: HardDriveUpload },
  { key: 'builder', title: 'Bot builder', icon: Database },
  { key: 'quick', title: 'Quick strategy', icon: Puzzle },
];

export function Dashboard() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { addUploadedBots } = useBots();
  const { latest, isConnected } = useDerivTicks('R_10');
  const [importBusy, setImportBusy] = useState(false);

  const handleCardClick = async (key: string) => {
    if (key === 'computer') {
      fileInputRef.current?.click();
      return;
    }

    if (key === 'drive') {
      try {
        setImportBusy(true);
        const files = await openGoogleDrivePicker();
        if (files.length > 0) {
          const dt = new DataTransfer();
          files.forEach((file) => dt.items.add(file));
          addUploadedBots(dt.files);
        }
      } catch (error: any) {
        alert(error?.message || 'Google Drive import failed.');
      } finally {
        setImportBusy(false);
      }
      return;
    }

    navigate('/bot-builder');
  };

  return (
    <div className="bg-card/30 border border-border rounded-xl min-h-[70vh] p-4 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between gap-3 mb-6">
        <div className="inline-flex items-center gap-2 bg-secondary/70 text-foreground rounded-full px-3 py-1.5 text-sm">
          <Bell className="w-4 h-4" />
          Announcements
          <span className="inline-flex h-5 min-w-5 rounded-full bg-destructive text-destructive-foreground text-xs items-center justify-center px-1">4</span>
        </div>
        <div className="text-xs sm:text-sm text-muted-foreground text-right">
          {isConnected && latest ? (
            <span>Volatility 10 (1s) live: <span className="text-foreground font-medium">{latest.quote.toFixed(2)}</span></span>
          ) : (
            <span>Connecting to Deriv market...</span>
          )}
        </div>
      </div>

      <div className="max-w-3xl mx-auto text-center py-10 sm:py-16">
        <h1 className="text-3xl sm:text-4xl font-semibold mb-3">Load or build your bot</h1>
        <p className="text-muted-foreground mb-8 sm:mb-10">
          Import a bot from your computer or Google Drive, build it from scratch, or start with a quick strategy.
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
          {quickCards.map((card) => (
            <button
              key={card.key}
              onClick={() => handleCardClick(card.key)}
              className="group rounded-xl border border-border bg-background/40 hover:bg-secondary/40 p-4 sm:p-5 transition-colors"
              disabled={importBusy && card.key === 'drive'}
            >
              <div className="mx-auto mb-3 h-14 w-14 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <card.icon className="w-7 h-7 text-primary" />
              </div>
              <p className="text-sm sm:text-base">{card.key === 'drive' && importBusy ? 'Loading...' : card.title}</p>
            </button>
          ))}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(event) => addUploadedBots(event.target.files)}
      />

      <button className="fixed bottom-16 left-3 z-20 inline-flex items-center gap-2 rounded-md bg-yellow-400 text-black px-3 py-2 text-xs font-semibold">
        <AlertTriangle className="w-3.5 h-3.5" />
        Risk Disclaimer
      </button>
    </div>
  );
}
