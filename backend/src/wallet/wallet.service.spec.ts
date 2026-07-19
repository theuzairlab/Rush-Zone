import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { SupabaseService } from '../supabase/supabase.service';

describe('WalletService', () => {
  let service: WalletService;
  let supabase: { admin: { from: jest.Mock; rpc: jest.Mock } };

  beforeEach(async () => {
    supabase = {
      admin: {
        from: jest.fn(),
        rpc: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletService,
        { provide: SupabaseService, useValue: supabase },
      ],
    }).compile();

    service = module.get(WalletService);
  });

  describe('getBalance', () => {
    it('returns user balance', async () => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: { fc_balance: 1500 }, error: null }),
      };
      supabase.admin.from.mockReturnValue(chain);

      const result = await service.getBalance('user-1');
      expect(result).toEqual({ balance: 1500 });
    });

    it('throws NotFoundException when user missing', async () => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: { message: 'not found' } }),
      };
      supabase.admin.from.mockReturnValue(chain);

      await expect(service.getBalance('missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('deposit', () => {
    it('creates pending deposit transaction', async () => {
      const userChain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({
          data: { fc_balance: 0, gamertag: 'Tester' },
          error: null,
        }),
      };
      const txChain = {
        insert: jest.fn().mockResolvedValue({ error: null }),
      };
      const adminsChain = {
        select: jest.fn().mockReturnThis(),
        in: jest.fn().mockResolvedValue({ data: [{ id: 'admin-1' }], error: null }),
      };
      const notifChain = {
        insert: jest.fn().mockResolvedValue({ error: null }),
      };
      supabase.admin.from
        .mockReturnValueOnce(userChain)
        .mockReturnValueOnce(txChain)
        .mockReturnValueOnce(adminsChain)
        .mockReturnValueOnce(notifChain);

      const result = await service.deposit('user-1', { amount: 500, tid: 'TXN123' });
      expect(result.message).toContain('admin approval');
      expect(txChain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'deposit',
          amount: 500,
          status: 'pending',
          tid: 'TXN123',
        }),
      );
      expect(notifChain.insert).toHaveBeenCalled();
    });
  });

  describe('withdraw', () => {
    it('throws BadRequestException when balance insufficient', async () => {
      const chain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: { fc_balance: 50 }, error: null }),
      };
      supabase.admin.from.mockReturnValue(chain);

      await expect(
        service.withdraw('user-1', { amount: 500, tid: '03xx' }),
      ).rejects.toThrow(BadRequestException);
    });
  });
});
