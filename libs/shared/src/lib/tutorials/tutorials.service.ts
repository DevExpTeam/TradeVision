import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TutorialsEntity, UserEntity } from '@optionswatch/entities';
import { Repository } from 'typeorm';
import { CreateTutorialDto, UpdateCategoryOrderDto, UpdateTutorialDto } from '../dto';
import axios from 'axios';

const revalidateTutorials = async () => {
    await axios.get(`${process.env.CLIENT_BASE_URL}/api/revalidate?secret=${process.env.SECRET_INTEGRATION_KEY}`);
};
@Injectable()
export class TutorialsService {
    constructor(
        @InjectRepository(TutorialsEntity)
        private readonly tutorialsRepository: Repository<TutorialsEntity>,

        @InjectRepository(UserEntity)
        private readonly userRepository: Repository<UserEntity>
    ) {}

    async getTutorials() {
        const query = this.tutorialsRepository.createQueryBuilder('tutorials');

        const [data, count] = await query.getManyAndCount();

        return { data, count };
    }

    async addTutorial(body: CreateTutorialDto) {
        const res = await this.tutorialsRepository.save(body);
        await revalidateTutorials();
        return res;
    }

    async deleteTutorial(id: string) {
        const foundTutorial = await this.tutorialsRepository.findOne({ where: { id } });

        if (!foundTutorial) {
            throw new Error('Tutorial does not exist.');
        }
        const res = await this.tutorialsRepository.delete({ id });
        await revalidateTutorials();

        return res;
    }

    async updateTutorialItem(id: string, body: UpdateTutorialDto) {
        const foundTutorial = await this.tutorialsRepository.findOne({ where: { id } });

        if (!foundTutorial) {
            throw new Error('Tutorial does not exist.');
        }
        const res = await this.tutorialsRepository.save({ ...foundTutorial, ...body });
        await revalidateTutorials();

        return res;
    }

    async addFavorite(userId, tutorialId) {
        const user = await this.userRepository.findOne({
            where: { id: userId },
            relations: ['favoriteTutorials']
        });

        const tutorial = await this.tutorialsRepository.findOne({ where: { id: tutorialId } });

        if (!user || !tutorial) {
            throw new Error('User or tutorial not found');
        }

        // Check if the tutorial is already in the favorites
        const tutorialIndex = user.favoriteTutorials.findIndex(({ id }) => id == tutorialId);

        if (tutorialIndex === -1) {
            user.favoriteTutorials.push(tutorial);
        } else {
            user.favoriteTutorials.splice(tutorialIndex, 1);
        }

        return await this.userRepository.save(user);
    }

    async updateCategoryOrder({ categoryId, order }: UpdateCategoryOrderDto) {
        const allTutorials = await this.tutorialsRepository.find();

        const updatedRows = allTutorials.map((tutorial) => {
            if (tutorial.category !== categoryId) {
                return tutorial;
            } else {
                return { ...tutorial, category_order: order };
            }
        });

        const res = await this.tutorialsRepository.save(updatedRows);
        await revalidateTutorials();

        return res;
    }
}
