import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SubscribeEntity } from '@optionswatch/entities';
import { Repository } from 'typeorm';

@Injectable()
export class SubscribeService {
    constructor(
        @InjectRepository(SubscribeEntity)
        private readonly subscribeRepository: Repository<SubscribeEntity>
    ) {}

    async createSubscribe(email) {
        const isExist = await this.subscribeRepository.findOne(email);

        if (!isExist) {
            const data = await this.subscribeRepository.create(email);
            await this.subscribeRepository.save(data);
        }
    }
}
