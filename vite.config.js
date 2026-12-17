import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import process from "node:process";
// https://vite.dev/config/

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const repo = process.env.GITHUB_REPOSITORY?.split("/")[1] || "";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
  },
  base: isGitHubPages && repo ? `/${repo}/` : "/",
});
