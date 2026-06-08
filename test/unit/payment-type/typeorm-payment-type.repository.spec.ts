import { TypeOrmPaymentTypeRepository } from '@modules/payment-type/infrastructure/persistence/typeorm-payment-type.repository';
import { ConflictException } from '@shared/domain/exceptions';

describe('TypeOrmPaymentTypeRepository', () => {
  let repo: TypeOrmPaymentTypeRepository;
  let ormRepository: any;

  beforeEach(() => {
    ormRepository = {
      createQueryBuilder: jest.fn().mockReturnValue({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      }),
      save: jest.fn(),
      delete: jest.fn(),
      find: jest.fn(),
      findOneBy: jest.fn(),
    };

    repo = new TypeOrmPaymentTypeRepository(ormRepository as any);
  });

  it('saves and returns entity when no name conflict', async () => {
    const paymentType = { id: 'pt-1', name: 'PIX' } as any;
    ormRepository.save.mockResolvedValue({ ...paymentType, id: 'pt-1' });

    const result = await repo.save(paymentType);

    expect(ormRepository.createQueryBuilder).toHaveBeenCalled();
    expect(ormRepository.save).toHaveBeenCalledWith(paymentType);
    expect(result.id).toBe('pt-1');
  });

  it('throws ConflictException when a different existing entity has same name', async () => {
    const paymentType = { id: 'pt-2', name: 'Card' } as any;
    ormRepository.createQueryBuilder().getOne.mockResolvedValue({ id: 'existing-id' });

    await expect(repo.save(paymentType)).rejects.toThrow(ConflictException);
  });

  it('maps DB unique constraint errors (23505) to ConflictException', async () => {
    const paymentType = { id: 'pt-3', name: 'Card' } as any;
    ormRepository.createQueryBuilder().getOne.mockResolvedValue(null);
    ormRepository.save.mockRejectedValue({ code: '23505' });

    await expect(repo.save(paymentType)).rejects.toThrow(ConflictException);
  });
});
