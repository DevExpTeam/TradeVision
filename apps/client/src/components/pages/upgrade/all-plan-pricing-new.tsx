import Link from 'next/link';

import { ClientRoutes } from '@optionswatch/common';
import { ReactComponent as LogoNew } from '../../../../public/logo-new.svg';

import LoggedInAs from '@optionswatch/client/components/common/logged-in-as';
import { FeaturesBlock } from './FeaturesBlock';
import { PlansBlock } from './PlansBlock';
import { SubscribeButton } from './SubscribeButton';

import { countriesTaxed } from '@optionswatch/client/components/pages/upgrade/PlansBlock/constants';
import { useCallback, useMemo, useState } from 'react';

export type TaxStatus = 'loading' | 'success' | 'notValid' | 'initial';

export type ErrorProps = {
    country: string;
    zipCode: string;
    unsupportedCountry: string;
};

function AllPlanPricingNew() {
    const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
    const [taxStatus, setTaxStatus] = useState<TaxStatus>('initial');
    const [zipCode, setZipCode] = useState<string>('');
    const [isLocationInfoLoading, setIsLocationInfoLoading] = useState<boolean>(true);
    const [error, setError] = useState<ErrorProps>({
        country: '',
        unsupportedCountry: '',
        zipCode: ''
    });

    const isTaxedCountry = useMemo(() => {
        if (!selectedCountry) {
            return false;
        }
        return Object.keys(countriesTaxed).some((countryCode) => countryCode === selectedCountry);
    }, [selectedCountry]);

    const isValidFields = useCallback(() => {
        if (!selectedCountry) {
            setError((errors) => ({ ...errors, country: 'Tax Residency is a required field' }));
            return false;
        }

        if (isTaxedCountry && !zipCode && !isLocationInfoLoading && taxStatus !== 'loading') {
            setError((errors) => ({ ...errors, zipCode: 'Zip code is required' }));
            return false;
        }

        return !Object.values(error).some((err) => !!err);
    }, [zipCode, isTaxedCountry, selectedCountry, isLocationInfoLoading, taxStatus, error]);

    return (
        <div className="bg-palette-black fixed top-0 left-0 w-full h-full overflow-y-auto flex flex-col">
            <div className="flex w-full justify-between items-center p-4">
                <Link href="/">
                    <LogoNew />
                </Link>
                <LoggedInAs />
            </div>
            <div className="flex lg:flex-row justify-center gap-4 w-full m-auto flex-col px-4">
                <PlansBlock
                    selectedCountry={selectedCountry}
                    setSelectedCountry={setSelectedCountry}
                    setTaxStatus={setTaxStatus}
                    taxStatus={taxStatus}
                    setError={setError}
                    error={error}
                    isTaxedCountry={isTaxedCountry}
                    zipCode={zipCode}
                    setZipCode={setZipCode}
                    isLocationInfoLoading={isLocationInfoLoading}
                    setIsLocationInfoLoading={setIsLocationInfoLoading}
                    isValidFields={isValidFields}
                />
                <FeaturesBlock />
            </div>
            <div className="w-full sticky bottom-0 left-0 right-0 bg-palette-black p-4 z-10 lg:hidden border-t border-palette-gray-700">
                <SubscribeButton isValidFields={isValidFields} />
            </div>

            <div className="text-xs text-palette-gray-500 mt-auto mx-auto py-4">
                © 2025 AceTrader, Inc. •{' '}
                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                    Terms of Service
                </Link>{' '}
                and{' '}
                <Link target="_blank" href={ClientRoutes.TERMS_OF_SERVICE}>
                    Privacy Policy
                </Link>
            </div>
        </div>
    );
}

export default AllPlanPricingNew;
