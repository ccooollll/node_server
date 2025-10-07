const logger = require("#logger")("server");
const { setupEnvironment } = require("#server/environment");
const { startServer } = require("#server/server");
const main = async()=> {
    await setupEnvironment();
    startServer();
};

main().catch(e => {
    logger.error(e);
    logger.error(e.message);
});