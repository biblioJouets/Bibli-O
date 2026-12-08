//src/app/api/stripe/create-portal-session/route.js
import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import Stripe from 'stripe';
import prisma from '@/lib/core/database';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function GET(req) {
  try {
    const requestUrl = new URL(req.url);
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      const login = new URL('/connexion', requestUrl.origin);
      login.searchParams.set('callbackUrl', `${requestUrl.pathname}${requestUrl.search}`);
      return NextResponse.redirect(login);
    }

    const orderId = requestUrl.searchParams.get('orderId');
    const subscriptionId = requestUrl.searchParams.get('subscriptionId');
    const isAdmin = session.user.role === 'ADMIN';
    const userId = parseInt(session.user.id, 10);

    const where = isAdmin ? {} : { userId };

    if (subscriptionId) {
      where.stripeSubscriptionId = subscriptionId;
    } else if (orderId) {
      const id = parseInt(orderId, 10);
      if (!Number.isInteger(id)) {
        return NextResponse.json({ error: "orderId invalide" }, { status: 400 });
      }
      where.id = id;
    } else {
      return NextResponse.json({ error: "orderId ou subscriptionId requis" }, { status: 400 });
    }

    const order = await prisma.orders.findFirst({ where });
    if (!order?.stripeSubscriptionId) {
      return NextResponse.json({ error: "Commande ou abonnement introuvable" }, { status: 404 });
    }

    const subscription = await stripe.subscriptions.retrieve(order.stripeSubscriptionId);

    if (!subscription || !subscription.customer) {
      return NextResponse.json({ error: "Client Stripe introuvable" }, { status: 404 });
    }

    const returnUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/mon-compte`;

    const portalSession = await stripe.billingPortal.sessions.create({
      customer: subscription.customer,
      return_url: returnUrl,
    });

    return NextResponse.redirect(portalSession.url);

  } catch (error) {
    console.error("❌ Erreur création portail Stripe:", error);
    return NextResponse.json({ error: "Erreur interne du serveur" }, { status: 500 });
  }
}
