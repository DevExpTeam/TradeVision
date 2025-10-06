import * as React from 'react';
const SunIcon = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} fill="none" {...props}>
        <path fill="currentColor" d="M13.2 10a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z" />
        <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M10 2v1.6m0 12.8V18M4.344 4.344l1.128 1.128m9.056 9.056 1.128 1.128M2 10h1.6m12.8 0H18M5.472 14.528l-1.128 1.128M15.656 4.344l-1.128 1.128M13.2 10a3.2 3.2 0 1 1-6.4 0 3.2 3.2 0 0 1 6.4 0Z"
        />
    </svg>
);
export default SunIcon;
