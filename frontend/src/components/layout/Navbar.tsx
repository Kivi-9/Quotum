import { NavLink, Link } from 'react-router-dom';
import { Layers, Grid, Compass, User, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useLogout } from '../../hooks/useAuth';
import { cn } from '../../utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'Колода', icon: Layers },
  { to: '/collection', label: 'Коллекция', icon: Grid },
  { to: '/discover', label: 'Открыть', icon: Compass },
  { to: '/profile', label: 'Профиль', icon: User },
];

export function Navbar() {
  const user = useAuthStore((s) => s.user);
  const { mutate: logout } = useLogout();

  return (
    <>
      {/* Desktop sidebar */}
      <nav className="hidden md:flex flex-col justify-between w-56 shrink-0 bg-surface border-r border-border px-4 py-6 h-screen sticky top-0">
        <div className="flex flex-col gap-1">
          {/* Logo */}
          <div className="px-3 mb-6">
            <Link
              to="/"
              className="font-serif text-2xl font-semibold text-text-primary hover:text-accent transition-colors duration-150"
            >
              Quotum
            </Link>
            {user && (
              <p className="text-xs text-text-muted mt-0.5 truncate">@{user.username}</p>
            )}
          </div>

          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-accent-light text-accent'
                    : 'text-text-secondary hover:bg-border hover:text-text-primary'
                )
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </div>

        <button
          onClick={() => logout()}
          className="flex items-center gap-3 px-3 py-2.5 rounded-[10px] text-sm font-medium text-text-secondary hover:bg-red-50 hover:text-red-500 transition-all duration-150"
        >
          <LogOut size={18} />
          Выйти
        </button>
      </nav>

      {/* Mobile bottom bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border px-2 pb-safe">
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 px-4 py-3 text-xs font-medium transition-colors',
                  isActive ? 'text-accent' : 'text-text-muted'
                )
              }
            >
              <Icon size={22} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>
    </>
  );
}
