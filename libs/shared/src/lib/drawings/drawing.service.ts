import { Injectable } from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { DrawingJSON } from '@optionswatch/common';
import { DrawingsEntity, ScreenerEntity, UserEntity } from '@optionswatch/entities';
import _ from 'lodash';
import { DataSource, Repository } from 'typeorm';

const MAX_NUMBER_OF_DRAWINGS = 20;

@Injectable()
export class DrawingService {
    constructor(
        @InjectRepository(UserEntity)
        public userRepository: Repository<UserEntity>,

        @InjectRepository(DrawingsEntity)
        public drawingsRepository: Repository<DrawingsEntity>,

        @InjectRepository(ScreenerEntity)
        public screenerRepository: Repository<ScreenerEntity>,

        @InjectDataSource() protected readonly dataSource: DataSource
    ) {}

    private async getUserAndScreener(userId: string, ticker: string): Promise<[UserEntity, ScreenerEntity]> {
        const user = await this.userRepository.findOne({
            where: { id: userId }
        });
        if (_.isNil(user)) {
            throw new Error('User not found');
        }
        const screener = await this.screenerRepository.findOne({
            where: { symbol: ticker }
        });
        if (_.isNil(screener)) {
            throw new Error('Ticker not found');
        }
        return [user, screener];
    }

    private async findEntity(userId: string, ticker: string): Promise<DrawingsEntity> {
        return await this.drawingsRepository.findOne({
            where: { screenerSymbol: ticker, ownerId: userId }
        });
    }

    async getDrawings(userId: string, ticker: string) {
        const drawingList = await this.findEntity(userId, ticker);
        if (!drawingList) {
            await this.createDrawingList(userId, ticker);
            return [];
        }
        return drawingList?.drawings;
    }

    async createDrawingList(userId: string, ticker: string) {
        const currentDrawingList = await this.findEntity(userId, ticker);
        if (!_.isNil(currentDrawingList)) {
            throw new Error('Drawing list already exists.');
        }
        const [user, screener] = await this.getUserAndScreener(userId, ticker);
        const drawingList = this.drawingsRepository.create({
            screener: screener,
            drawings: [],
            owner: user
        });
        return await this.drawingsRepository.save(drawingList);
    }

    async updateDrawingList(userId: string, ticker: string, drawings: DrawingJSON[]) {
        const drawingList = await this.findEntity(userId, ticker);
        if (_.isNil(drawingList)) {
            throw new Error('Drawing list does not exist.');
        }
        if (drawings.length > MAX_NUMBER_OF_DRAWINGS) {
            return;
        }
        drawingList.drawings = drawings;
        this.drawingsRepository.save(drawingList);
    }

    async deleteDrawingList(userId: string, ticker: string) {
        const drawingList = await this.findEntity(userId, ticker);
        if (_.isNil(drawingList)) {
            throw new Error('Drawing list does not exist.');
        }
        this.drawingsRepository.delete({ id: drawingList.id });
        // const queryRunner = this.dataSource.createQueryRunner();
        // await queryRunner.connect();
        // await queryRunner.startTransaction();
        // try {
        //     const [user, screener] = await this.getUserAndScreener(userId, ticker);
        //     const drawingList = await queryRunner.manager.findOne(DrawingsEntity, {
        //         where: { owner: user, screener: screener }
        //     });
        //     if (_.isNil(drawingList)) {
        //         throw new Error('Drawing List not found');
        //     }
        //     await queryRunner.manager.delete(DrawingsEntity, {
        //         user_id: userId,
        //         ticker: ticker
        //     });
        //     await queryRunner.commitTransaction();
        // } catch (e) {
        //     await queryRunner.rollbackTransaction();
        //     throw e;
        // } finally {
        //     await queryRunner.release();
        // }
    }
}
