import { IsOptional, IsString, IsInt, Min } from 'class-validator';

export class UpdateProfileDto {
  @IsString()
  @IsOptional()
  gamertag?: string;

  @IsString()
  @IsOptional()
  bio?: string;

  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @IsInt()
  @Min(0)
  @IsOptional()
  mmr?: number;
}
