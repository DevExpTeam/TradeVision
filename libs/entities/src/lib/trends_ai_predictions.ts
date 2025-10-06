import { type TrendsAiMetadata } from '@optionswatch/common';
import { CustomBaseEntity } from './base';
import { Column, Entity, PrimaryColumn, Index } from 'typeorm';

@Entity('trends_ai')
export class TrendsAiPredictions extends CustomBaseEntity {
    @PrimaryColumn()
    symbol: string;

    @PrimaryColumn()
    version: string;

    @Index()
    @Column()
    last_prediction: number;

    @Column()
    last_prediction_date: string;

    @Column()
    last_prediction_ts: number;

    @Column('simple-json')
    all_predictions: Array<{ d: string, s: number }>;


    @Column('simple-json')
    metadata: TrendsAiMetadata;
}
