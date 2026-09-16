"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { categoryContentSchema } from '@/lib/validation';

// A beküldött nyers értékek: sikertelen mentésnél ezekkel töltjük vissza az űrlapot,
// mert a React az action után a mezőket az alapértékükre állítja
type SubmittedValues = {
  name: string;
  description: string;
  jobs: string;
  sortOrder: string;
  showOnHome: boolean;
};

export type CategoryContentState =
  | { status: 'idle' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string; fieldErrors?: Record<string, string[] | undefined>; values: SubmittedValues };

const textValue = (value: FormDataEntryValue | null) => (typeof value === 'string' ? value : '');

export async function updateCategoryContent(_prev: CategoryContentState, formData: FormData): Promise<CategoryContentState> {
  await requireAdmin();

  const values: SubmittedValues = {
    name: textValue(formData.get('name')),
    description: textValue(formData.get('description')),
    jobs: textValue(formData.get('jobs')),
    sortOrder: textValue(formData.get('sortOrder')),
    showOnHome: formData.get('showOnHome') === 'on',
  };

  const parsed = categoryContentSchema.safeParse({ category: formData.get('category'), ...values });
  if (!parsed.success) {
    return {
      status: 'error',
      message: 'Nem sikerült menteni, javítsd a hibás mezőket.',
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
      values,
    };
  }

  const { category, ...data } = parsed.data;

  try {
    // Upsert: ha egy szakágnak még nincs sora (pl. új környezet), mentéskor létrejön
    await prisma.serviceCategoryContent.upsert({
      where: { category },
      update: data,
      create: { category, ...data },
    });
  } catch (error) {
    console.error('Szakág mentése sikertelen:', error);
    return { status: 'error', message: 'Nem sikerült menteni. Próbáld újra.', values };
  }

  // A szakágak neve és sorrendje a főoldalon, az árkalkulátorban és az admin oldalakon is megjelenik
  revalidatePath('/', 'layout');
  return { status: 'success', message: 'Mentve.' };
}
