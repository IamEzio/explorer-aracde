import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: "es2020",
    rollupOptions: {
      input: {
        main: "index.html",
        resume: "resume.html",
        contactSecret: "contact-secret.html",
      },
    },
  },
});
