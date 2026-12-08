// src/app/api/admin/users/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/core/database';
import { parsePage } from '@/lib/core/pagination';

export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const { page, pageSize, skip, take } = parsePage(searchParams);
    const q = searchParams.get('q')?.trim();

    const where = q
      ? {
          OR: [
            { email: { contains: q, mode: 'insensitive' } },
            { firstName: { contains: q, mode: 'insensitive' } },
            { lastName: { contains: q, mode: 'insensitive' } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.users.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
          role: true,
          stripeCustomerId: true,
          createdAt: true,
          _count: { select: { Orders: true } },
        },
      }),
      prisma.users.count({ where }),
    ]);

    return NextResponse.json({ users, total, page, pageSize }, { status: 200 });
  } catch (error) {
    console.error("Erreur API /admin/users :", error);
    return NextResponse.json(
      { error: "Erreur lors de la récupération des utilisateurs." },
      { status: 500 }
    );
  }
}
