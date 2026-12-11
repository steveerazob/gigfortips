import { createApp } from "./app";
import { config } from "./config";
import "./db";

createApp().listen(config.port, () => {
  console.log(`Server listening on http://localhost:${config.port}`);
});
