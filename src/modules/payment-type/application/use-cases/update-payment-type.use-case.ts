import { Injectable, Inject } from '@nestjs/common';
import {
  PaymentTypeRepository,
  PAYMENT_TYPE_REPOSITORY,
} from '../../domain/repositories/payment-type.repository';
import { NotFoundException, BusinessRuleException } from '@shared/domain/exceptions';

export interface UpdatePaymentTypeInput {
  paymentTypeId: string;
  name?: string;
  description?: string;
  active?: boolean;
}

export interface UpdatePaymentTypeOutput {
  id: string;
  name: string;
  description: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class UpdatePaymentTypeUseCase {
  constructor(
    @Inject(PAYMENT_TYPE_REPOSITORY)
    private readonly paymentTypeRepository: PaymentTypeRepository,
  ) {}

  async execute(input: UpdatePaymentTypeInput): Promise<UpdatePaymentTypeOutput> {
    const paymentType = await this.paymentTypeRepository.findById(input.paymentTypeId);

    if (!paymentType) {
      throw new NotFoundException('Payment type not found', {
        paymentTypeId: input.paymentTypeId,
      });
    }

    if (input.active === false && paymentType.active) {
      const activePaymentTypes = await this.paymentTypeRepository.findAllActive();

      if (activePaymentTypes.length <= 1) {
        throw new BusinessRuleException('Cannot deactivate the last active payment type', {
          paymentTypeId: paymentType.id,
          paymentTypeName: paymentType.name,
          activePaymentTypes: activePaymentTypes.length,
          reason: 'At least one active payment type must remain available for orders',
        });
      }
    }

    paymentType.update({
      name: input.name,
      description: input.description,
      active: input.active,
    });

    const saved = await this.paymentTypeRepository.save(paymentType);

    return {
      id: saved.id,
      name: saved.name,
      description: saved.description,
      active: saved.active,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    };
  }
}
