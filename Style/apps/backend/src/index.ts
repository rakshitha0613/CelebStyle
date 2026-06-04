import { config as loadEnv } from "dotenv";
loadEnv();

import { createApp } from "./app.js";

const port = Number(process.env.PORT ?? 4000);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "celebstyle-dev-secret") {
  if (process.env.NODE_ENV === "production") {
    console.error("ERROR: JWT_SECRET must be set in production");
    process.exit(1);
  } else {
    console.warn("Warning: using default JWT_SECRET — set JWT_SECRET in env for production");
  }
}

const app = createApp();

app.listen(port, () => {
  console.log(`CelebStyle backend listening on port ${port}`);
});