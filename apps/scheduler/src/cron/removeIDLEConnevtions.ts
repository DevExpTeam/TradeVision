import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { DataSource } from 'typeorm';
import {l, LogType} from "@optionswatch/common";

@Injectable()
export class KillIdleConnectionsCron {
    constructor(private readonly dataSource: DataSource) {}

    @Cron('*/1 * * * *', { timeZone: 'America/New_York' })
    async killIdleConnections() {
        await this.dataSource.query(`
      SELECT pg_terminate_backend(pid)
      FROM pg_stat_activity
      WHERE state = 'idle' AND pid <> pg_backend_pid();
    `);

    l(LogType.IDLE_CONNECTION, 'IDLE_CONNECTION killed');
    }
}
