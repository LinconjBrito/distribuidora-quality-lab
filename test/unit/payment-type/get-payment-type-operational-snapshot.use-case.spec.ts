import { GetPaymentTypeOperationalSnapshotUseCase } from '@modules/payment-type/application/use-cases/get-payment-type-operational-snapshot.use-case';
import { PaymentTypeEntity } from '@modules/payment-type/domain/entities/payment-type.entity';

describe('GetPaymentTypeOperationalSnapshotUseCase', () => {
  let useCase: GetPaymentTypeOperationalSnapshotUseCase;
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

    useCase = new GetPaymentTypeOperationalSnapshotUseCase(paymentTypeRepository as any);
  });

  function createPaymentType(name: string, active = true): PaymentTypeEntity {
    const paymentType = PaymentTypeEntity.create({ name });
    if (!active) {
      paymentType.deactivate();
    }
    return paymentType;
  }

  it('reports counts and healthy=true when there is at least one active payment type', async () => {
    paymentTypeRepository.findAll.mockResolvedValue([
      createPaymentType('PIX', true),
      createPaymentType('Boleto', false),
    ]);

    const snapshot = await useCase.execute();

    expect(snapshot).toEqual({
      totalPaymentTypes: 2,
      activePaymentTypes: 1,
      inactivePaymentTypes: 1,
      healthy: true,
    });
  });

  it('reports healthy=false when no active payment types remain', async () => {
    paymentTypeRepository.findAll.mockResolvedValue([
      createPaymentType('PIX', false),
      createPaymentType('Boleto', false),
    ]);

    const snapshot = await useCase.execute();

    expect(snapshot.healthy).toBe(false);
    expect(snapshot.activePaymentTypes).toBe(0);
    expect(snapshot.inactivePaymentTypes).toBe(2);
  });
});
