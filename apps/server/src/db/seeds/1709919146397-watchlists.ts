import { DataSource } from 'typeorm';
import { Seeder } from 'typeorm-extension';

export class Watchlists1709919146397 implements Seeder {
    track = true;
    name = 'Watchlists1709919146397';

    public async run(dataSource: DataSource): Promise<any> {
        const queryRunner = dataSource.createQueryRunner();
        await queryRunner.startTransaction();
        try {
            await queryRunner.query(`
            INSERT INTO public.watchlist (id,name,description,watchlist_item_type,"ownerId","createdAt","updatedAt",is_public,signup_required,subscription_required,"order") VALUES
	 ('7371e37a-a98f-4e16-967e-42836e2587f6','S&P 500 Index','The Standard and Poor''s 500, or simply the S&P 500, is a stock market index tracking the stock performance of 500 of the largest companies listed on stock exchanges in the United States.','Stock','24008b07-10bf-481e-a43f-4b9d2ec744a2',1685495636,0,true,false,false,-1),
	 ('50d59279-1000-450b-a355-74b584ec0606','NASDAQ 100','The Nasdaq-100 is a stock market index made up of 101 equity securities issued by 100 of the largest non-financial companies listed on the Nasdaq stock exchange.','Stock','24008b07-10bf-481e-a43f-4b9d2ec744a2',1685495651,0,true,false,false,-1);
            `);
            console.log(`Seed ${this.name} finished successfully`);
            await queryRunner.commitTransaction();
        } catch (e) {
            console.log(e);
            console.log(`Seed ${this.name} finished with error`);
            await queryRunner.rollbackTransaction();
        } finally {
            await queryRunner.release();
        }
    }
}
