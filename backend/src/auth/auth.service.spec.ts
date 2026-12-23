
import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';

describe('AuthService', () => {
  let authService: AuthService;

  // Mock PrismaService
  const mockPrisma: any = {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
  };

  // Mock JwtService
  const mockJwt: any = {
    signAsync: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: mockPrisma,
        },
        {
          provide: JwtService,
          useValue: mockJwt,
        },
      ],
    }).compile();

    authService = module.get<AuthService>(AuthService);
  });

  // =================================
  // REGISTER TESTING
  // =================================
  describe('register', () => {
    it('berhasil mendaftarkan user baru', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      mockPrisma.user.create.mockResolvedValue({
        id: 1,
        name: 'Annisa',
        email: 'annisa@gmail.com',
      });

      const result = await authService.register(
        'Annisa',
        'annisa@gmail.com',
        'password123',
      );

      expect(result).toEqual({
        id: 1,
        name: 'Annisa',
        email: 'annisa@gmail.com',
      });

      expect(mockPrisma.user.create).toHaveBeenCalled();

      const createData =
        mockPrisma.user.create.mock.calls[0][0];

      expect(createData.data.passwordHash).not.toBe('password123');

      expect(
        await bcrypt.compare(
          'password123',
          createData.data.passwordHash,
        ),
      ).toBe(true);
    });

    it('gagal jika email sudah terdaftar', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        email: 'annisa@gmail.com',
      });

      await expect(
        authService.register(
          'Annisa',
          'annisa@gmail.com',
          'password123',
        ),
      ).rejects.toThrow(ConflictException);

      expect(mockPrisma.user.create).not.toHaveBeenCalled();
    });
  });

  // =================================
  // LOGIN TESTING
  // =================================
  describe('login', () => {
    it('berhasil login dan menghasilkan access token', async () => {
      const passwordHash = await bcrypt.hash('password123', 12);

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        name: 'Annisa',
        email: 'annisa@gmail.com',
        passwordHash,
      });

      mockJwt.signAsync.mockResolvedValue('jwt-token-example');

      const result = await authService.login(
        'annisa@gmail.com',
        'password123',
      );

      expect(result).toEqual({
        accessToken: 'jwt-token-example',
        user: {
          id: 1,
          name: 'Annisa',
          email: 'annisa@gmail.com',
        },
      });

      expect(mockJwt.signAsync).toHaveBeenCalledWith({
        sub: 1,
        email: 'annisa@gmail.com',
      });
    });

    it('gagal login jika email tidak ditemukan', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(
        authService.login(
          'salah@gmail.com',
          'password123',
        ),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockJwt.signAsync).not.toHaveBeenCalled();
    });

    it('gagal login jika password salah', async () => {
      const passwordHash = await bcrypt.hash('password123', 12);

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 1,
        name: 'Annisa',
        email: 'annisa@gmail.com',
        passwordHash,
      });

      await expect(
        authService.login(
          'annisa@gmail.com',
          'passwordsalah',
        ),
      ).rejects.toThrow(UnauthorizedException);

      expect(mockJwt.signAsync).not.toHaveBeenCalled();
    });
  });
});
