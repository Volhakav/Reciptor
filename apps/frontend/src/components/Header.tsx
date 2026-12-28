import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth-context';
import {
  Bookmark,
  History,
  LogIn,
  LogOut,
  Package,
  Settings,
  Sparkles,
  KeyRound,
  LayoutGrid,
  ShoppingCart,
  UserPlus,
} from 'lucide-react';
import { Logo, LogoMark } from './ui/Logo';
import { cn } from '../lib/cn';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-w-0 flex-col items-center justify-center gap-1 whitespace-nowrap rounded-2xl px-1 py-2 text-[11px] font-semibold transition-all duration-200 xl:flex-row xl:gap-2 xl:rounded-full xl:px-3 xl:text-[13px]',
    isActive
      ? 'bg-brand-50 text-brand-700 ring-1 ring-brand-100 shadow-xs'
      : 'text-muted hover:bg-canvas-2 hover:text-ink',
  );

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const displayName = user?.firstName || user?.email || 'Guest';
  const initials = displayName
    .split(/[\s@.]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-50 border-b border-line/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center justify-between gap-x-3 px-3 sm:min-h-[4.5rem] sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0 transition-opacity hover:opacity-80">
          <LogoMark size="sm" className="sm:hidden" />
          <Logo size="md" className="hidden sm:flex" />
        </Link>

        {isAuthenticated ? (
          <>
            {/* Own full-width row below xl, inline with the logo from xl up. */}
            <nav className="order-last mb-2 grid w-full grid-cols-7 gap-1 rounded-3xl bg-canvas p-1 ring-1 ring-line/70 xl:order-none xl:mb-0 xl:flex xl:w-auto xl:items-center xl:rounded-full">
              <NavLink to="/" end className={navLinkClass}>
                <Sparkles className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Generator</span>
              </NavLink>
              <NavLink to="/favorites" className={navLinkClass}>
                <Bookmark className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Saved</span>
              </NavLink>
              <NavLink to="/pantry" className={navLinkClass}>
                <Package className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Pantry</span>
              </NavLink>
              <NavLink to="/history" className={navLinkClass}>
                <History className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">History</span>
              </NavLink>
              <NavLink to="/preferences" className={navLinkClass}>
                <Settings className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Preferences</span>
              </NavLink>
              <NavLink to="/shopping-list" className={navLinkClass}>
                <ShoppingCart className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Shopping</span>
              </NavLink>
              <NavLink to="/categories" className={navLinkClass}>
                <LayoutGrid className="h-4 w-4" />
                <span className="sr-only sm:not-sr-only">Categories</span>
              </NavLink>
            </nav>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-line bg-white py-1 pl-1 pr-3 md:flex">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-sun-500 text-[11px] font-bold text-white">
                  {initials || 'R'}
                </span>
                <span className="max-w-[130px] truncate text-xs font-semibold text-ink">
                  {displayName}
                </span>
              </div>

              <Link
                to="/change-password"
                title="Change password"
                className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-canvas-2 hover:text-brand-600"
              >
                <KeyRound className="h-[18px] w-[18px]" />
                <span className="sr-only">Change password</span>
              </Link>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="grid h-10 w-10 place-items-center rounded-full text-muted transition-colors hover:bg-berry-50 hover:text-berry-600"
              >
                <LogOut className="h-[18px] w-[18px]" />
                <span className="sr-only">Sign out</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold text-muted transition-colors hover:bg-canvas-2 hover:text-ink"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign in</span>
            </Link>
            <Link
              to="/register"
              className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-3.5 py-2 text-[13px] font-semibold text-white shadow-glow transition-all hover:from-brand-600 hover:to-brand-500"
            >
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Sign up</span>
            </Link>
          </div>
        )}
      </div>
    </header>
  );
};
