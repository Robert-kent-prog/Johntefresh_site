import { ExternalLink, Shield } from 'lucide-react';
import { useAuth } from './AuthContext';

export function LoginModal() {
  const { login } = useAuth();

  return (
    <div className="hidden">
      <button onClick={login}>
        <Shield className="w-4 h-4" />
        <ExternalLink className="w-4 h-4" />
      </button>
    </div>
  );
}
