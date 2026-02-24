import { useMemo, useState } from "react";
import {
  Play,
  Square,
  FolderOpen,
  Search,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Upload,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { useBots } from "./BotContext";
import { executeDerivTrade } from "./useDerivTrading";
import {
  VOLATILITY_MARKETS,
  VOLATILITY_TO_SYMBOL,
} from "../constants/volatilityMarkets";

const leftMenu = [
  "Analysis Logics",
  "Trade parameters",
  "Purchase conditions",
  "Sell conditions (optional)",
  "Restart trading conditions",
  "Analysis",
  "Utility",
  "Virtual Hook Switcher",
];

type Transaction = {
  id: string;
  buyPrice: number;
  payout: number;
  profit: number;
  status: string;
  contractId: number;
};

export function BotBuilder() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState<
    "summary" | "transactions" | "journal"
  >("summary");
  const [market, setMarket] = useState("Volatility 10 (1s) Index");
  const [tradeType, setTradeType] = useState<"Rise/Fall" | "Over/Under">(
    "Rise/Fall",
  );
  const [entryDirection, setEntryDirection] = useState<"Rise" | "Fall">("Rise");
  const [digitDirection, setDigitDirection] = useState<"Over" | "Under">(
    "Over",
  );
  const [barrier, setBarrier] = useState("5");
  const [stake, setStake] = useState("0.5");
  const [duration, setDuration] = useState("1");
  const [isRunning, setIsRunning] = useState(false);
  const [isPlacingTrade, setIsPlacingTrade] = useState(false);
  const [tradeError, setTradeError] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [journal, setJournal] = useState<string[]>([]);

  const { isLoggedIn, login, accessToken, user } = useAuth();
  const { bots, selectedBot, selectedBotId, selectBot, addUploadedBots } =
    useBots();

  const filteredMenu = useMemo(
    () =>
      leftMenu.filter((item) =>
        item.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  const appendJournal = (line: string) => {
    setJournal((prev) =>
      [`${new Date().toLocaleTimeString()} - ${line}`, ...prev].slice(0, 40),
    );
  };

  const runSingleTrade = async () => {
    if (!isLoggedIn) {
      login();
      return;
    }

    if (!accessToken) {
      setTradeError("Missing Deriv access token. Please login again.");
      return;
    }

    const amount = Number(stake);
    const contractDuration = Number(duration);
    if (!amount || amount <= 0 || !contractDuration || contractDuration <= 0) {
      setTradeError("Stake and duration must be greater than zero.");
      return;
    }

    const symbol = VOLATILITY_TO_SYMBOL[market] || "R_10";
    const contractType =
      tradeType === "Rise/Fall"
        ? entryDirection === "Rise"
          ? "CALL"
          : "PUT"
        : digitDirection === "Over"
          ? "DIGITOVER"
          : "DIGITUNDER";

    appendJournal(`Preparing ${contractType} trade on ${symbol}`);
    setIsPlacingTrade(true);
    setTradeError("");

    try {
      const result = await executeDerivTrade({
        token: accessToken,
        symbol,
        amount,
        currency: user?.currency || "USD",
        duration: contractDuration,
        durationUnit: "t",
        contractType,
        barrier: tradeType === "Over/Under" ? Number(barrier) : undefined,
      });

      setTransactions((prev) =>
        [
          {
            id: `${Date.now()}`,
            buyPrice: result.buyPrice,
            payout: result.payout,
            profit: result.profit,
            status: result.status,
            contractId: result.contractId,
          },
          ...prev,
        ].slice(0, 25),
      );

      appendJournal(
        `Contract #${result.contractId} ${result.status} | P/L: ${result.profit.toFixed(2)}`,
      );
    } catch (error: any) {
      const message = error?.message || "Trade execution failed.";
      setTradeError(message);
      appendJournal(`Error: ${message}`);
    } finally {
      setIsPlacingTrade(false);
    }
  };

  const runOrStop = async () => {
    if (isRunning) {
      setIsRunning(false);
      appendJournal("Bot stopped by user.");
      return;
    }

    setIsRunning(true);
    appendJournal(
      `Bot started with ${selectedBot?.name || "no selected bot"}.`,
    );
    await runSingleTrade();
  };

  const totalProfit = transactions.reduce((sum, tx) => sum + tx.profit, 0);

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card/20">
      <div className="grid lg:grid-cols-[220px_1fr_320px] min-h-[70vh]">
        <aside className="border-r border-border bg-background/80 p-3">
          <button className="w-full rounded-md bg-primary text-primary-foreground py-2 text-sm mb-3">
            Quick strategy
          </button>

          <div className="relative mb-3">
            <Search className="w-4 h-4 text-muted-foreground absolute left-2.5 top-2.5" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-md border border-border bg-secondary/40 pl-9 pr-3 py-2 text-sm"
              placeholder="Search"
            />
          </div>

          <div className="space-y-1 text-sm">
            {filteredMenu.map((item) => (
              <button
                key={item}
                className="w-full text-left rounded-md px-2.5 py-2 hover:bg-secondary/60"
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-4 border-t border-border pt-3">
            <p className="text-xs uppercase tracking-wide text-muted-foreground mb-2">
              My Bots
            </p>
            <div className="space-y-2 max-h-32 overflow-auto">
              {bots.map((bot) => (
                <button
                  key={bot.id}
                  onClick={() => selectBot(bot.id)}
                  className={`w-full text-left rounded-md px-2.5 py-1.5 text-sm border ${
                    selectedBotId === bot.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-secondary/50"
                  }`}
                >
                  {bot.name}
                </button>
              ))}
            </div>
            <label className="mt-2 inline-flex items-center gap-2 text-xs rounded-md border border-border px-2 py-1 cursor-pointer hover:bg-secondary/40">
              <Upload className="w-3.5 h-3.5" />
              Upload bot
              <input
                type="file"
                className="hidden"
                multiple
                onChange={(event) => addUploadedBots(event.target.files)}
              />
            </label>
          </div>
        </aside>

        <section className="p-3 sm:p-4 bg-background/60 border-r border-border">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <button className="h-9 w-9 rounded border border-border flex items-center justify-center">
              <FolderOpen className="w-4 h-4" />
            </button>
            <button className="h-9 w-9 rounded border border-border flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </button>
            <button className="h-9 w-9 rounded border border-border flex items-center justify-center">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button className="h-9 w-9 rounded border border-border flex items-center justify-center">
              <ZoomOut className="w-4 h-4" />
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-[#3dc5c4]/20 p-3">
              <h3 className="text-sm font-semibold mb-3">
                1. Trade Parameters
              </h3>
              <div className="grid gap-2 text-sm">
                <label className="grid gap-1">
                  Market
                  <select
                    value={market}
                    onChange={(e) => setMarket(e.target.value)}
                    className="rounded border border-border bg-background px-2 py-1.5"
                  >
                    {VOLATILITY_MARKETS.map((marketName) => (
                      <option key={marketName}>{marketName}</option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-1">
                  Trade Type
                  <select
                    value={tradeType}
                    onChange={(e) =>
                      setTradeType(e.target.value as "Rise/Fall" | "Over/Under")
                    }
                    className="rounded border border-border bg-background px-2 py-1.5"
                  >
                    <option>Rise/Fall</option>
                    <option>Over/Under</option>
                  </select>
                </label>

                {tradeType === "Rise/Fall" ? (
                  <label className="grid gap-1">
                    Direction
                    <select
                      value={entryDirection}
                      onChange={(e) =>
                        setEntryDirection(e.target.value as "Rise" | "Fall")
                      }
                      className="rounded border border-border bg-background px-2 py-1.5"
                    >
                      <option>Rise</option>
                      <option>Fall</option>
                    </select>
                  </label>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <label className="grid gap-1">
                      Direction
                      <select
                        value={digitDirection}
                        onChange={(e) =>
                          setDigitDirection(e.target.value as "Over" | "Under")
                        }
                        className="rounded border border-border bg-background px-2 py-1.5"
                      >
                        <option>Over</option>
                        <option>Under</option>
                      </select>
                    </label>
                    <label className="grid gap-1">
                      Barrier
                      <input
                        value={barrier}
                        onChange={(e) => setBarrier(e.target.value)}
                        className="rounded border border-border bg-background px-2 py-1.5"
                      />
                    </label>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <label className="grid gap-1">
                    Duration
                    <input
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="rounded border border-border bg-background px-2 py-1.5"
                    />
                  </label>
                  <label className="grid gap-1">
                    Stake ({user?.currency || "USD"})
                    <input
                      value={stake}
                      onChange={(e) => setStake(e.target.value)}
                      className="rounded border border-border bg-background px-2 py-1.5"
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="rounded-md border border-border bg-[#3dc5c4]/20 p-3">
                <h3 className="text-sm font-semibold mb-2">
                  3. Sell conditions
                </h3>
                <div className="rounded bg-background/80 border border-border px-3 py-2 text-sm">
                  if{" "}
                  <span className="text-muted-foreground">
                    Sell is available
                  </span>{" "}
                  then
                </div>
              </div>
              <div className="rounded-md border border-border bg-[#3dc5c4]/20 p-3">
                <h3 className="text-sm font-semibold mb-2">
                  4. Restart trading conditions
                </h3>
                <div className="rounded bg-background/80 border border-border px-3 py-2 text-sm">
                  Trade again
                </div>
              </div>
              {tradeError && (
                <div className="text-xs text-destructive">{tradeError}</div>
              )}
            </div>
          </div>
        </section>

        <aside className="bg-background/70">
          <div className="p-3 border-b border-border flex items-center gap-2">
            <button
              onClick={runOrStop}
              disabled={isPlacingTrade}
              className="inline-flex items-center gap-2 bg-[#46c7c0] hover:opacity-90 disabled:opacity-60 text-white rounded-md px-4 py-2 text-sm"
            >
              {isRunning ? (
                <Square className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              {isRunning ? "Stop" : "Run"}
            </button>
            <div className="text-sm text-muted-foreground">
              Bot {isRunning ? "is running" : "is not running"}
            </div>
          </div>

          <div className="flex border-b border-border text-sm">
            <button
              onClick={() => setActiveTab("summary")}
              className={`px-4 py-2 ${activeTab === "summary" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Summary
            </button>
            <button
              onClick={() => setActiveTab("transactions")}
              className={`px-4 py-2 ${activeTab === "transactions" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab("journal")}
              className={`px-4 py-2 ${activeTab === "journal" ? "bg-primary text-primary-foreground" : ""}`}
            >
              Journal
            </button>
          </div>

          <div className="p-4 text-sm">
            {activeTab === "summary" && (
              <div className="space-y-2">
                <p className="text-muted-foreground mb-3">
                  When you're ready to trade, hit Run.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <Stat
                    label="Selected bot"
                    value={selectedBot?.name || "None"}
                  />
                  <Stat label="Market" value={market} />
                  <Stat label="Trade type" value={`${tradeType}`} />
                  <Stat
                    label="Stake"
                    value={`${user?.currency || "USD"} ${stake}`}
                  />
                  <Stat label="Trades" value={`${transactions.length}`} />
                  <Stat label="Profit/Loss" value={totalProfit.toFixed(2)} />
                </div>
              </div>
            )}

            {activeTab === "transactions" &&
              (transactions.length === 0 ? (
                <p className="text-muted-foreground">
                  No transactions yet. Sign in and run a bot to start trading.
                </p>
              ) : (
                <div className="space-y-2 max-h-[46vh] overflow-auto">
                  {transactions.map((tx) => (
                    <div
                      key={tx.id}
                      className="border border-border rounded-md p-2 text-xs"
                    >
                      <p>Contract #{tx.contractId}</p>
                      <p className="text-muted-foreground">
                        Buy: {tx.buyPrice.toFixed(2)} | Payout:{" "}
                        {tx.payout.toFixed(2)}
                      </p>
                      <p
                        className={
                          tx.profit >= 0 ? "text-success" : "text-destructive"
                        }
                      >
                        P/L: {tx.profit.toFixed(2)} ({tx.status})
                      </p>
                    </div>
                  ))}
                </div>
              ))}

            {activeTab === "journal" &&
              (journal.length === 0 ? (
                <p className="text-muted-foreground">
                  Journal is waiting for bot execution logs.
                </p>
              ) : (
                <div className="space-y-1 max-h-[46vh] overflow-auto text-xs">
                  {journal.map((entry, index) => (
                    <p
                      key={`${entry}-${index}`}
                      className="border-b border-border/40 py-1"
                    >
                      {entry}
                    </p>
                  ))}
                </div>
              ))}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded border border-border bg-secondary/30 p-2">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-xs mt-1">{value}</p>
    </div>
  );
}
