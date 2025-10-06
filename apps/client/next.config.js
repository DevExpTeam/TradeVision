// @ts-check

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { withNx } = require('@nx/next');
const { withSentryConfig } = require('@sentry/nextjs');

/**
 * @type {import('@nx/next/plugins/with-nx').WithNxOptions}
 **/
const nextConfig = {
    nx: {
        // Set this to true if you would like to to use SVGR
        // See: https://github.com/gregberge/svgr
        svgr: true
    },
    transpilePackages: ['jotai-devtools'],
    trailingSlash: true,
    reactStrictMode: true,
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'storage.googleapis.com'
            }
        ]
    },
    webpack: (config, { isServer }) => {
        if (!isServer) {
            // fixed intrio-sdk error "Module not found"
            config.module.rules.push({
                test: /intrinio-sdk/,
                parser: {
                    amd: false
                }
            });
            config.resolve = {
                ...config.resolve,
                fallback: {
                    // fixes proxy-agent dependencies
                    net: false,
                    dns: false,
                    tls: false,
                    assert: false,
                    // fixes next-i18next dependencies
                    path: false,
                    fs: false,
                    // fixes mapbox dependencies
                    events: false,
                    // fixes sentry dependencies
                    process: false
                }
            };
        }

        return config;
    },
    sentry: {
        hideSourceMaps: true,
        silent: true
    },
    rewrites: async () => {
        return [
            {
                source: '/blog/',
                destination: 'https://blog.tradevision.io/',
            },
            {
                source: '/blog/:slug*/',
                destination: 'https://blog.tradevision.io/:slug*/',
            },
        ];
    },
};

const sentryWebpackPluginOptions = {
    silent: true
};

const sentryEnhancedConfig = (passedConfig) => withSentryConfig(passedConfig, { silent: true });

// @ts-ignore
module.exports = withSentryConfig(withNx(nextConfig), sentryWebpackPluginOptions);
