import { DataSource } from 'typeorm';
import { typeOrmModuleOptions } from './orm.config';

const datasource = new DataSource(typeOrmModuleOptions);
export default datasource;
