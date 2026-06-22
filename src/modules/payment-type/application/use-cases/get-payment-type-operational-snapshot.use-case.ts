import { Injectable, Inject } from '@nestjs/common';
import {
  PaymentTypeRepository,
  PAYMENT_TYPE_REPOSITORY,
} from '../../domain/repositories/payment-type.repository';

export interface PaymentTypeOperationalSnapshot {
  totalPaymentTypes: number;
  activePaymentTypes: number;
  inactivePaymentTypes: number;
  healthy: boolean;
}

@Injectable()
export class GetPaymentTypeOperationalSnapshotUseCase {
  constructor(
    @Inject(PAYMENT_TYPE_REPOSITORY)
    private readonly paymentTypeRepository: PaymentTypeRepository,
  ) {}

  async execute(): Promise<PaymentTypeOperationalSnapshot> {
    const paymentTypes = await this.paymentTypeRepository.findAll();
    const activePaymentTypes = paymentTypes.filter((paymentType) => paymentType.active).length;
    const totalPaymentTypes = paymentTypes.length;

    return {
      totalPaymentTypes,
      activePaymentTypes,
      inactivePaymentTypes: totalPaymentTypes - activePaymentTypes,
      healthy: activePaymentTypes > 0,
    };
  }
}
