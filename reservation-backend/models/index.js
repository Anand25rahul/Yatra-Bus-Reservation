// Central model exports — no associations needed in Mongoose (refs are in schemas)
const Admin  = require('./Admin');
const User   = require('./User');
const Bus    = require('./Bus');
const Ticket = require('./Ticket');

module.exports = { Admin, User, Bus, Ticket };
