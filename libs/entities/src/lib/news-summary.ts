import { Column, Entity, PrimaryColumn } from 'typeorm';
import { CustomBaseEntity } from './base';

@Entity('news_summary')
export class NewsSummaryEntity extends CustomBaseEntity {
    @PrimaryColumn()
    symbol: string;

    @PrimaryColumn('double precision')
    last_updated: number;

    @Column('simple-json', { nullable: false })
    content: string;
}
