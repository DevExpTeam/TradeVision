import { DrawingType } from '@optionswatch/common';

export const ICONS_MAP = {
    [DrawingType.Trendline]: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5.28223 10.7197L10.7207 5.28125" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="4.46519" cy="11.5345" r="1.44077" stroke="currentColor" strokeWidth="1.25" />
            <circle cx="11.5355" cy="4.46519" r="1.44077" stroke="currentColor" strokeWidth="1.25" />
        </svg>
    ),
    [DrawingType.HorizontalLine]: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M1.0194 7.99979L5.71738 7.99979M14.9806 7.99979H10.1372"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
            <circle cx="7.97656" cy="7.95996" r="1.625" stroke="currentColor" strokeWidth="1.25" />
        </svg>
    ),
    [DrawingType.Box]: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M6.04004 4.07812H8.00195H9.96387M4.07812 6.04004V8.00195V9.96387M6.04004 11.9258H8.00195H9.96387M11.9258 6.04004V8.00195V9.96387"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
            <path
                d="M4.07563 5.511C4.869 5.511 5.51062 4.86716 5.51062 4.07483C5.51062 3.28251 4.869 2.63867 4.07563 2.63867C3.28225 2.63867 2.64062 3.28251 2.64062 4.07483C2.64062 4.86716 3.28225 5.511 4.07563 5.511Z"
                stroke="currentColor"
                strokeWidth="1.25"
            />
            <path
                d="M4.07563 13.3626C4.869 13.3626 5.51062 12.7187 5.51062 11.9264C5.51062 11.1341 4.869 10.4902 4.07563 10.4902C3.28225 10.4902 2.64062 11.1341 2.64062 11.9264C2.64062 12.7187 3.28225 13.3626 4.07563 13.3626Z"
                stroke="currentColor"
                strokeWidth="1.25"
            />
            <path
                d="M11.9233 5.511C12.7167 5.511 13.3583 4.86716 13.3583 4.07483C13.3583 3.28251 12.7167 2.63867 11.9233 2.63867C11.1299 2.63867 10.4883 3.28251 10.4883 4.07483C10.4883 4.86716 11.1299 5.511 11.9233 5.511Z"
                stroke="currentColor"
                strokeWidth="1.25"
            />
            <path
                d="M11.9233 13.3626C12.7167 13.3626 13.3583 12.7187 13.3583 11.9264C13.3583 11.1341 12.7167 10.4902 11.9233 10.4902C11.1299 10.4902 10.4883 11.1341 10.4883 11.9264C10.4883 12.7187 11.1299 13.3626 11.9233 13.3626Z"
                stroke="currentColor"
                strokeWidth="1.25"
            />
        </svg>
    ),
    [DrawingType.VerticalLine]: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M8.00044 13.9806L8.00044 10.2826M8.00044 2.0194L8.00044 5.86285"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
            <circle
                cx="7.95996"
                cy="8.02344"
                r="1.625"
                transform="rotate(-90 7.95996 8.02344)"
                stroke="currentColor"
                strokeWidth="1.25"
            />
        </svg>
    ),
    [DrawingType.TextBox]: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M8.00027 11.6236V3.99945" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M3.61719 3.68945L12.3812 3.68945" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M12.3828 3.68945V5.70928" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M3.61719 3.68945L3.61719 5.70928" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M6.65234 12.3105L9.34896 12.3105" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
    ),
    delete: (
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M2.2002 3.7998H13.8002" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path
                d="M3.2002 4L3.89585 11.0957C4.00335 12.1922 4.0571 12.7404 4.30526 13.1548C4.52382 13.5197 4.84572 13.8115 5.23021 13.9935C5.66677 14.2 6.21766 14.2 7.31943 14.2H8.68096C9.78273 14.2 10.3336 14.2 10.7702 13.9935C11.1547 13.8115 11.4766 13.5197 11.6951 13.1548C11.9433 12.7404 11.997 12.1922 12.1045 11.0957L12.8002 4"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
            <path d="M9.40039 11.4019L9.80039 6.59961" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path d="M6.60059 11.4019L6.20059 6.59961" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <path
                d="M6.00977 3.5998C6.11011 2.58914 6.96282 1.7998 7.99989 1.7998C9.03696 1.7998 9.88967 2.58914 9.99002 3.5998"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
            />
        </svg>
    ),
    [DrawingType.Measure]: (
        <svg
            version="1.1"
            id="Uploaded to svgrepo.com"
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="1 0 32 32"
            fill="currentColor"
        >
            <path
                d="M21,1.586L2.586,20L12,29.414L30.414,11L21,1.586z M5.414,20L21,4.414L27.586,11L26.5,12.086
	l-1.793-1.793l-1.414,1.414l1.793,1.793L23.5,15.086l-3.793-3.793l-1.414,1.414l3.793,3.793L20.5,18.086l-1.793-1.793l-1.414,1.414
	l1.793,1.793L17.5,21.086l-1.793-1.793l-1.414,1.414l1.793,1.793L14.5,24.086l-3.793-3.793l-1.414,1.414l3.793,3.793L12,26.586
	L5.414,20z"
            />
        </svg>
    )
};

export const DRAWING_BUTTONS_MAP = [
    DrawingType.Trendline,
    DrawingType.HorizontalLine,
    DrawingType.Box,
    DrawingType.VerticalLine,
    DrawingType.TextBox,
    DrawingType.Measure
];

export const TOOLTIPS_MAP = {
    [DrawingType.Trendline]: 'Trend line',
    [DrawingType.HorizontalLine]: 'Horizontal line',
    [DrawingType.Box]: 'Rectangle',
    [DrawingType.VerticalLine]: 'Vertical line',
    [DrawingType.TextBox]: 'Text',
    [DrawingType.Measure]: 'Measure',
    delete: 'Delete all'
};
