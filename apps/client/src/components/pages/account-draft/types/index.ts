import { AccountItem } from '../constants/index';

export interface Item {
    id: AccountItem;
    title: string;
    subtitle: string;
    Icon: any;

    description?: string;
}

export type SubCancelModalStep = 'confirm' | 'discount';
