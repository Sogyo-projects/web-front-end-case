const {Pool} = require('pg');

const pool = new Pool({
    user: 'basderonde',
    host: '127.0.0.1',
    database: 'sogyo_adventure',
    password: 'basderonde',
    port: '5432'
});

module.exports = pool;