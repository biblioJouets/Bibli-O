/**
 * @jest-environment node
 */
import { POST } from '../route';
import { createOrder } from '@/lib/modules/orders/order.service';

jest.mock('next-auth', () => ({ getServerSession: jest.fn() }));
jest.mock('@/app/api/auth/[...nextauth]/route', () => ({ authOptions: {} }));
jest.mock('@/lib/core/database', () => ({ __esModule: true, default: {} }));
jest.mock('@/lib/modules/orders/order.service', () => ({ createOrder: jest.fn() }));

describe('API orders POST', () => {
  it('refuse la création de commande hors paiement Stripe', async () => {
    const res = await POST();
    expect(res.status).toBe(405);
    expect(createOrder).not.toHaveBeenCalled();
  });
});
