import { useEffect, useMemo, useRef, useState } from 'react';

interface TickPoint {
  epoch: number;
  quote: number;
}

const DERIV_APP_ID = import.meta.env.VITE_DERIV_APP_ID || '128960';
const DERIV_WS_URL = import.meta.env.VITE_DERIV_WS_URL || 'wss://ws.derivws.com/websockets/v3';

export function useDerivTicks(symbol = 'R_10') {
  const [ticks, setTicks] = useState<TickPoint[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    setTicks([]);
    setError(null);

    const ws = new WebSocket(`${DERIV_WS_URL}?app_id=${DERIV_APP_ID}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      ws.send(JSON.stringify({ ticks: symbol, subscribe: 1 }));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      if (data.error) {
        setError(data.error.message || 'Market stream unavailable');
        return;
      }

      if (data.msg_type === 'tick' && data.tick) {
        const point = { epoch: Number(data.tick.epoch), quote: Number(data.tick.quote) };
        setTicks((prev) => [...prev.slice(-79), point]);
      }
    };

    ws.onerror = () => {
      setError('Could not connect to Deriv market feed.');
    };

    ws.onclose = () => {
      setIsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [symbol]);

  const latest = useMemo(() => ticks[ticks.length - 1] || null, [ticks]);

  return {
    ticks,
    latest,
    isConnected,
    error,
  };
}
