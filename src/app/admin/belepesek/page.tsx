import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/dal';
import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/constants';
import { Card } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';

export const metadata: Metadata = {
  title: 'Belépések',
};

// Az utolsó ennyi kísérlet látszik. Régebbihez az adatbázis kell, a napló 30 napig őrződik
const SHOWN_ATTEMPTS = 100;

// A belépési kísérletek naplója: ki, mikor, honnan, sikerült-e. A sikertelen kísérletek
// a korlátozás alapja is (lásd src/lib/loginGuard.ts)
export default async function LoginAttemptsPage() {
  await requireAdmin();

  const attempts = await prisma.loginAttempt.findMany({
    orderBy: { createdAt: 'desc' },
    take: SHOWN_ATTEMPTS,
  });

  const failed = attempts.filter((attempt) => !attempt.success).length;

  return (
    <>
      <PageHeader
        title="Belépések"
        description={
          <>
            Az utolsó {SHOWN_ATTEMPTS} belépési kísérlet, a legfrissebb elöl. A napló 30 napig őrződik.
            {failed > 0 && <> Ebből <span className="font-semibold text-ink">{failed}</span> sikertelen.</>}
          </>
        }
      />

      <Card className="p-5 sm:p-6">
        {attempts.length === 0 ? (
          <p className="text-slate-600">Még nincs rögzített belépési kísérlet.</p>
        ) : (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[34rem] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 text-sm text-slate-600">
                  <th className="px-4 py-2 font-semibold">Időpont</th>
                  <th className="px-4 py-2 font-semibold">E-mail cím</th>
                  <th className="px-4 py-2 font-semibold">IP-cím</th>
                  <th className="px-4 py-2 font-semibold">Eredmény</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt) => (
                  <tr key={attempt.id} className="border-b border-slate-100 last:border-0">
                    <td className="whitespace-nowrap px-4 py-2 tabular-nums">{formatDateTime(attempt.createdAt)}</td>
                    <td className="px-4 py-2 break-all">{attempt.email}</td>
                    <td className="px-4 py-2 tabular-nums text-slate-600">{attempt.ip ?? '–'}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-sm font-semibold ${
                          attempt.success ? 'bg-slate-100 text-slate-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {attempt.success ? 'Sikeres' : 'Sikertelen'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
