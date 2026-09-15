import { LogOut } from 'lucide-react';
import { logout } from '@/app/bejelentkezes/actions';
import { SubmitButton } from '@/components/ui/SubmitButton';

export default function LogoutButton() {
  return (
    <form action={logout}>
      <SubmitButton variant="ghost" size="sm">
        <LogOut size={18} aria-hidden="true" />
        <span className="sr-only sm:not-sr-only">Kijelentkezés</span>
      </SubmitButton>
    </form>
  );
}
