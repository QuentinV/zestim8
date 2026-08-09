import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GH Pages deploys to https://quentinv.github.io/zestim8/
// Use base '/zestim8/' only for production builds; keep dev at root.
export default defineConfig({
  base: process.env.NODE_ENV === "production" ? "/zestim8/" : "/",
  plugins: [react()],
  server: {
    port: 5173,
  },
});
