const appConfig = {
  port: process.env.PORT || 3000,
  dataPath: process.env.DATA_PATH || '../data/data.json',
  appName: 'Personal Book Recommendation Engine'
};

module.exports = appConfig;