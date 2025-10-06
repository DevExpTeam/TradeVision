import { DynamicModule, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Module({})
export class DatabaseModule {
    static forRoot(typeOrmModuleOptions: TypeOrmModuleOptions): DynamicModule {
        return {
            module: DatabaseModule,
            imports: [
                TypeOrmModule.forRootAsync({
                    imports: [ConfigModule],
                    useFactory: () => typeOrmModuleOptions,
                    inject: [ConfigService],
                    dataSourceFactory: async (options) => {
                        if (!options) throw new Error('No datasource options found');
                        const dataSource = await new DataSource(options).initialize();
                        return dataSource;
                    }
                })
            ],
            exports: [TypeOrmModule]
        };
    }
}
