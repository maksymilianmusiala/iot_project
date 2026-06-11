import log from "loglevel";

const logger = log.getLogger("iot-frontend");

const LOG_LEVEL = import.meta.env.VITE_LOG_LEVEL || "info";

logger.setLevel(LOG_LEVEL);

export default logger;