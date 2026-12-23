import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
} from '@nestjs/common';

import {
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';

class AiDraftDto {
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  description: string;
}

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(
    private readonly aiService: AiService,
  ) {}

  @Post('laundry-draft')
  async createDraft(@Body() body: AiDraftDto) {
    const description = body.description.trim();

    if (description.length < 5) {
      throw new BadRequestException(
        'Deskripsi minimal 5 karakter',
      );
    }

    const draft = await this.aiService.generateDraft(
      description,
    );

    return {
      message: 'Draf pesanan berhasil dibuat oleh AI Groq',
      draft,
      requiresConfirmation: true,
    };
  }
}
