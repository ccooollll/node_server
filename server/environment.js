const logger = require("#logger")("server/environment");
const Models = require('#models');
const setupEnvironment = async () => {
    // await Models.setup();
    // await Models.waitAll();
    logger.info("Environment setup.");
};

module.exports = {
    setupEnvironment,
};
