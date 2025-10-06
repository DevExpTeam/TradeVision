export const colorValues = [
    '#EBB0B0',
    '#E9CEA1',
    '#E5DF80',
    '#ADEB97',
    '#A3C3EA',
    '#D8BDED',
    '#E15F5D',
    '#E1B45F',
    '#E2D947',
    '#4BE940',
    '#639AE1',
    '#D7A0E8',
    '#E42C2A',
    '#E49D30',
    '#E7D827',
    '#3CFF0A',
    '#3275E4',
    '#B06CE3',
    '#F3000D',
    '#EE9A14',
    '#F1DA13',
    '#2DFC0F',
    '#1562EE',
    '#BB00EF',
    '#B50911',
    '#E3860E',
    '#D2BD11',
    '#48DE0E',
    '#1455B4',
    '#6E009F',
    '#7C1713',
    '#B76B12',
    '#8D7A13',
    '#479C12',
    '#165579',
    '#51007E'
];

type ContextSubMenuSettings = { [key: string]: { title: string; values: any[]; asEnum?: boolean } };

export const contextSubMenuSettings: ContextSubMenuSettings = {
    lineColor: {
        title: 'Line Color',
        values: colorValues
    },
    textColor: {
        title: 'Text Color',
        values: colorValues
    },
    fillColor: {
        title: 'Fill Color',
        values: colorValues
    },

    width: {
        title: 'Line Width',
        values: [1, 3, 5, 7, 9]
    },
    fontFamily: {
        title: 'Font Family',
        values: ['Helvetica', 'Trebuchet MS', 'Georgia', 'Courier New']
    },
    fontSize: {
        title: 'Font Size',
        values: [24, 30, 36, 48, 60]
    },
    lineStyle: {
        title: 'Line Style',
        values: ['Solid', 'Dotted', 'Dashed', 'LargeDashed', 'SparseDotted'],
        asEnum: true
    }
};
