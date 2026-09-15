import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentAdmin } from '@/lib/dal';
import LoginForm from './LoginForm';

export const metadata: Metadata = {
  title: 'Admin belépés',
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  // Teljes (adatbázisos) ellenőrzés: érvénytelen fiók régi cookie-val nem kerül átirányítási hurokba
  if (await getCurrentAdmin()) {
    redirect('/admin/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-sm w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-2xl font-extrabold text-slate-900 text-center">Admin belépés</h1>
        <p className="text-sm text-slate-500 text-center mt-2 mb-8">Diszpécser pult és árlista kezelése</p>
        <LoginForm />
      </div>
    </div>
  );
}
