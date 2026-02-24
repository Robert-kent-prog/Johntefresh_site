import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { useAuth } from './AuthContext';

export function DerivCallback() {
  const navigate = useNavigate();
  const { completeOAuthFromLocation } = useAuth();
  const [status, setStatus] = useState('Verifying Deriv login...');

  useEffect(() => {
    const run = async () => {
      const ok = await completeOAuthFromLocation();
      if (!ok) {
        setStatus('Could not verify login token. Redirecting to dashboard.');
        setTimeout(() => navigate('/dashboard'), 1600);
        return;
      }

      setStatus('Login successful. Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 900);
    };

    run();
  }, [completeOAuthFromLocation, navigate]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center">
      <div className="rounded-xl border border-border bg-card px-6 py-8 text-center max-w-md w-full">
        <h1 className="text-xl mb-2">Deriv OAuth Callback</h1>
        <p className="text-sm text-muted-foreground">{status}</p>
      </div>
    </div>
  );
}
