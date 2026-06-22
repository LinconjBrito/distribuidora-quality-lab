import { UpdatePaymentTypeUseCase } from '@modules/payment-type/application/use-cases/update-payment-type.use-case';
import { PaymentTypeEntity } from '@modules/payment-type/domain/entities/payment-type.entity';
import { BusinessRuleException } from '@shared/domain/exceptions';

describe('UpdatePaymentTypeUseCase', () => {
  let useCase: UpdatePaymentTypeUseCase;
  let paymentTypeRepository: {
    findById: jest.Mock;
    findByName: jest.Mock;
    findAll: jest.Mock;
    findAllActive: jest.Mock;
    save: jest.Mock;
    delete: jest.Mock;
  };

  beforeEach(() => {
    paymentTypeRepository = {
      findById: jest.fn(),
      findByName: jest.fn(),
      findAll: jest.fn(),
      findAllActive: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };

    useCase = new UpdatePaymentTypeUseCase(paymentTypeRepository as any);
  });

  function createPaymentType(name: string, active = true): PaymentTypeEntity {
    const paymentType = PaymentTypeEntity.create({ name, description: `${name} description` });
    if (!active) {
      paymentType.deactivate();
    }

    Object.defineProperty(paymentType, '_id', {
      value: `${name.toLowerCase().replace(/\s+/g, '-')}-id`,
      writable: true,
    });
    Object.defineProperty(paymentType, '_createdAt', {
      value: new Date('2024-01-15T00:00:00.000Z'),
      writable: true,
    });
    Object.defineProperty(paymentType, '_updatedAt', {
      value: new Date('2024-01-15T00:00:00.000Z'),
      writable: true,
    });

    return paymentType;
  }

  it('blocks deactivating the last active payment type', async () => {
    const paymentType = createPaymentType('PIX');
    paymentTypeRepository.findById.mockResolvedValue(paymentType);
    paymentTypeRepository.findAllActive.mockResolvedValue([paymentType]);

    await expect(
      useCase.execute({
        paymentTypeId: paymentType.id,
        active: false,
      }),
    ).rejects.toThrow(BusinessRuleException);
  });

  it('allows deactivating a payment type when another active one remains', async () => {
    const paymentType = createPaymentType('Credit Card');
    const otherActivePaymentType = createPaymentType('Debit Card');
    paymentTypeRepository.findById.mockResolvedValue(paymentType);
    paymentTypeRepository.findAllActive.mockResolvedValue([paymentType, otherActivePaymentType]);
    paymentTypeRepository.save.mockImplementation(async (entity) => {
      Object.defineProperty(entity, '_updatedAt', {
        value: new Date('2024-02-01T00:00:00.000Z'),
        writable: true,
      });
      return entity;
    });

    const result = await useCase.execute({
      paymentTypeId: paymentType.id,
      active: false,
    });

    expect(result.active).toBe(false);
    expect(paymentTypeRepository.save).toHaveBeenCalledTimes(1);
  });
});
