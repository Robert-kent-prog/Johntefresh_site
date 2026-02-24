interface ExecuteTradeParams {
  token: string;
  symbol: string;
  amount: number;
  currency: string;
  duration: number;
  durationUnit?: 't' | 's' | 'm';
  contractType: 'CALL' | 'PUT' | 'DIGITOVER' | 'DIGITUNDER';
  barrier?: number;
}

interface TradeResult {
  buyPrice: number;
  payout: number;
  profit: number;
  status: string;
  contractId: number;
  transactionId?: number;
}

const DERIV_APP_ID = import.meta.env.VITE_DERIV_APP_ID || '128960';
const DERIV_WS_URL = import.meta.env.VITE_DERIV_WS_URL || 'wss://ws.derivws.com/websockets/v3';

export async function executeDerivTrade(params: ExecuteTradeParams): Promise<TradeResult> {
  const {
    token,
    symbol,
    amount,
    currency,
    duration,
    durationUnit = 't',
    contractType,
    barrier,
  } = params;

  return new Promise((resolve, reject) => {
    const ws = new WebSocket(`${DERIV_WS_URL}?app_id=${DERIV_APP_ID}`);
    let proposalId = '';
    let contractId = 0;

    const timeout = setTimeout(() => {
      ws.close();
      reject(new Error('Trade request timed out.'));
    }, 30000);

    const fail = (message: string) => {
      clearTimeout(timeout);
      ws.close();
      reject(new Error(message));
    };

    ws.onopen = () => {
      ws.send(JSON.stringify({ authorize: token }));
    };

    ws.onerror = () => fail('Could not connect to Deriv trading socket.');

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.error) {
        fail(data.error.message || 'Deriv trading error.');
        return;
      }

      if (data.msg_type === 'authorize') {
        const payload: Record<string, unknown> = {
          proposal: 1,
          amount,
          basis: 'stake',
          contract_type: contractType,
          currency,
          duration,
          duration_unit: durationUnit,
          symbol,
        };

        if (typeof barrier === 'number') {
          payload.barrier = String(barrier);
        }

        ws.send(JSON.stringify(payload));
      }

      if (data.msg_type === 'proposal' && data.proposal?.id) {
        proposalId = data.proposal.id;
        ws.send(JSON.stringify({ buy: proposalId, price: amount }));
      }

      if (data.msg_type === 'buy' && data.buy?.contract_id) {
        contractId = Number(data.buy.contract_id);
        ws.send(JSON.stringify({ proposal_open_contract: 1, contract_id: contractId, subscribe: 1 }));
      }

      if (data.msg_type === 'proposal_open_contract' && data.proposal_open_contract?.is_sold) {
        const poc = data.proposal_open_contract;
        clearTimeout(timeout);
        ws.close();
        resolve({
          buyPrice: Number(poc.buy_price || amount),
          payout: Number(poc.payout || 0),
          profit: Number(poc.profit || 0),
          status: String(poc.status || 'unknown'),
          contractId,
          transactionId: Number(poc.transaction_ids?.buy || 0) || undefined,
        });
      }
    };
  });
}
