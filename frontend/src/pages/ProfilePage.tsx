import { useState } from 'react';
import { User, BookOpen, Bookmark, Lock } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useSavedQuotes } from '../hooks/useQuotes';
import { useMyQuotes } from '../hooks/useQuotes';
import { apiClient } from '../api/client';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const { data: myQuotes } = useMyQuotes({ limit: 1 });
  const { data: savedQuotes } = useSavedQuotes();

  const [username, setUsername] = useState(user?.username ?? '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    try {
      const { data } = await apiClient.patch('/users/me', { username });
      setUser(data);
      setProfileMsg('Профиль обновлён');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setProfileMsg(msg ?? 'Ошибка обновления');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwdMsg('');
    setPwdError('');
    if (newPwd.length < 6) { setPwdError('Минимум 6 символов'); return; }
    setSavingPwd(true);
    try {
      await apiClient.post('/users/me/change-password', {
        currentPassword: currentPwd,
        newPassword: newPwd,
      });
      setPwdMsg('Пароль изменён');
      setCurrentPwd('');
      setNewPwd('');
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message;
      setPwdError(msg ?? 'Ошибка смены пароля');
    } finally {
      setSavingPwd(false);
    }
  }

  if (!user) return null;

  return (
    <div className="flex flex-col gap-8 max-w-lg">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl md:text-3xl font-semibold text-text-primary">Профиль</h1>
      </div>

      {/* Avatar + Stats */}
      <div className="bg-surface rounded-card shadow-card p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-accent-light flex items-center justify-center shrink-0">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt={user.username} className="w-16 h-16 rounded-full object-cover" />
          ) : (
            <User size={28} className="text-accent" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-serif text-xl font-semibold text-text-primary truncate">@{user.username}</p>
          <p className="text-text-muted text-sm truncate">{user.email}</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-surface rounded-card shadow-card p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent-light flex items-center justify-center">
            <BookOpen size={18} className="text-accent" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-text-primary tabular-nums">
              {myQuotes?.total ?? 0}
            </p>
            <p className="text-xs text-text-muted">Своих цитат</p>
          </div>
        </div>
        <div className="bg-surface rounded-card shadow-card p-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent-light flex items-center justify-center">
            <Bookmark size={18} className="text-accent" />
          </div>
          <div>
            <p className="text-2xl font-semibold text-text-primary tabular-nums">
              {savedQuotes?.length ?? 0}
            </p>
            <p className="text-xs text-text-muted">Сохранено</p>
          </div>
        </div>
      </div>

      {/* Edit username */}
      <div className="bg-surface rounded-card shadow-card p-6">
        <h2 className="font-serif text-lg font-semibold text-text-primary mb-4">
          Данные профиля
        </h2>
        <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
          <Input
            label="Имя пользователя"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
          <Input label="Email" value={user.email} disabled hint="Email изменить нельзя" />
          {profileMsg && (
            <p className={`text-sm ${profileMsg.includes('Ошибка') ? 'text-red-500' : 'text-accent'}`}>
              {profileMsg}
            </p>
          )}
          <Button type="submit" variant="primary" loading={savingProfile}>
            Сохранить
          </Button>
        </form>
      </div>

      {/* Change password */}
      <div className="bg-surface rounded-card shadow-card p-6">
        <h2 className="font-serif text-lg font-semibold text-text-primary mb-4 flex items-center gap-2">
          <Lock size={18} /> Смена пароля
        </h2>
        <form onSubmit={handleChangePassword} className="flex flex-col gap-4">
          <Input
            label="Текущий пароль"
            type="password"
            value={currentPwd}
            onChange={(e) => setCurrentPwd(e.target.value)}
            placeholder="••••••••"
          />
          <Input
            label="Новый пароль"
            type="password"
            value={newPwd}
            onChange={(e) => setNewPwd(e.target.value)}
            placeholder="••••••••"
            error={pwdError || undefined}
            hint="Минимум 6 символов"
          />
          {pwdMsg && <p className="text-sm text-accent">{pwdMsg}</p>}
          <Button type="submit" variant="primary" loading={savingPwd}>
            Изменить пароль
          </Button>
        </form>
      </div>
    </div>
  );
}
