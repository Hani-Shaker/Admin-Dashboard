import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar';
import HeaderActions from './HeaderActions';
import { useAuth } from '../context/AuthContext';

// Add a line here when you add a new page
const PAGE_TITLES = { users: 'Users', products: 'Products', orders: 'Orders', carts: 'Carts', settings: 'Settings' };

export default function Layout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const parts = pathname.split('/');
  const title = parts[3] === 'new' ? 'Add Product' : parts[4] === 'edit' ? 'Edit Product' : PAGE_TITLES[parts[2]] ?? 'Dashboard';

  return (
    <div className="min-h-screen bg-page text-fg">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-line bg-surface px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="rounded-lg border border-line p-2 text-fg-soft lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-xl font-semibold text-fg">{title}</h1>
          </div>
          <HeaderActions user={user} onLogout={logout} />
        </header>
        <main className="p-4 sm:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
