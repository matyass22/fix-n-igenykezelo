import type { ReactNode } from 'react';
import { PageHeader } from '@/components/ui/PageHeader';
import { PrintButton } from './PrintButton';

// Nyomtatható lapok képernyős nézete: fejléc a műveletekkel és nyomtatási útmutatóval, alatta a lapok A4-es előnézete.
// Nyomtatáskor csak a lapok maradnak
export function PrintScreen({
  title,
  description,
  actions,
  controls,
  guidance,
  children,
}: {
  title: string;
  description: ReactNode;
  actions?: ReactNode;
  controls?: ReactNode;
  guidance: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      <div className="print:hidden">
        <PageHeader
          title={title}
          description={description}
          actions={
            <>
              {actions}
              <PrintButton />
            </>
          }
        />
        {controls}
        <p className="mb-6 rounded-lg border border-slate-200 bg-white p-4 text-slate-700">{guidance}</p>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0 print:m-0 print:overflow-visible print:p-0">{children}</div>
    </>
  );
}
