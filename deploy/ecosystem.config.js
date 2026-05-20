module.exports = {
  apps: [
    {
      name: 'exam-reader',
      script: 'npm',
      args: 'run start',
      cwd: __dirname + '/..',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
}
