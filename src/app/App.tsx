import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AuthProvider } from './components/AuthContext';
import { BotProvider } from './components/BotContext';

export default function App() {
  return (
    <AuthProvider>
      <BotProvider>
        <RouterProvider router={router} />
      </BotProvider>
    </AuthProvider>
  );
}
