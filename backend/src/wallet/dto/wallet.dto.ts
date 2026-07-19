import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class TransferDto {
  @IsUUID()
  receiverId!: string;

  @IsInt()
  @Min(1)
  amount!: number;
}

export class DepositDto {
  @IsInt()
  @Min(1)
  amount!: number;

  @IsString()
  @IsOptional()
  tid?: string;
}

export class WithdrawDto {
  @IsInt()
  @Min(1)
  amount!: number;

  @IsString()
  @IsOptional()
  tid?: string;
}
