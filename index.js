(async() => {
    await import('./index.mjs');
  })().catch(error => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });
