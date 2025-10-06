import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EconomicsEntity } from '@optionswatch/entities';
import { getPaginationSort } from '@optionswatch/utils';
import { Repository } from 'typeorm';
import moment from 'moment';
import { SortDir } from '@optionswatch/common';
import { PaginatedQuery } from '../dto';
import { decodeQuery } from '../query';

const formatString = 'YYYY-MM-DD';

// const IMPORTANT_EVENTS_REGEX = [
//     /^Fed Interest Rate Decision$/,
//     /^Fed Chair .*/,
//     /^Non Farm Payrolls$/,
//     /^Core PCE Price Index MoM$/,
//     /^Inflation Rate YoY$/,
//     /^Core Inflation Rate YoY$/,
//     /^Core Inflation Rate MoM$/,
//     /^Presidential Election$/,
//     /^Unemployment Rate$/,
//     /^JOLTs Job Openings$/,
//     /^ISM Manufacturing PMI$/,
//     /^Retail Sales MoM$/,
//     /^ISM Services PMI$/,
//     /^Personal Spending MoM$/,
//     /^PPI MoM$/,
//     /^GDP Growth Rate.*$/,
//     /^FOMC Minutes$/
// ];

@Injectable()
export class EventsService {
    constructor(
        @InjectRepository(EconomicsEntity)
        private eventRepository: Repository<EconomicsEntity>
    ) {}

    async getImportantUpcomingsEvents() {
        const today = moment().format(formatString);
        const weekAfter = moment().add(1, 'week').format(formatString);

        const query = this.eventRepository.createQueryBuilder('event');
        query
            .where(
                // 'event.datetime >= :today AND event.datetime <= :weekAfter AND (event.impact = :impactHigh OR event.impact = :impactMedium) AND event.country = :country',
                'event.datetime >= :today AND event.datetime <= :weekAfter AND event.impact = :impactHigh AND event.country = :country',
                {
                    today,
                    weekAfter,
                    impactHigh: 'high',
                    // impactMedium: 'medium',
                    country: 'US'
                }
            )
            .orderBy('datetime', 'ASC');

        const [data] = await query.getManyAndCount();

        // const importantEvents = data
        //     .filter(({ event }) => IMPORTANT_EVENTS_REGEX.some((regex) => regex.test(event)))
        //     .slice(0, 10);
        // return { data: importantEvents, count: importantEvents.length };
        const transformedData = data.slice(0, 10);
        return { data: transformedData, count: transformedData.length };
    }

    async getAllUpcomingsEvents({ limit, offset, q, sort, direction }: PaginatedQuery) {
        const userDefinedQuery = q ? decodeQuery(q) : {};
        const defaultDirection = Object.keys(userDefinedQuery).length ? SortDir.ASC : SortDir.DESC;

        const order = getPaginationSort({
            sort,
            direction,
            defaultSort: 'datetime',
            defaultDirection
        });

        const [data, count] = await this.eventRepository.findAndCount({
            where: userDefinedQuery,
            order,
            take: limit ?? 30,
            skip: offset ?? 0
        });

        return {
            data: data.map(({ datetime, ...rest }) => ({
                datetime:
                    // "datetime === rest.date" means that we don't have time for the event
                    datetime === rest.date
                        ? datetime
                        : moment.utc(datetime).tz('America/New_York').format(`${formatString} HH:mm:ss`),
                ...rest
            })),
            count
        };
    }
}
