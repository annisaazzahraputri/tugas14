
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type OrderStatus =
  | 'MENUNGGU'
  | 'DIPROSES'
  | 'SELESAI'
  | 'DIAMBIL';

type ListOrdersOptions = {
  page?: number;
  limit?: number;
  status?: OrderStatus;
};

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // Optimisasi: select, pagination, filter database
  async list(userId: string, options: ListOrdersOptions = {}) {
    const page = Math.max(1, options.page ?? 1);
    const limit = Math.min(100, Math.max(1, options.limit ?? 10));
    const skip = (page - 1) * limit;

    const where = {
      userId,
      ...(options.status ? { status: options.status } : {}),
    };

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        select: {
          id: true,
          customer: true,
          service: true,
          weightKg: true,
          totalPrice: true,
          status: true,
        },
        orderBy: {
          createdAt: 'desc',
        },
        skip,
        take: limit,
      }),

      this.prisma.order.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  create(
    userId: string,
    data: {
      customer: string;
      service: string;
      weightKg: number;
      pricePerKg: number;
      notes?: string;
    },
  ) {
    const totalPrice = Math.round(
      data.weightKg * data.pricePerKg,
    );

    return this.prisma.order.create({
      data: { ...data, totalPrice, userId },
    });
  }

  update(
    userId: string,
    id: string,
    data: {
      status?: OrderStatus;
      notes?: string;
    },
  ) {
    return this.prisma.order.update({
      where: { id, userId },
      data,
    });
  }

  remove(userId: string, id: string) {
    return this.prisma.order.delete({
      where: { id, userId },
    });
  }
}
