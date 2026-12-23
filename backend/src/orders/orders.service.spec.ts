
import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { OrdersService } from './orders.service';
import { PrismaService } from '../prisma/prisma.service';

describe('OrdersService', () => {
  let ordersService: OrdersService;

  const mockPrisma: any = {
    order: {
      findMany: jest.fn(),
      count: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
      ],
    }).compile();

    ordersService = module.get<OrdersService>(OrdersService);
  });

  describe('list', () => {
    it('berhasil menampilkan daftar pesanan dengan pagination', async () => {
      const mockOrders = [
        {
          id: 'order-1',
          customer: 'Annisa',
          service: 'Cuci Kering',
          weightKg: 3,
          totalPrice: 21000,
          status: 'MENUNGGU',
        },
      ];

      mockPrisma.order.findMany.mockResolvedValue(mockOrders);
      mockPrisma.order.count.mockResolvedValue(1);

      const result = await ordersService.list('user-1');

      expect(result).toEqual({
        data: mockOrders,
        total: 1,
        page: 1,
        limit: 10,
        totalPages: 1,
      });

      expect(mockPrisma.order.findMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        select: {
          id: true,
          customer: true,
          service: true,
          weightKg: true,
          totalPrice: true,
          status: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });

      expect(mockPrisma.order.count).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
      });
    });

    it('berhasil menerapkan pagination dan filter status', async () => {
      mockPrisma.order.findMany.mockResolvedValue([]);
      mockPrisma.order.count.mockResolvedValue(0);

      const result = await ordersService.list('user-1', {
        page: 2,
        limit: 5,
        status: 'MENUNGGU',
      });

      expect(result).toMatchObject({
        total: 0,
        page: 2,
        limit: 5,
        totalPages: 0,
      });

      expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId: 'user-1',
            status: 'MENUNGGU',
          },
          skip: 5,
          take: 5,
        }),
      );
    });
  });

  describe('create', () => {
    it('berhasil membuat pesanan dan menghitung total harga', async () => {
      const orderData = {
        customer: 'Annisa',
        service: 'Cuci Kering',
        weightKg: 3,
        pricePerKg: 7000,
        notes: 'Jangan gunakan pewangi',
      };

      const mockCreatedOrder = {
        id: 'order-1',
        ...orderData,
        totalPrice: 21000,
        userId: 'user-1',
      };

      mockPrisma.order.create.mockResolvedValue(mockCreatedOrder);

      const result = await ordersService.create('user-1', orderData);

      expect(result).toEqual(mockCreatedOrder);

      expect(mockPrisma.order.create).toHaveBeenCalledWith({
        data: {
          ...orderData,
          totalPrice: 21000,
          userId: 'user-1',
        },
      });
    });

    it('berhasil membulatkan total harga', async () => {
      const orderData = {
        customer: 'Annisa',
        service: 'Cuci Kering',
        weightKg: 2.5,
        pricePerKg: 7001,
      };

      mockPrisma.order.create.mockResolvedValue({
        id: 'order-2',
        ...orderData,
        totalPrice: 17503,
        userId: 'user-1',
      });

      await ordersService.create('user-1', orderData);

      expect(mockPrisma.order.create).toHaveBeenCalledWith({
        data: {
          ...orderData,
          totalPrice: 17503,
          userId: 'user-1',
        },
      });
    });
  });

  describe('update', () => {
    it('berhasil mengubah status pesanan', async () => {
      const updateData = {
        status: 'DIPROSES' as const,
        notes: 'Pesanan sedang dicuci',
      };

      const mockUpdatedOrder = {
        id: 'order-1',
        userId: 'user-1',
        ...updateData,
      };

      mockPrisma.order.update.mockResolvedValue(mockUpdatedOrder);

      const result = await ordersService.update(
        'user-1',
        'order-1',
        updateData,
      );

      expect(result).toEqual(mockUpdatedOrder);

      expect(mockPrisma.order.update).toHaveBeenCalledWith({
        where: {
          id: 'order-1',
          userId: 'user-1',
        },
        data: updateData,
      });
    });
  });

  describe('remove', () => {
    it('berhasil menghapus pesanan', async () => {
      const mockDeletedOrder = {
        id: 'order-1',
        customer: 'Annisa',
        userId: 'user-1',
      };

      mockPrisma.order.delete.mockResolvedValue(mockDeletedOrder);

      const result = await ordersService.remove('user-1', 'order-1');

      expect(result).toEqual(mockDeletedOrder);

      expect(mockPrisma.order.delete).toHaveBeenCalledWith({
        where: {
          id: 'order-1',
          userId: 'user-1',
        },
      });
    });
  });
});
