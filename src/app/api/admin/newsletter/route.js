// src/app/api/admin/newsletter/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/core/database';
import { parsePage } from '@/lib/core/pagination';

export async function GET(req) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Accès refusé' }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const { page, pageSize, skip, take } = parsePage(searchParams);
    const q = searchParams.get('q')?.trim();
    const filter = searchParams.get('filter') || 'all';

    const where = {};
    if (q) where.email = { contains: q, mode: 'insensitive' };
    if (filter === 'won') where.rouletteWin = true;
    if (filter === 'lost') where.rouletteWin = false;
    if (filter === 'none') where.rouletteWin = null;

    const [subscribers, total, won, lost, none] = await Promise.all([
      prisma.newsletter_subscribers.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take,
      }),
      prisma.newsletter_subscribers.count({ where }),
      prisma.newsletter_subscribers.count({ where: { rouletteWin: true } }),
      prisma.newsletter_subscribers.count({ where: { rouletteWin: false } }),
      prisma.newsletter_subscribers.count({ where: { rouletteWin: null } }),
    ]);

    const all = won + lost + none;
    return NextResponse.json({
      subscribers,
      total,
      page,
      pageSize,
      counts: { total: all, won, lost, none },
    }, { status: 200 });
  } catch (error) {
    console.error('Erreur API /admin/newsletter :', error);
    return NextResponse.json(
      { error: 'Erreur lors de la récupération des abonnés newsletter.' },
      { status: 500 }
    );
  }
}
