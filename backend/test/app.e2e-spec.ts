
import { Test, TestingModule } from '@nestjs/testing';
import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from '@jest/globals';
import {
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';

const request = require('supertest');

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';

describe('LaundryKu E2E Testing', () => {
  let app: INestApplication | undefined;
  let prisma: PrismaService | undefined;

  const testEmail = `laundryku-e2e-${Date.now()}@example.com`;
  const testPassword = 'LaundryTest123!';

  let accessToken = '';
  let orderId = '';

  beforeAll(async () => {
    const moduleFixture: TestingModule =
      await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    try {
      if (prisma) {
        await prisma.user.deleteMany({
          where: { email: testEmail },
        });
      }
    } finally {
      if (app) {
        await app.close();
      }
    }
  });

  // =================================
  // REGISTER TESTING
  // =================================
  it('berhasil mendaftarkan akun baru', async () => {
    const response = await request(app!.getHttpServer())
      .post('/auth/register')
      .send({
        name: 'LaundryKu E2E',
        email: testEmail,
        password: testPassword,
      })
      .expect(201);

    expect(response.body).toMatchObject({
      name: 'LaundryKu E2E',
      email: testEmail,
    });

    expect(response.body.passwordHash).toBeUndefined();
  });

  // =================================
  // LOGIN JWT TESTING
  // =================================
  it('berhasil login dan mendapatkan JWT', async () => {
    const response = await request(app!.getHttpServer())
      .post('/auth/login')
      .send({
        email: testEmail,
        password: testPassword,
      })
      .expect(201);

    expect(response.body.accessToken).toEqual(
      expect.any(String),
    );

    accessToken = response.body.accessToken;
  });

  // =================================
  // AUTHORIZATION TESTING
  // =================================
  it('menolak akses orders tanpa JWT', async () => {
    await request(app!.getHttpServer())
      .get('/orders')
      .expect(401);
  });

  // =================================
  // CREATE ORDER TESTING
  // =================================
  it('berhasil membuat pesanan dengan JWT', async () => {
    const response = await request(app!.getHttpServer())
      .post('/orders')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        customer: 'Pelanggan E2E',
        service: 'Cuci Kering',
        weightKg: 3,
        pricePerKg: 7000,
        notes: 'Pesanan untuk pengujian',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      customer: 'Pelanggan E2E',
      service: 'Cuci Kering',
      weightKg: 3,
      pricePerKg: 7000,
      totalPrice: 21000,
      userId: expect.any(String),
    });

    orderId = response.body.id;
  });

  // =================================
  // LIST ORDER TESTING - PAGINATION
  // =================================
  it('berhasil mengambil daftar pesanan dengan pagination', async () => {
    const response = await request(app!.getHttpServer())
      .get('/orders?page=1&limit=10')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.data).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: orderId,
          customer: 'Pelanggan E2E',
        }),
      ]),
    );

    expect(response.body).toMatchObject({
      total: expect.any(Number),
      page: 1,
      limit: 10,
      totalPages: expect.any(Number),
    });
  });

  // =================================
  // UPDATE ORDER TESTING
  // =================================
  it('berhasil mengubah status pesanan', async () => {
    const response = await request(app!.getHttpServer())
      .patch(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        status: 'DIPROSES',
        notes: 'Pesanan sedang diproses',
      })
      .expect(200);

    expect(response.body).toMatchObject({
      id: orderId,
      status: 'DIPROSES',
      notes: 'Pesanan sedang diproses',
    });
  });

  // =================================
  // DELETE ORDER TESTING
  // =================================
  it('berhasil menghapus pesanan', async () => {
    const response = await request(app!.getHttpServer())
      .delete(`/orders/${orderId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body.id).toBe(orderId);
  });
});
