import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import Link from "next/link";
import prisma from "@/lib/core/database/index";
import OrdersTabs from "@/components/admin/OrdersTabs";

export const metadata = { title: "Commandes — Admin Bibli'O Jouets" };

// Forcer le rendu dynamique car on lit la session
export const dynamic = "force-dynamic";

const orderInclude = {
  Users: {
    select: { id: true, firstName: true, lastName: true, email: true, phone: true },
  },
  OrderProducts: {
    include: {
      Products: {
        select: { id: true, name: true, images: true, reference: true, price: true, biblioPrice: true },
      },
    },
  },
  giftCode: {
    select: {
      code: true,
      amount: true,
      recipientName: true,
      recipientEmail: true,
      message: true,
    },
  },
};

export default async function AdminOrdersPage({ searchParams }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "ADMIN") redirect("/");

  const params = await searchParams;
  const page = Math.max(1, parseInt(params?.page || "1", 10) || 1);
  const pageSize = 50;
  const skip = (page - 1) * pageSize;

  const paged = (where, orderBy) =>
    prisma.orders.findMany({
      where,
      include: orderInclude,
      orderBy,
      skip,
      take: pageSize,
    });

  const [rentalOrders, exchangeOrders, returningOrders, adoptionOrders, refillOrders, giftOrders] =
    await Promise.all([
      paged({ orderType: "RENTAL" }, { createdAt: "desc" }),
      paged({ orderType: "EXCHANGE" }, { createdAt: "desc" }),
      paged({ status: { in: ["RETURNING", "RETURNED"] } }, { updatedAt: "desc" }),
      paged({
        OR: [
          { orderType: "ADOPTION" },
          {
            orderType: { in: ["RENTAL", "EXCHANGE"] },
            OrderProducts: { some: { renewalIntention: "ADOPTE" } },
          },
        ],
      }, { createdAt: "desc" }),
      paged({ orderType: "REFILL" }, { createdAt: "desc" }),
      paged({ orderType: "GIFT_CARD" }, { createdAt: "desc" }),
    ]);

  // Exclure de Location les commandes dont TOUS les produits sont marqués ADOPTE
  const filteredRentalOrders = rentalOrders.filter((o) => {
    if (o.OrderProducts.length === 0) return true;
    return o.OrderProducts.some((op) => op.renewalIntention !== "ADOPTE");
  });

  // Sérialisation des dates pour passage au Client Component
  const serialize = (orders) =>
    orders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      updatedAt: o.updatedAt.toISOString(),
      rentalStartDate: o.rentalStartDate?.toISOString() ?? null,
      resetTokenExpiry: undefined,
      OrderProducts: o.OrderProducts.map((op) => ({
        ...op,
        rentalEndDate: op.rentalEndDate?.toISOString() ?? null,
        nextBillingDate: op.nextBillingDate?.toISOString() ?? null,
      })),
    }));

  const hasMore = [rentalOrders, exchangeOrders, returningOrders, adoptionOrders, refillOrders, giftOrders]
    .some((list) => list.length === pageSize);

  return (
    <>
      <nav aria-label="Pages de commandes" style={{ display: "flex", gap: "12px", alignItems: "center", margin: "12px 24px", color: "#2E1D21" }}>
        {page > 1 ? <Link href={`/admin/orders?page=${page - 1}`}>Page précédente</Link> : <span>Page précédente</span>}
        <span>Page {page} · {pageSize} commandes par onglet</span>
        {hasMore ? <Link href={`/admin/orders?page=${page + 1}`}>Page suivante</Link> : <span>Page suivante</span>}
      </nav>
      <OrdersTabs
      rentalOrders={serialize(filteredRentalOrders)}
      exchangeOrders={serialize(exchangeOrders)}
      returningOrders={serialize(returningOrders)}
      adoptionOrders={serialize(adoptionOrders)}
      refillOrders={serialize(refillOrders)}
      giftOrders={serialize(giftOrders)}
    />
    </>
  );
}
