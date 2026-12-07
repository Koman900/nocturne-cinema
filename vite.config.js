import { defineConfig } from "vite";
import { resolve } from "node:path";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, "index.html"),
        search: resolve(import.meta.dirname, "search.html"),
        movie: resolve(import.meta.dirname, "movie.html")
      }
    }
  }
});
