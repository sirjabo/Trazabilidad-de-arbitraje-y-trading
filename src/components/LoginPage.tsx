import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { Button } from './ui/Button';

export function LoginPage() {
  const { login, isLoading, error } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    try {
      await login(email, password);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="w-full max-w-md bg-bg2 border border-border rounded-lg p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-accent mb-2">ARB Tracker</h1>
          <p className="text-text3">Tracking de arbitraje P2P de criptomonedas</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {loginError && (
            <div className="bg-dn/20 border border-dn text-dn px-4 py-3 rounded text-sm">
              {loginError}
            </div>
          )}

          <div>
            <label className="block text-sm text-text2 mb-2">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm text-text2 mb-2">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          <Button
            type="submit"
            variant="primary"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        <div className="text-center text-text3 text-sm">
          <p>ARB Tracker requiere autenticación en Supabase.</p>
          <p className="mt-2">Configura tus variables de entorno en .env.local</p>
        </div>
      </div>
    </div>
  );
}
