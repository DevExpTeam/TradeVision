import { Column, Entity, Index, PrimaryColumn } from "typeorm";
import { CustomBaseEntity } from "./base";

@Entity({ name: 'popular_ticker' })
export class PopularTickerEntity extends CustomBaseEntity {
  @PrimaryColumn()
  date: string;

  @PrimaryColumn()
  ticker: string;

  @Column({nullable: true})
  name?: string;

  @Column({ type: 'integer' })
  count: number;
}

@Entity({ name: 'recent_ticker' })
export class RecentTickerEntity extends CustomBaseEntity {
  @PrimaryColumn()
  user_id: string;

  @PrimaryColumn()
  ticker: string;

  @Column({nullable: true})
  name?: string;

  @Index()
  @Column()
  last_active: number;
}
