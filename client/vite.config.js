import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // While developing, any "/api" call goes to our Express server.
    // This also avoids browser (CORS) problems on your computer.
    proxy: { "/api": "http://localhost:5000" },
  },
});
