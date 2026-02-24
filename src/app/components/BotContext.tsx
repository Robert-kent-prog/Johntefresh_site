import React, { createContext, useContext, useMemo, useState } from 'react';

export interface BotFile {
  id: string;
  name: string;
  source: 'uploaded' | 'library';
  uploadedAt?: string;
}

interface BotContextType {
  bots: BotFile[];
  selectedBotId: string | null;
  selectedBot: BotFile | null;
  addUploadedBots: (files: FileList | null) => void;
  selectBot: (botId: string) => void;
}

const initialBots: BotFile[] = [
  { id: 'bot-1', name: 'Quick strategy bot', source: 'library' },
  { id: 'bot-2', name: 'Rise/Fall starter', source: 'library' },
  { id: 'bot-3', name: 'Digit analysis pro', source: 'library' },
];

const BotContext = createContext<BotContextType>({
  bots: initialBots,
  selectedBotId: 'bot-1',
  selectedBot: initialBots[0],
  addUploadedBots: () => {},
  selectBot: () => {},
});

export function useBots() {
  return useContext(BotContext);
}

export function BotProvider({ children }: { children: React.ReactNode }) {
  const [bots, setBots] = useState<BotFile[]>(initialBots);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(initialBots[0]?.id || null);

  const value = useMemo<BotContextType>(() => {
    const selectedBot = bots.find((bot) => bot.id === selectedBotId) || null;

    return {
      bots,
      selectedBotId,
      selectedBot,
      addUploadedBots: (files) => {
        if (!files || files.length === 0) return;

        const uploaded = Array.from(files).map((file) => ({
          id: `uploaded-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          name: file.name,
          source: 'uploaded' as const,
          uploadedAt: new Date().toISOString(),
        }));

        setBots((prev) => [...uploaded, ...prev]);
        setSelectedBotId(uploaded[0]?.id || selectedBotId);
      },
      selectBot: (botId) => {
        setSelectedBotId(botId);
      },
    };
  }, [bots, selectedBotId]);

  return <BotContext.Provider value={value}>{children}</BotContext.Provider>;
}
