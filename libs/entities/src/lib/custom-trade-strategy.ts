import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { CustomBaseEntity } from './base';
import { ExecutionEntity } from './execution';
import { UserEntity } from './user';

@Entity({ name: 'custom_trade_strategy' })
export class CustomTradeStrategyEntity extends CustomBaseEntity {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @OneToMany(() => ExecutionEntity, (execution) => execution.customStrategy)
    executions: ExecutionEntity[];

    @ManyToOne(() => UserEntity, (user) => user.customTradeStrategies)
    owner: UserEntity;

    @Column()
    ownerId: string;
}
