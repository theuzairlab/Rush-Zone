import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
} from 'class-validator';

export class CreateTournamentDto {
  @IsString()
  title!: string;

  @IsString()
  @IsOptional()
  map?: string;

  @IsString()
  @IsOptional()
  mode?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  entryFee?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  prizePool?: number;

  @IsInt()
  @Min(1)
  maxSlots!: number;

  @IsString()
  @IsOptional()
  startTime?: string;

  @IsEnum(['upcoming', 'live', 'completed'])
  @IsOptional()
  status?: 'upcoming' | 'live' | 'completed';

  @IsString()
  @IsOptional()
  banner?: string;
}

export class UpdateTournamentDto {
  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  map?: string;

  @IsString()
  @IsOptional()
  mode?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  entryFee?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  prizePool?: number;

  @IsInt()
  @Min(1)
  @IsOptional()
  maxSlots?: number;

  @IsInt()
  @Min(0)
  @IsOptional()
  filledSlots?: number;

  @IsString()
  @IsOptional()
  startTime?: string;

  @IsEnum(['upcoming', 'live', 'completed'])
  @IsOptional()
  status?: 'upcoming' | 'live' | 'completed';

  @IsString()
  @IsOptional()
  banner?: string;
}

export class RegisterTournamentDto {
  @IsUUID()
  tournamentId!: string;
}
