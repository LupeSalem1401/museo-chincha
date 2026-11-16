'use strict';

const app = require('./app');
const config = require('./config');

app.listen(config.puerto, () => {
  console.log('Museo Chincha Milenaria API escuchando en puerto ' + config.puerto);
});
