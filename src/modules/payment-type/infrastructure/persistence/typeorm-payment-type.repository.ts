import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository as TypeOrmRepo } from 'typeorm';
import { PaymentTypeEntity } from '../../domain/entities/payment-type.entity';
import { PaymentTypeRepository } from '../../domain/repositories/payment-type.repository';
import { ConflictException } from '@shared/domain/exceptions';
import { PaymentTypeMapper } from './payment-type.mapper';
import { PaymentTypeOrmEntity } from './typeorm-payment-type.orm-entity';

@Injectable()
export class TypeOrmPaymentTypeRepository implements PaymentTypeRepository {
  constructor(
    @InjectRepository(PaymentTypeOrmEntity)
    private readonly ormRepository: TypeOrmRepo<PaymentTypeOrmEntity>,
  ) {}

  async findById(id: string): Promise<PaymentTypeEntity | null> {
    const entity = await this.ormRepository.findOne({
      where: { _id: id } as any,
      relations: ['_rules'] as any,
    });

    return entity ? PaymentTypeMapper.toDomain(entity) : null;
  }

  async findByName(name: string): Promise<PaymentTypeEntity | null> {
    const entity = await this.ormRepository.findOne({
      where: { _name: name } as any,
      relations: ['_rules'] as any,
    });

    return entity ? PaymentTypeMapper.toDomain(entity) : null;
  }

  async findAll(): Promise<PaymentTypeEntity[]> {
    const entities = await this.ormRepository.find({ relations: ['_rules'] as any });
    return entities.map((entity) => PaymentTypeMapper.toDomain(entity));
  }

  async findAllActive(): Promise<PaymentTypeEntity[]> {
    const entities = await this.ormRepository.find({
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      where: [{ _status: 'active' }, { _active: true }] as any,
      relations: ['_rules'] as any,
    });

    return entities.map((entity) => PaymentTypeMapper.toDomain(entity));
  }

  async save(paymentType: PaymentTypeEntity): Promise<PaymentTypeEntity> {
   
    const existing = await this.ormRepository
      .createQueryBuilder('pt')
      .select(['pt.id'])
      .where('pt.name = :name', { name: paymentType.name })
      .getOne();

    if (existing && existing.id !== paymentType.id) {
      throw new ConflictException('Payment type name already exists', {
        name: paymentType.name,
        existingId: existing.id,
      });
    }

    try {
      const saved = await this.ormRepository.save(PaymentTypeMapper.toOrm(paymentType));
      return PaymentTypeMapper.toDomain(saved);
    } catch (err: any) {
      const driverCode = err?.code || err?.driverError?.code;
      if (driverCode === '23505' || (err?.message && String(err.message).includes('duplicate key value'))) {
        throw new ConflictException('Payment type name already exists', { name: paymentType.name });
      }

      throw err;
    }
  }

  async delete(id: string): Promise<void> {
    await this.ormRepository.delete(id);
  }
}
