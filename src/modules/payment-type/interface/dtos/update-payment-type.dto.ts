import { IsString, IsNotEmpty, MaxLength, IsOptional, IsBoolean, IsIn } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

const PAYMENT_TYPE_STATUSES = ['active', 'inactive', 'suspended', 'disabled'] as const;

export class UpdatePaymentTypeDto {
  @ApiPropertyOptional({ description: 'Payment type name', maxLength: 100 })
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: 'name must be between 1 and 100 characters' })
  @MaxLength(100, { message: 'name must be between 1 and 100 characters' })
  name?: string;

  @ApiPropertyOptional({ description: 'Payment type description', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'description must be at most 500 characters' })
  description?: string;

  @ApiPropertyOptional({ description: 'Whether the payment type is active' })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({
    description: 'Operational status of the payment type',
    enum: PAYMENT_TYPE_STATUSES,
  })
  @IsOptional()
  @IsIn(PAYMENT_TYPE_STATUSES)
  status?: (typeof PAYMENT_TYPE_STATUSES)[number];
}
