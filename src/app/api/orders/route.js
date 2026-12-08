import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import prisma from "@/lib/core/database";

// Les commandes payantes sont créées par le webhook Stripe vérifié.
// Ce POST acceptait un totalAmount client et décrémentait le stock sans paiement.
export async function POST() {
  return NextResponse.json(
    { message: "Les commandes sont créées après confirmation du paiement." },
    { status: 405 }
  );
}

// 2. GET: Lister les commandes (Admin), paginé
export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
        return NextResponse.json({ error: "Accès interdit" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);
    const pageSize = 50;

    const where = {};
    const [orders, total] = await Promise.all([
      prisma.orders.findMany({
        where,
        include: {
          Users: {
            select: { firstName: true, lastName: true, email: true, phone: true }
          },
          OrderProducts: {
            include: {
              Products: {
                select: { id: true, name: true, images: true, reference: true, price: true, biblioPrice: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.orders.count({ where }),
    ]);

    return NextResponse.json({ orders, total, page, pageSize });
  } catch (error) {
    console.error("Erreur API Order GET:", error);
    return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
  }
}

// 3. PATCH: Modifier le statut (Admin)
export async function PATCH(req) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Accès interdit" }, { status: 403 });
    }

    const body = await req.json();
    const { orderId, status, trackingNumber } = body;

    const ALLOWED_STATUSES = ['PENDING','PREPARING','SHIPPED','ACTIVE','RETURNING','RETURNED','COMPLETED','CANCELLED'];
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Statut invalide" }, { status: 400 });
    }

    const updatedOrder = await prisma.orders.update({
      where: { id: parseInt(orderId) },
      data: {
        status,
        trackingNumber: trackingNumber || null,
      }
    });

    return NextResponse.json(updatedOrder);
  } catch (error) {
    console.error("Erreur API Order PATCH:", error);
    return NextResponse.json({ error: "Erreur update" }, { status: 500 });
  }
}