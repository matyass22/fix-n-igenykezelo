import { LogOut } from 'lucide-react';
import { logout } from '@/app/bejelentkezes/actions';

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button
        type="submit"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl font-bold transition-colors"
      >
        <LogOut size={20} aria-hidden="true" />
        Kijelentkezés
      </button>
    </form>
  );
}
