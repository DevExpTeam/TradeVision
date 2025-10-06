import { DataSource } from 'typeorm';
import { Seeder } from 'typeorm-extension';

export class Users1709914703705 implements Seeder {
    track = true; // run only once; false if run everytime
    name = 'Users1709914703705';

    public async run(dataSource: DataSource): Promise<any> {
        const queryRunner = dataSource.createQueryRunner();
        await queryRunner.startTransaction();
        try {
            await queryRunner.query(`INSERT INTO public.users (
            id,
            name,
            email,
            "emailVerified",
            image,
            "createdAt",
            "updatedAt",
            paid_email_sent,
            "role",
            flags,
            "password"
            ) VALUES
        (
            '24008b07-10bf-481e-a43f-4b9d2ec744a2',
            'Jeffrey Tang',
            'jeffrey.tang09@gmail.com',
            '2023-10-10T18:31:58.221Z',
            'https://lh3.googleusercontent.com/a/AGNmyxZ-xipxWv8Q4JueB6_vq_VyLmHr7o4KdK3IdxLQhw=s96-c',
            NULL,
            0,
            false,
            'user',
            NULL,
            'd105e7fb4f407d08bc57435647f3a18b8def5d95730a2938d6dc0226387f15f2'
        );`);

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
