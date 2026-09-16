import type { AppointmentStatus } from '@prisma/client';

export type DashboardTab = {
  // Az URL-ben ez áll: /admin/dashboard?ful=kuka
  key: string;
  status: AppointmentStatus;
  label: string;
  emptyTitle: string;
  emptyText: string;
};

// A diszpécser pult fülei, a jegy életútjának sorrendjében. Az első fül az alapértelmezett
export const DASHBOARD_TABS: readonly DashboardTab[] = [
  {
    key: 'uj',
    status: 'PENDING',
    label: 'Új igények',
    emptyTitle: 'Nincs új igény',
    emptyText: 'A honlapon beküldött árkalkulációk és hibabejelentések itt jelennek meg elsőként.',
  },
  {
    key: 'folyamatban',
    status: 'IN_PROGRESS',
    label: 'Folyamatban',
    emptyTitle: 'Nincs folyamatban lévő munka',
    emptyText: 'Egy új igény a „Feldolgozás megkezdése” gombbal kerül ide.',
  },
  {
    key: 'befejezve',
    status: 'COMPLETED',
    label: 'Befejezve',
    emptyTitle: 'Még nincs befejezett munka',
    emptyText: 'A folyamatban lévő jegyek a „Munka befejezve” gombbal kerülnek ide.',
  },
  {
    key: 'kuka',
    status: 'DELETED',
    label: 'Kuka',
    emptyTitle: 'A kuka üres',
    emptyText: 'A kukába tett jegyek innen visszaállíthatók vagy véglegesen törölhetők.',
  },
];

export function tabFromParam(value: string | string[] | undefined): DashboardTab {
  const key = Array.isArray(value) ? value[0] : value;
  return DASHBOARD_TABS.find((tab) => tab.key === key) ?? DASHBOARD_TABS[0];
}

// A státuszhoz tartozó fül (és oldal) címe. Az első fül első oldala a sima /admin/dashboard
export function dashboardHref(status: AppointmentStatus, page = 1) {
  const tab = DASHBOARD_TABS.find((item) => item.status === status) ?? DASHBOARD_TABS[0];
  const params = new URLSearchParams();
  if (tab !== DASHBOARD_TABS[0]) params.set('ful', tab.key);
  if (page > 1) params.set('oldal', String(page));
  const query = params.toString();
  return query ? `/admin/dashboard?${query}` : '/admin/dashboard';
}
