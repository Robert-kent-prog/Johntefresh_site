import { createBrowserRouter } from 'react-router';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { BotBuilder } from './components/BotBuilder';
import { FreeBots } from './components/FreeBots';
import { AnalysisTool } from './components/AnalysisTool';
import { SignalCenter } from './components/SignalCenter';
import { MoneyManagement } from './components/MoneyManagement';
import { CopyTrading } from './components/CopyTrading';
import { RiskCalculator } from './components/RiskCalculator';
import { DTrader } from './components/DTrader';
import { DerivCallback } from './components/DerivCallback';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: 'dashboard', Component: Dashboard },
      { path: 'bot-builder', Component: BotBuilder },
      { path: 'free-bots', Component: FreeBots },
      { path: 'd-trader', Component: DTrader },
      { path: 'analysis', Component: AnalysisTool },
      { path: 'signals', Component: SignalCenter },
      { path: 'money-management', Component: MoneyManagement },
      { path: 'copy-trading', Component: CopyTrading },
      { path: 'risk-calculator', Component: RiskCalculator },
      { path: 'auth/deriv-callback', Component: DerivCallback },
      { path: '*', Component: Dashboard },
    ],
  },
]);
