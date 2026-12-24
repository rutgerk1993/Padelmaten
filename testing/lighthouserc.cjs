module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node server.mjs',
      startServerReadyPattern: 'PadelMaten testserver',
      startServerReadyTimeout: 15000,
      url: ['http://127.0.0.1:4173/'],
      numberOfRuns: 2,
      settings: {
        onlyCategories: ['performance', 'accessibility', 'best-practices'],
        chromeFlags: '--headless --no-sandbox',
      },
    },
    assert: {
      assertions: {
        'categories:performance': ['warn', { minScore: 0.8 }],
        'categories:accessibility': ['warn', { minScore: 0.9 }],
        'categories:best-practices': ['warn', { minScore: 0.85 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './reports/lighthouse' },
  },
};
