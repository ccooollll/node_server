const config = require("#config/server");
const locale = require('./locale_' + config.locale + '.json');

module.exports = {
    replace: (data, strings) => {
        let key,
            new_string = strings;
        for (let index in data) {
            key = '%' + index.toUpperCase() + '%';
            new_string = new_string.replace(new RegExp(key, 'g'), data[index]);
        }
        return new_string;
    },
    ...locale
}