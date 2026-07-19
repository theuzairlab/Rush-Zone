import { Test, TestingModule } from '@nestjs/testing';
import { BadRequestException } from '@nestjs/common';
import { TournamentsService } from './tournaments.service';
import { SupabaseService } from '../supabase/supabase.service';

describe('TournamentsService', () => {
  let service: TournamentsService;
  let supabase: {
    isConfigured: boolean;
    admin: {
      from: jest.Mock;
    };
  };

  const mockTournament = {
    id: 't1',
    title: 'Test Cup',
    map: 'Bermuda',
    mode: 'Battle Royale',
    type: 'squad',
    entry_fee: 500,
    prize_pool: 5000,
    max_slots: 10,
    filled_slots: 0,
    start_time: new Date().toISOString(),
    status: 'upcoming',
    banner: 'linear-gradient(135deg, #FF6B2C, #FFD700)',
    managed_by: null,
    created_at: new Date().toISOString(),
  };

  beforeEach(async () => {
    supabase = {
      isConfigured: true,
      admin: { from: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TournamentsService,
        { provide: SupabaseService, useValue: supabase },
      ],
    }).compile();

    service = module.get(TournamentsService);
  });

  describe('register', () => {
    it('throws BadRequestException when user has insufficient FC', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 't1',
        name: 'Test Cup',
        map: 'Bermuda',
        mode: 'Battle Royale',
        type: 'squad',
        entryFee: 500,
        prizePool: 5000,
        slots: { filled: 0, total: 10 },
        startTime: mockTournament.start_time,
        status: 'upcoming',
        banner: mockTournament.banner,
        managedBy: null,
        createdAt: mockTournament.created_at,
      });

      const chain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null }),
        single: jest.fn().mockResolvedValue({ data: { fc_balance: 100 } }),
      };
      supabase.admin.from.mockReturnValue(chain);

      await expect(service.register('t1', 'user-1')).rejects.toThrow(BadRequestException);
      await expect(service.register('t1', 'user-1')).rejects.toThrow('Insufficient FC for entry fee');
    });

    it('throws BadRequestException when already registered', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 't1',
        name: 'Test Cup',
        map: 'Bermuda',
        mode: 'Battle Royale',
        type: 'squad',
        entryFee: 0,
        prizePool: 5000,
        slots: { filled: 0, total: 10 },
        startTime: mockTournament.start_time,
        status: 'upcoming',
        banner: mockTournament.banner,
        managedBy: null,
        createdAt: mockTournament.created_at,
      });

      const chain = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: { user_id: 'user-1' } }),
      };
      supabase.admin.from.mockReturnValue(chain);

      await expect(service.register('t1', 'user-1')).rejects.toThrow('Already registered');
    });

    it('throws BadRequestException when tournament is full', async () => {
      jest.spyOn(service, 'findOne').mockResolvedValue({
        id: 't1',
        name: 'Test Cup',
        map: 'Bermuda',
        mode: 'Battle Royale',
        type: 'squad',
        entryFee: 0,
        prizePool: 5000,
        slots: { filled: 10, total: 10 },
        startTime: mockTournament.start_time,
        status: 'upcoming',
        banner: mockTournament.banner,
        managedBy: null,
        createdAt: mockTournament.created_at,
      });

      await expect(service.register('t1', 'user-1')).rejects.toThrow('Tournament is full');
    });
  });
});
