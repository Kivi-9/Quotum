import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Quote } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useRegister } from '../hooks/useAuth';

export function RegisterPage() {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: register, isPending, error } = useRegister();

  const apiErr = error as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } } | null;
  const errMsg = apiErr?.response?.data?.message ?? null;
  const fieldErrors = apiErr?.response?.data?.errors ?? {};

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    register({ email, username, password });
  }

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-accent-light flex items-center justify-center mb-3">
            <Quote size={24} className="text-accent" />
          </div>
          <h1 className="font-serif text-3xl font-semibold text-text-primary">Quotum</h1>
          <p className="text-text-secondary text-sm mt-1">Создайте свою коллекцию</p>
        </div>

        <div className="bg-surface rounded-card shadow-card p-6">
          <h2 className="font-serif text-xl font-semibold text-text-primary mb-6">
            Регистрация
          </h2>

          {errMsg && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-[10px] text-sm text-red-600">
              {errMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              error={fieldErrors['email']?.[0]}
              required
            />
            <Input
              label="Имя пользователя"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="username"
              autoComplete="username"
              error={fieldErrors['username']?.[0]}
              hint="Только буквы, цифры и _"
              required
            />
            <Input
              label="Пароль"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="new-password"
              error={fieldErrors['password']?.[0]}
              hint="Минимум 6 символов"
              required
            />
            <Button type="submit" variant="primary" size="lg" loading={isPending} className="mt-2">
              Создать аккаунт
            </Button>
          </form>
        </div>

        <p className="text-center text-sm text-text-secondary mt-6">
          Уже есть аккаунт?{' '}
          <Link to="/login" className="text-accent font-medium hover:underline">
            Войти
          </Link>
        </p>
      </div>
    </div>
  );
}
