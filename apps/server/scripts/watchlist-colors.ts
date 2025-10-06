import { NestFactory } from '@nestjs/core';
import { WatchlistEntity } from '@optionswatch/entities';
import { AppModule } from '../src/app.module';
import { UserService } from '@optionswatch/shared';
import { WatchlistService } from '@optionswatch/shared';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const usersService = app.get<UserService>(UserService);
    const watchlistService = app.get<WatchlistService>(WatchlistService);
    const allowedColors = [
        '#1457D9',
        '#FF2A2A',
        '#FF9103',
        '#AB47BC',
        '#28B16A',
        '#2DDDD3',
        '#E44C9E',
        '#6D46DB',
        '#FAFF1E',
        '#BA905E'
    ];

    try {
        const users = await usersService.getAllUsersWithWatchlists();
        const updatedWatchlists: WatchlistEntity[] = [];
        for (const user of users) {
            const { watchlistsOwned } = user;

            watchlistsOwned.forEach((w, index) => {
                if (index >= allowedColors.length) {
                    console.log(`Skipped color for watchlist ${w.id}. userId: ${user.id}`);
                    return;
                }
                w.color = allowedColors[index];
                updatedWatchlists.push({ ...w } as WatchlistEntity);
            });
        }

        await watchlistService.watchlistRepository.save(updatedWatchlists, { chunk: 500 });
        process.exit(0);
    } catch (e: any) {
        console.log(e.message);
        process.exit(1);
    }
}

bootstrap();
