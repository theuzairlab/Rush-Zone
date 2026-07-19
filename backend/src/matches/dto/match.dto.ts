import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateMatchDto {
  @IsInt()
  @Min(200)
  stakeAmount!: number;
}

export class JoinMatchDto {
  @IsUUID()
  matchId!: string;
}

export class SendMessageDto {
  @IsString()
  content!: string;
}

export class ResolveMatchDto {
  @IsUUID()
  winnerId!: string;
}
