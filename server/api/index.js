const connectDB = require('../src/config/db');
const app = require('../src/app');

let connected = false;

module.exports = async (req, res) => {
  if (!connected) {
    await connectDB(process.env.MONGO_URI);
    connected = true;
  }
  return app(req, res);
};
