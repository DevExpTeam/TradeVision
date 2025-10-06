import { Broker, Execution } from '@optionswatch/common';
import { IsNotEmpty } from 'class-validator';

export class TradesListDto {
    @IsNotEmpty()
    readonly executions: Execution[];
    readonly broker: Broker;
    readonly filter: 'stocks' | 'options' | null;
}
