import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  server: { allowedHosts: ["terminal.local"], proxy: {"/api/store": {target:"http://127.0.0.1:18797",rewrite:path=>"/store"+path}} },
});
