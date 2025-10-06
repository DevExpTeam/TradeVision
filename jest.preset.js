const nxPreset = require('@nx/jest/preset').default;
process.env.NODE_ENV = 'test';

module.exports = { ...nxPreset };
