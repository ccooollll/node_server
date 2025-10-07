const configs = require("#config/server");
const logger = require("#logger")("models/models");
const Sequelize = require('sequelize');

const setup = async() => {
    let db = await setupDatabase();
    let models = await setupModels(db);
}

const setupDatabase = async() => {
    let db_config = configs.database;
    const db = new Sequelize(db_config.database, db_config.username, db_config.password, db_config);
    await db.authenticate();
    logger.debug('Connection has been established successfully. ' + db_config.database);
    return db;
}

const setupModels = async(db) => {
    if (db) {
        //setup models here
        logger.debug('Models has been established successfully.');
    }
}


module.exports = {
    setup
};