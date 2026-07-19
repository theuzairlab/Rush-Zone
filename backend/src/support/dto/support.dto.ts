import { IsOptional, IsString } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  subject!: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsString()
  content!: string;
}

export class SendTicketMessageDto {
  @IsString()
  content!: string;
}
