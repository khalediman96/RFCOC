import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { startOpenCocWatcher } from "./services/openCocWatcher.service.js";
import { syncRcocCounterForToday } from "./services/sequence.service.js";

async function main() {
  await connectDatabase();
  await syncRcocCounterForToday();
  const app = createApp();
  startOpenCocWatcher();
  app.listen(env.PORT, () => {
    logger.info(`RCOC API listening on http://localhost:${env.PORT}`);
  });
}

main().catch((err) => {
  logger.error(err);
  process.exit(1);
});