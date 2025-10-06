import { PlanType } from '../../components/pages/home/welcome/Plans';
import { PlanSubPeriod } from '@optionswatch/common';
import { atomWithStorage } from 'jotai/utils';
import { atom } from 'jotai';

export const planSubPeriodAtom = atomWithStorage<PlanSubPeriod>('plan-sub-period', PlanSubPeriod.YEARLY);

export const chosenPriceIdAtom = atom<string | undefined>(undefined);
