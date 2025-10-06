import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdatesEntity } from '@optionswatch/entities';
import { Repository } from 'typeorm';
import { CreateUpdateDto, UpdateUpdateDto } from '../dto';
import { getNowEpoch } from '@optionswatch/utils';

@Injectable()
export class UpdatesService {
    constructor(
        @InjectRepository(UpdatesEntity)
        private readonly updatesRepository: Repository<UpdatesEntity>
    ) {}

    async getUpdates({ include_all }: { include_all?: boolean }) {
        const nowEpoch = getNowEpoch();

        const query = this.updatesRepository.createQueryBuilder('updates');

        if (!include_all) {
            query
                .where(
                    '(updates.expiration_epoch IS NULL OR updates.expiration_epoch > :nowEpoch) AND (updates.schedule_ts IS NULL OR updates.schedule_ts <= :nowEpoch)',
                    { nowEpoch }
                )
                .orderBy('id', 'DESC');
        }

        const [data, count] = await query.getManyAndCount();

        return { data, count };
    }

    async rateResource(id, is_it_helpful) {
        const updatesItem = await this.updatesRepository.findOneBy({ id });
        updatesItem[is_it_helpful ? 'is_it_helpful' : 'is_not_helpful']++;
        await this.updatesRepository.save(updatesItem);
        return updatesItem;
    }

    async addUpdate(body: CreateUpdateDto) {
        return await this.updatesRepository.save(body);
    }

    async deleteUpdate(id: string) {
        const foundUpdate = await this.updatesRepository.findOne({ where: { id } });

        if (!foundUpdate) {
            throw new Error('Update does not exist.');
        }
        return await this.updatesRepository.delete({ id });
    }

    async updateUpdateItem(id: string, body: UpdateUpdateDto) {
        const foundUpdate = await this.updatesRepository.findOne({ where: { id } });

        if (!foundUpdate) {
            throw new Error('Update does not exist.');
        }

        return await this.updatesRepository.save({ ...foundUpdate, ...body });
    }
}
