import { app } from './app.js';
import { config } from './config.js';

app.listen(config.port, () => {
  console.log(`PiuKartka API działa na http://localhost:${config.port}`);
});
