import { ShieldAlert } from 'lucide-react';

export default function AdminOnlyBanner({ className = '' }) {
  return (
    <div
      role="status"
      className={`flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 ${className}`}
    >
      <ShieldAlert size={20} className="mt-0.5 shrink-0" />
      <div>
        <p className="font-semibold">Limited access</p>
        <p>You are signed in as a regular user. Dashboard data and actions are available to admins only.</p>
      </div>
    </div>
  );
}
