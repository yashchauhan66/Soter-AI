#!/usr/bin/env node
import { startStdioServer } from "./server.js";

const config = {
  apiKey: process.env.SOTERAI_API_KEY || undefined,
  baseUrl: process.env.SOTERAI_BASE_URL || "https://api.soterai.in",
  timeoutMs: Number(process.env.SOTERAI_TIMEOUT_MS || 15000),
};

startStdioServer(config);
