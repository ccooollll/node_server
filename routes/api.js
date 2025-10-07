const express = require('express');
const router = express.Router();
const logger = require("#logger")("routes/api");

// router.use("/ping", require("#routes/api/ping"));

router.use(function(req, res, next) {
    logger.debug('Entering /api ...');
    logger.debug(req.body);
    next();
});

module.exports = router;