/// <reference types="vitest/config" />
/// <reference types="vite/client" />
import { defineConfig } from "vite";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import path from "node:path";
import react from "@vitejs/plugin-react";
import { libInjectCss } from "vite-plugin-lib-inject-css";
import dts from "vite-plugin-dts";
import { globSync } from "glob";

// Build a map of all component and hook entry points for tree-shakable output.
// Each file becomes its own entry so consumers can import only what they need.
const entries = Object.fromEntries(
  globSync(
    [
      "src/components/**/*.{ts,tsx}",
      "src/hooks/*.ts",
      "src/index.ts",
    ],
    {
      ignore: ["**/*.stories.*", "**/*.test.*", "**/*.spec.*"],
    }
  ).map((file) => {
    const withoutExt = file.slice(0, file.length - path.extname(file).length);
    const entryName = path.relative("src", withoutExt);
    return [entryName, fileURLToPath(new URL(file, import.meta.url))];
  })
);

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [
    react(),
    // Injects component CSS directly into each JS module so consumers don't
    // need to import any CSS file in their application.
    libInjectCss(),
    dts({
      insertTypesEntry: true,
      rollupTypes: true,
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
      fileName: (format, entryName) =>
        `${entryName}.${format === "es" ? "js" : "cjs"}`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          "react/jsx-runtime": "react/jsx-runtime",
        },
        // Suppress Rollup's named+default mixed-export warning for CSS modules.
        exports: "named",
        // Preserve the source module structure so each component is its own
        // file — this is required for per-component tree-shaking.
        preserveModules: true,
        // Strip the "src/" prefix from output paths so dist layout mirrors
        // the public package surface (dist/components/... not dist/src/...).
        preserveModulesRoot: "src",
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
