// utils/logger.ts
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file";
import path from "path";
import fs from "fs";

const logsDirectory = path.join(process.cwd(), "logs");
if (!fs.existsSync(logsDirectory)) {
  fs.mkdirSync(logsDirectory);
}
const transportOptions = {
  datePattern: "YYYY-MM-DD",
  zippedArchive: true,
  maxFiles: "28d",
};

export const successLogger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(
      ({ timestamp, level, message, ...meta }) =>
        `<span class="math-inline">\{timestamp\} \[</span>{level}]: ${message} ${
          Object.keys(meta).length ? JSON.stringify(meta) : ""
        }`
    )
  ),
  transports: [
    new DailyRotateFile({
      ...transportOptions,
      filename: path.join(logsDirectory, "payment-success-%DATE%.log"),
    }),
  ],
});

export const errorLogger = winston.createLogger({
  level: "error",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(
      ({ timestamp, level, message, ...meta }) =>
        `<span class="math-inline">\{timestamp\} \[</span>{level}]: ${message} ${
          Object.keys(meta).length ? JSON.stringify(meta) : ""
        }`
    )
  ),
  transports: [
    new DailyRotateFile({
      ...transportOptions,
      filename: path.join(logsDirectory, "payment-error-%DATE%.log"),
    }),
  ],
});
