"use server";

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/dal';
import { categoryContentSchema, formText, type FormState } from '@/lib/validation';

export type CategoryContentState = FormState<{
  name: string;
  description: string;
  jobs: string;
  sortOrder: string;
  showOnHome: boolean;
}>;

export async function updateCategoryContent(_prev: CategoryContentState, formData: FormData): Promise<CategoryContentState> {
  await requireAdmin();

  // A beküldött nyers értékek, sikertelen mentésnél ezekkel töltjük vissza az űrlapot
  const values = {
    name: formText(formData.get('name')),
    description: formText(formData.get('description')),
    jobs: formText(formData.get('jobs')),
    sortOrder: formText(formData.get('sortOrder')),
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
    // Ha egy szakágnak még nincs sora (pl. új környezet), mentéskor létrejön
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
