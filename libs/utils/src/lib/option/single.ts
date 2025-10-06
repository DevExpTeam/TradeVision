import {
    OptionLeg,
    OptionLegDetails,
    OptionLegDetailsMap,
    OptionLegQuantity,
    OptionLegTrait
} from '@optionswatch/common';
import { isNil } from 'lodash';
import { getDxFeedOptionsDateId } from './dxfeed';

export type OptionKeyFields = {
    ticker: string;
    expirationDate: string;
    callOrPut: 'put' | 'call';
    strike: number;
};

type OptionVariableFields = {
    buyOrSell: 'buy' | 'sell';
    contractIncrement: number;
    contracts: number;
};

type OptionJson = {
    keyFields: OptionKeyFields;
    variableFields: OptionVariableFields;
    details?: OptionLegDetails;
};

export class OptionTradeSingle {
    keyFields: OptionKeyFields;
    variableFields: OptionVariableFields;
    details?: OptionLegDetails = undefined;

    constructor(args: {
        ticker: string;
        expirationDate: string;
        callOrPut: 'put' | 'call';
        strike: number;
        buyOrSell: 'buy' | 'sell';
        contractIncrement: number;
        contracts: number;
        legDetailsMap?: { calls: OptionLegDetailsMap; puts: OptionLegDetailsMap };
    }) {
        const { ticker, expirationDate, callOrPut, strike, buyOrSell, contractIncrement, contracts } = args;
        this.keyFields = { ticker, expirationDate, callOrPut, strike };
        this.variableFields = { buyOrSell, contractIncrement, contracts };
        if (args.legDetailsMap) this.populateDetails(args.legDetailsMap);
    }

    // OptionLegDetails[]
    populateDetails(legDetailsMap: { calls: OptionLegDetailsMap; puts: OptionLegDetailsMap }) {
        const strike = this.getStrike();
        const map = this.getCallOrPut() === 'call' ? legDetailsMap.calls : legDetailsMap.puts;
        if (strike && map) {
            this.details = map[strike.toFixed(2)];
        }
    }

    equals(other: OptionTradeSingle) {
        return JSON.stringify(this.toJson()) === JSON.stringify(other.toJson());
    }

    // TODO: DUPLICATE CODE FROM getDxFeedOptionsDateId
    toOptionSymbol(): string {
        const { ticker, expirationDate, callOrPut, strike } = this.keyFields;
        // convert 2024-04-12 to 240412
        const dateId = getDxFeedOptionsDateId(expirationDate);
        const contractType = callOrPut === 'call' ? 'C' : 'P';
        return `.${ticker}${dateId}${contractType}${strike}`;
    }

    getKeyFields(): OptionKeyFields {
        return this.keyFields;
    }

    isVariableFieldsSet() {
        const { buyOrSell, contractIncrement, contracts } = this.variableFields;
        if (isNil(buyOrSell) || isNil(contractIncrement) || isNil(contracts)) {
            return false;
        }
        return true;
    }

    setVariableFields(variable: OptionVariableFields) {
        this.variableFields = variable;
    }

    setBuyOrSell(buyOrSell: 'buy' | 'sell') {
        this.variableFields.buyOrSell = buyOrSell;
    }

    setContractIncrement(contractIncrement: number) {
        this.variableFields.contractIncrement = contractIncrement;
    }

    setContracts(contracts: number) {
        this.variableFields.contracts = contracts;
    }

    incrementContracts() {
        if (!this.variableFields.contracts || !this.variableFields.contractIncrement) return;
        this.variableFields.contracts += this.variableFields.contractIncrement;
    }

    refreshDetails(details: OptionLegDetails) {
        const prevDetails = this.details ?? {};
        this.details = { ...details, ...prevDetails };
    }

    hasDetails() {
        return !isNil(this.details);
    }

    toJson(): OptionJson {
        return {
            keyFields: this.keyFields,
            variableFields: this.variableFields,
            details: this.details
        };
    }

    fromJson(json: OptionJson): OptionTradeSingle {
        const newOptionTradeSingle = new OptionTradeSingle({ ...json.keyFields, ...json.variableFields });
        if (json.details) newOptionTradeSingle.refreshDetails(json.details);
        return newOptionTradeSingle;
    }

    toOldLegFormat(): OptionLeg {
        if (!this.hasDetails()) {
            throw new Error('OptionTradeSingle not hydrated !');
        }
        if (!this.isVariableFieldsSet()) {
            throw new Error(`One or more variable fields not defined ! ${this.variableFields}`);
        }
        const trait: OptionLegTrait = {
            callOrPut: this.getCallOrPut(),
            buyOrSell: this.getBuyOrSell(),
            contractIncrement: this.getContractIncrement()
        };
        const { strike } = this.keyFields;
        const quantity: OptionLegQuantity = {
            strike,
            contracts: this.getContracts(),
            details: this.getDetails()
        };
        return { trait, quantity };
    }

    getTicker() {
        return this.keyFields.ticker;
    }
    getExpirationDate() {
        return this.keyFields.expirationDate;
    }
    getCallOrPut() {
        return this.keyFields.callOrPut;
    }
    getStrike() {
        return this.keyFields.strike;
    }
    getBuyOrSell() {
        return this.variableFields.buyOrSell;
    }
    getContractIncrement() {
        return this.variableFields.contractIncrement;
    }
    getContracts() {
        return this.variableFields.contracts;
    }
    getDetails() {
        return this.details;
    }
}
