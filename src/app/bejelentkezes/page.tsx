import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentAdmin } from '@/lib/dal';
import { Card } from '@/components/ui/Card';
import { Wordmark } from '@/components/ui/Wordmark';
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
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="mb-6">
        <Wordmark size="md" />
      </div>
      <Card className="w-full max-w-sm p-6 sm:p-8">
        <h1 className="text-center text-3xl font-bold">Admin belépés</h1>
        <p className="mt-1.5 text-center text-slate-600">Diszpécser pult és árlista kezelése</p>
        <div className="mt-8">
          <LoginForm />
        </div>
      </Card>
    </div>
  );
}
