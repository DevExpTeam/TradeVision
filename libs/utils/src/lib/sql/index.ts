export function sqlIfThen(args: { condition: string; ifResult: string; elseResult: string; alias?: string }): string {
    const q = `CASE WHEN ${args.condition} THEN ${args.ifResult} ELSE ${args.elseResult} END`;
    return !args.alias ? q : `${q} AS "${args.alias}"`;
}

export function sqlConvertEpoch(args: { columnName: string; alias?: string; timezone?: string }): string {
    const finalTimezone = args.timezone ?? 'America/New_york';
    const dateColSql = `TIMEZONE( '${finalTimezone}', TO_TIMESTAMP(${args.columnName}) )`;
    const dateStringSql = `TO_CHAR(${dateColSql}, 'yyyy/mm/dd')`;
    return sqlIfThen({
        condition: `${args.columnName} IS NULL`,
        ifResult: 'NULL',
        elseResult: dateStringSql,
        alias: args.alias
    });
}

export function sqlDaysDiff(args: {
    columnName: string;
    alias?: string;
    isFuture: boolean;
    timezone?: string;
}): string {
    const finalTimezone = args.timezone ?? 'America/New_york';
    const dateColSql = `TIMEZONE( '${finalTimezone}', TO_TIMESTAMP(${args.columnName}) )`;
    const timeNow = `TIMEZONE( '${finalTimezone}', NOW() )`;
    const diffColSql = args.isFuture ? `${dateColSql} - ${timeNow}` : `${timeNow} - ${dateColSql}`;
    const dayDiffColSql = `
  CASE 
  WHEN DATE_PART( 'day', ${diffColSql} ) > 0 THEN DATE_PART( 'day', ${diffColSql} ) 
  WHEN DATE_PART( 'day', ${diffColSql} ) = 0 THEN 1 
  ELSE 0 END`;
    return sqlIfThen({
        condition: `${args.columnName} IS NULL`,
        ifResult: 'NULL',
        elseResult: dayDiffColSql,
        alias: args.alias
    });
}
