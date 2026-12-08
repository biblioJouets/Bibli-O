/**
 * @jest-environment node
 */
import { POST } from '../route';
import prisma from '@/lib/core/database';

jest.mock('@/lib/core/database', () => ({
  __esModule: true,
  default: {
    users: {
      findFirst: jest.fn(),
      update: jest.fn(),
    },
  },
}));

jest.mock('bcryptjs', () => ({
  hash: jest.fn().mockResolvedValue('hashed'),
}));

const validToken = 'a'.repeat(64);

function call(body) {
  const req = new Request('http://localhost/api/auth/reset-password', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return POST(req);
}

describe('API reset-password', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('refuse un corps sans token et ne requête pas la base', async () => {
    const res = await call({ password: 'motdepasse' });
    expect(res.status).toBe(400);
    expect(prisma.users.findFirst).not.toHaveBeenCalled();
    expect(prisma.users.update).not.toHaveBeenCalled();
  });

  it('refuse un mot de passe trop court', async () => {
    const res = await call({ token: validToken, password: 'court' });
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/8 caractères/);
    expect(prisma.users.findFirst).not.toHaveBeenCalled();
  });

  it('met à jour le compte dont le token correspond', async () => {
    prisma.users.findFirst.mockResolvedValue({ id: 4 });
    prisma.users.update.mockResolvedValue({ id: 4 });

    const res = await call({ token: validToken, password: 'motdepasse' });
    expect(res.status).toBe(200);
    expect(prisma.users.findFirst).toHaveBeenCalledWith({
      where: {
        resetToken: validToken,
        resetTokenExpiry: { gt: expect.any(Date) },
      },
    });
    expect(prisma.users.update).toHaveBeenCalledWith({
      where: { id: 4 },
      data: { password: 'hashed', resetToken: null, resetTokenExpiry: null },
    });
  });
});
