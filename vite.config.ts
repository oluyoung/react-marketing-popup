/// <reference types="vitest/config" />
/// <reference types="vite/client" />
import { defineConfig } from "vite";
import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import dts from "vite-plugin-dts";
import { globSync } from "glob";

const entries = Object.fromEntries(
  globSync(
    [
      "src/components/**/*.{ts,tsx}",
      "src/hooks/*.ts",
      "src/types.ts",
      "src/index.ts",
    ],
    {
      ignore: ["**/*.stories.*", "**/*.test.*", "**/*.spec.*"],
    }
  ).map(file => {
    const noExt = file.slice(0, file.length - path.extname(file).length);
    const entryName = path.relative('src', noExt);
    return [entryName, fileURLToPath(new URL(file, import.meta.url))];
  })
);

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [
    react(),
    libInjectCss(),
    dts({
      insertTypesEntry: true,
      include: [
        "src/components/**/*.{ts,tsx}",
        "src/hooks/*.ts",
        "src/types.ts",
        "src/index.ts",
      ],
      tsconfigPath: "tsconfig.app.json",
    }),
  ],
  build: {
    sourcemap: true,
    lib: {
      entry: entries,
      formats: ["es", "cjs"],
      fileName: (format, entryName) => {
        return `${entryName}.${format === 'es' ? 'js' : 'cjs'}`;
      },
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          "react/jsx-runtime": "react/jsx-runtime",
        },
        preserveModules: true,
        preserveModulesRoot: 'src',
        exports: 'named',
      },
    },
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "src/test/setup.ts",
    // you might want to disable it, if you don't have tests that rely on CSS
    // since parsing CSS is slow
    css: false,
    coverage: {
      include: ["src/components", "src/hooks"],
    },
  },
});
