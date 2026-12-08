/**
 * @jest-environment node
 */
import { GET } from '../route';
import { getServerSession } from 'next-auth';
import Stripe from 'stripe';
import prisma from '@/lib/core/database';

jest.mock('next-auth');
jest.mock('@/app/api/auth/[...nextauth]/route', () => ({ authOptions: {} }));
jest.mock('stripe', () => {
  return jest.fn().mockImplementation(() => ({
    subscriptions: { retrieve: jest.fn() },
    billingPortal: { sessions: { create: jest.fn() } },
  }));
});
jest.mock('@/lib/core/database', () => ({
  __esModule: true,
  default: { orders: { findFirst: jest.fn() } },
}));

function stripeMocks() {
  const instance = Stripe.mock.results[0].value;
  return {
    retrieve: instance.subscriptions.retrieve,
    createPortal: instance.billingPortal.sessions.create,
  };
}

function call(query) {
  return GET(new Request(`http://localhost/api/stripe/create-portal-session?${query}`));
}

describe('API portail Stripe', () => {
  beforeEach(() => {
    getServerSession.mockReset();
    prisma.orders.findFirst.mockReset();
    const { retrieve, createPortal } = stripeMocks();
    retrieve.mockReset();
    createPortal.mockReset();
  });

  it('renvoie vers la connexion sans session', async () => {
    getServerSession.mockResolvedValue(null);
    const res = await call('subscriptionId=sub_other');
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toContain('/connexion');
    expect(res.headers.get('location')).toContain('callbackUrl');
    expect(prisma.orders.findFirst).not.toHaveBeenCalled();
  });

  it('refuse un abonnement qui n\'appartient pas au compte', async () => {
    getServerSession.mockResolvedValue({ user: { id: '10', role: 'USER' } });
    prisma.orders.findFirst.mockResolvedValue(null);

    const res = await call('subscriptionId=sub_other');
    expect(res.status).toBe(404);
    expect(prisma.orders.findFirst).toHaveBeenCalledWith({
      where: { userId: 10, stripeSubscriptionId: 'sub_other' },
    });
    expect(stripeMocks().retrieve).not.toHaveBeenCalled();
  });

  it('ouvre le portail de l\'abonnement du compte connecté', async () => {
    getServerSession.mockResolvedValue({ user: { id: '10', role: 'USER' } });
    prisma.orders.findFirst.mockResolvedValue({ stripeSubscriptionId: 'sub_mine' });
    const { retrieve, createPortal } = stripeMocks();
    retrieve.mockResolvedValue({ customer: 'cus_mine' });
    createPortal.mockResolvedValue({ url: 'https://billing.stripe.com/session/test' });

    const res = await call('orderId=3');
    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe('https://billing.stripe.com/session/test');
    expect(retrieve).toHaveBeenCalledWith('sub_mine');
  });
});
