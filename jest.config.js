module.exports = {
    testEnvironment: 'jsdom',
    testMatch: ['**/tests/**/*.test.js'],
    collectCoverageFrom: [
        'Site/*.js',
        'Site/uv/uv.config.js'
    ]
};
