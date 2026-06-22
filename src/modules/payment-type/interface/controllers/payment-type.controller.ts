import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  ParseUUIDPipe,
  Header,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { CreatePaymentTypeUseCase } from '../../application/use-cases/create-payment-type.use-case';
import { ListActivePaymentTypesUseCase } from '../../application/use-cases/list-active-payment-types.use-case';
import { AddAcceptanceRuleUseCase } from '../../application/use-cases/add-acceptance-rule.use-case';
import { UpdatePaymentTypeUseCase } from '../../application/use-cases/update-payment-type.use-case';
import { GetPaymentTypeOperationalSnapshotUseCase } from '../../application/use-cases/get-payment-type-operational-snapshot.use-case';
import { CreatePaymentTypeDto } from '../dtos/create-payment-type.dto';
import { UpdatePaymentTypeDto } from '../dtos/update-payment-type.dto';
import { AddAcceptanceRuleDto } from '../dtos/add-acceptance-rule.dto';

@ApiTags('payment-types')
@Controller('payment-types')
@UsePipes(new ValidationPipe({ whitelist: true, transform: true }))
export class PaymentTypeController {
  constructor(
    private readonly createPaymentTypeUseCase: CreatePaymentTypeUseCase,
    private readonly listActivePaymentTypesUseCase: ListActivePaymentTypesUseCase,
    private readonly addAcceptanceRuleUseCase: AddAcceptanceRuleUseCase,
    private readonly updatePaymentTypeUseCase: UpdatePaymentTypeUseCase,
    private readonly getPaymentTypeOperationalSnapshotUseCase: GetPaymentTypeOperationalSnapshotUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new payment type' })
  @ApiResponse({ status: 201, description: 'Payment type created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  async create(@Body() dto: CreatePaymentTypeDto) {
    return this.createPaymentTypeUseCase.execute({
      name: dto.name,
      description: dto.description,
    });
  }

  @Get()
  @ApiOperation({ summary: 'List all active payment types' })
  @ApiResponse({ status: 200, description: 'Active payment types listed successfully' })
  async findAll() {
    return this.listActivePaymentTypesUseCase.execute();
  }

  @Post(':id/rules')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add an acceptance rule to a payment type' })
  @ApiResponse({ status: 201, description: 'Acceptance rule added successfully' })
  @ApiResponse({ status: 400, description: 'Validation error (min > max)' })
  @ApiResponse({ status: 404, description: 'Payment type not found' })
  async addRule(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: AddAcceptanceRuleDto) {
    return this.addAcceptanceRuleUseCase.execute({
      paymentTypeId: id,
      minValue: dto.minValue,
      maxValue: dto.maxValue,
    });
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a payment type' })
  @ApiResponse({ status: 200, description: 'Payment type updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 404, description: 'Payment type not found' })
  async update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdatePaymentTypeDto) {
    return this.updatePaymentTypeUseCase.execute({
      paymentTypeId: id,
      name: dto.name,
      description: dto.description,
      active: dto.active,
    });
  }

  @Get('health')
  @ApiOperation({ summary: 'Check payment-type operational health' })
  @ApiResponse({ status: 200, description: 'Payment-type subsystem is healthy' })
  @ApiResponse({ status: 503, description: 'No active payment types available' })
  async health() {
    const snapshot = await this.getPaymentTypeOperationalSnapshotUseCase.execute();

    if (!snapshot.healthy) {
      throw new ServiceUnavailableException('No active payment types available');
    }

    return {
      status: 'ok',
      ...snapshot,
    };
  }

  @Get('metrics')
  @Header('Content-Type', 'text/plain; charset=utf-8')
  @ApiOperation({ summary: 'Expose payment-type operational metrics' })
  @ApiResponse({ status: 200, description: 'Payment-type metrics exported' })
  async metrics(): Promise<string> {
    const snapshot = await this.getPaymentTypeOperationalSnapshotUseCase.execute();

    return [
      '# HELP payment_types_total Total configured payment types',
      '# TYPE payment_types_total gauge',
      `payment_types_total ${snapshot.totalPaymentTypes}`,
      '',
      '# HELP payment_types_active_total Active payment types available for orders',
      '# TYPE payment_types_active_total gauge',
      `payment_types_active_total ${snapshot.activePaymentTypes}`,
      '',
      '# HELP payment_types_inactive_total Inactive payment types blocked from orders',
      '# TYPE payment_types_inactive_total gauge',
      `payment_types_inactive_total ${snapshot.inactivePaymentTypes}`,
    ].join('\n');
  }
}
