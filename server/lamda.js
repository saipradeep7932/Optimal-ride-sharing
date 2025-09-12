const serverlessExpress = require('@vendia/serverless-express');
const app = require('./index');  // Import the app where middleware is applied

exports.handler = serverlessExpress({ app });
