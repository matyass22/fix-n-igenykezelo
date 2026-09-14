"use server";

import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/password';
import { createSession, deleteSession } from '@/lib/session';
import { loginSchema } from '@/lib/validation';

export type LoginState = { error: string; email?: string } | undefined;

export async function login(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get('email'),
    password: formData.get('password'),
  });
  if (!parsed.success) {
    return { error: 'Add meg az e-mail címet és a jelszót.' };
  }

  const { email, password } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  let isValid = false;
  if (user) {
    isValid = await verifyPassword(password, user.passwordHash);
  } else {
    // Nem létező fióknál is lefut egy hash-elés, hogy a válaszidő ne árulja el, létezik-e az e-mail cím
    await hashPassword(password);
  }

  // Szándékosan ugyanaz az üzenet minden esetben
  if (!user || !isValid || user.role !== 'ADMIN') {
    return { error: 'Hibás e-mail cím vagy jelszó.', email };
  }

  await createSession(user.id, user.role);
  redirect('/admin/dashboard');
}

export async function logout() {
  await deleteSession();
  redirect('/bejelentkezes');
}
