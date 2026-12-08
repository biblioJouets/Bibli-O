import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/core/database';
import bcrypt from 'bcryptjs';

const bodySchema = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password: z.string().min(8).max(200),
});

export async function POST(req) {
  try {
    const body = await req.json();
    const parsed = bodySchema.safeParse(body);

    if (!parsed.success) {
      const passwordIssue = parsed.error.issues.some((issue) => issue.path[0] === 'password');
      const message = passwordIssue
        ? "Le mot de passe doit contenir au moins 8 caractères"
        : "Lien invalide ou expiré";
      return NextResponse.json({ message }, { status: 400 });
    }

    const { token, password } = parsed.data;

    const user = await prisma.users.findFirst({
      where: {
        resetToken: token,
        resetTokenExpiry: { gt: new Date() },
      },
    });

    if (!user) {
      return NextResponse.json({ message: "Lien invalide ou expiré" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await prisma.users.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExpiry: null,
      },
    });

    return NextResponse.json({ message: "Mot de passe modifié" }, { status: 200 });

  } catch (error) {
    return NextResponse.json({ message: "Erreur serveur" }, { status: 500 });
  }
}
