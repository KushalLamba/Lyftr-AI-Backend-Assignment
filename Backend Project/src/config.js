module.exports = {
  PORT: process.env.PORT || 8000,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/lyftr',
  WEBHOOK_SECRET: process.env.WEBHOOK_SECRET
};
