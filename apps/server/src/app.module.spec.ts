import { Test, TestingModule } from '@nestjs/testing';
import { AppModule } from './app.module';
import { TestHelper } from '../tests/TestHelper';

const testHelper = new TestHelper();

describe('AppModule', () => {
    beforeAll(async () => {
        await testHelper.connectDatabase();
    });

    let app: TestingModule;

    it('should initialize without errors', async () => {
        app = await Test.createTestingModule({
            imports: [AppModule]
        }).compile();

        expect(app).toBeDefined();
    });

    afterAll(async () => {
        await testHelper.clearDatabase();
        await testHelper.disconnectDatabase();
        await app?.close();
    });
});
