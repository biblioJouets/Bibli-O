/**
 * @jest-environment node
 */
import { DELETE, POST } from '../route';
import { getServerSession } from 'next-auth';
import prisma from '@/lib/core/database';

jest.mock('next-auth');
jest.mock('@/app/api/auth/[...nextauth]/route', () => ({ authOptions: {} }));
jest.mock('@/lib/core/database', () => ({
  __esModule: true,
  default: {
    address: {
      findMany: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
      updateMany: jest.fn(),
      update: jest.fn(),
    },
  },
}));

function callDelete(userId, addressId) {
  const req = new Request(`http://localhost/api/users/${userId}/addresses?addressId=${addressId}`);
  return DELETE(req, { params: { id: String(userId) } });
}

describe('API adresses', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('refuse DELETE sans session', async () => {
    getServerSession.mockResolvedValue(null);
    const res = await callDelete(1, 5);
    expect(res.status).toBe(401);
    expect(prisma.address.delete).not.toHaveBeenCalled();
  });

  it('refuse DELETE sur les adresses d\'un autre utilisateur', async () => {
    getServerSession.mockResolvedValue({ user: { id: '10', role: 'USER' } });
    const res = await callDelete(1, 5);
    expect(res.status).toBe(403);
    expect(prisma.address.delete).not.toHaveBeenCalled();
  });

  it('supprime uniquement une adresse appartenant au compte', async () => {
    getServerSession.mockResolvedValue({ user: { id: '10', role: 'USER' } });
    prisma.address.findFirst.mockResolvedValue({ id: 5, userId: 10 });
    prisma.address.delete.mockResolvedValue({ id: 5 });

    const res = await callDelete(10, 5);
    expect(res.status).toBe(200);
    expect(prisma.address.findFirst).toHaveBeenCalledWith({ where: { id: 5, userId: 10 } });
    expect(prisma.address.delete).toHaveBeenCalledWith({ where: { id: 5 } });
  });

  it('crée une adresse pour le compte connecté', async () => {
    getServerSession.mockResolvedValue({ user: { id: '10', role: 'USER' } });
    prisma.address.findMany.mockResolvedValue([]);
    prisma.address.create.mockResolvedValue({ id: 1, userId: 10 });

    const req = new Request('http://localhost/api/users/10/addresses', {
      method: 'POST',
      body: JSON.stringify({ street: '1 rue des Jouets', postalCode: '34570', city: 'Saussan' }),
    });
    const res = await POST(req, { params: { id: '10' } });

    expect(res.status).toBe(200);
    expect(prisma.address.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: 10, street: '1 rue des Jouets', isDefault: true }),
    });
  });
});
