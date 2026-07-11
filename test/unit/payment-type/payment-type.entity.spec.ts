import { PaymentTypeEntity } from '@modules/payment-type/domain/entities/payment-type.entity';

describe('PaymentTypeEntity', () => {
  it('keeps active and status aligned across lifecycle transitions', () => {
    const paymentType = PaymentTypeEntity.create({ name: 'Credit Card' });

    expect(paymentType.status).toBe('active');
    expect(paymentType.active).toBe(true);

    paymentType.deactivate();
    expect(paymentType.status).toBe('inactive');
    expect(paymentType.active).toBe(false);

    paymentType.suspend();
    expect(paymentType.status).toBe('suspended');
    expect(paymentType.active).toBe(false);

    paymentType.disable();
    expect(paymentType.status).toBe('disabled');
    expect(paymentType.active).toBe(false);

    paymentType.activate();
    expect(paymentType.status).toBe('active');
    expect(paymentType.active).toBe(true);
  });

  it('rehydrates from persisted state preserving operational status', () => {
    const paymentType = PaymentTypeEntity.rehydrate({
      id: 'pt-1',
      name: 'PIX',
      status: 'suspended',
      active: false,
    });

    expect(paymentType.id).toBe('pt-1');
    expect(paymentType.status).toBe('suspended');
    expect(paymentType.active).toBe(false);
  });
});