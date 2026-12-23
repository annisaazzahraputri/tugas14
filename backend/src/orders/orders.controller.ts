
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OrdersService } from './orders.service';

class ListOrdersQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @IsOptional()
  @IsIn(['MENUNGGU', 'DIPROSES', 'SELESAI', 'DIAMBIL'])
  status?: 'MENUNGGU' | 'DIPROSES' | 'SELESAI' | 'DIAMBIL';
}

class CreateOrderDto {
  @IsString()
  customer: string;

  @IsString()
  service: string;

  @IsNumber()
  @Min(0.1)
  weightKg: number;

  @IsNumber()
  @Min(1)
  pricePerKg: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

class UpdateOrderDto {
  @IsOptional()
  @IsIn(['MENUNGGU', 'DIPROSES', 'SELESAI', 'DIAMBIL'])
  status?: 'MENUNGGU' | 'DIPROSES' | 'SELESAI' | 'DIAMBIL';

  @IsOptional()
  @IsString()
  notes?: string;
}

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private orders: OrdersService) {}

  @Get()
  list(@Req() req: any, @Query() query: ListOrdersQueryDto) {
    return this.orders.list(req.user.sub, query);
  }

  @Post()
  create(@Req() req: any, @Body() body: CreateOrderDto) {
    return this.orders.create(req.user.sub, body);
  }

  @Patch(':id')
  update(
    @Req() req: any,
    @Param('id') id: string,
    @Body() body: UpdateOrderDto,
  ) {
    return this.orders.update(req.user.sub, id, body);
  }

  @Delete(':id')
  remove(@Req() req: any, @Param('id') id: string) {
    return this.orders.remove(req.user.sub, id);
  }
}
