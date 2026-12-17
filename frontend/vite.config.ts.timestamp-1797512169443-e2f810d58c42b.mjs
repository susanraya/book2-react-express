// vite.config.ts
import { fileURLToPath, URL } from "node:url";
import tailwindcss from "file:///work/frontend/node_modules/@tailwindcss/vite/dist/index.mjs";
import react from "file:///work/frontend/node_modules/@vitejs/plugin-react/dist/index.js";
import { defineConfig } from "file:///work/frontend/node_modules/vite/dist/node/index.js";
import { coverageConfigDefaults } from "file:///work/frontend/node_modules/vitest/dist/config.js";
var __vite_injected_original_import_meta_url = "file:///work/frontend/vite.config.ts";
var vite_config_default = defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", __vite_injected_original_import_meta_url)) },
  },
  // Component tests live beside the components they cover. jsdom because Testing
  // Library needs a DOM; globals so a test file reads the way every Vitest
  // example does.
  test: {
    // Component tests only. Scoped to `src/` so the Playwright specs in `e2e/`
    // -- which match the default `*.spec.ts` pattern -- are left to Playwright;
    // collected here they fail on Playwright's own fixtures.
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test-setup.ts"],
    css: false,
    // A JUnit XML report on every run, in the fixed folder the platform reads to fill the
    // test case sheet (see TESTING.md). A command-line --reporter replaces these.
    reporters: ["default", "junit"],
    outputFile: { junit: "reports/junit/vitest.xml" },
    // Coverage is measured by the sprint's test check and reported as a
    // json-summary the platform reads back for the development dashboard.
    coverage: {
      provider: "v8",
      reporter: ["text", "json-summary"],
      reportsDirectory: "./coverage",
      // Only the app's own code counts. Left out: the API client code generates, the
      // entry point that only mounts the app and the test setup -- no test is written
      // for them, so they would only pull the figure down.
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        ...coverageConfigDefaults.exclude,
        "src/api/schema.ts",
        "src/api/client.ts",
        "src/main.tsx",
        "src/test-setup.ts",
      ],
    },
  },
});
export { vite_config_default as default };
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvd29yay9mcm9udGVuZFwiO2NvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9maWxlbmFtZSA9IFwiL3dvcmsvZnJvbnRlbmQvdml0ZS5jb25maWcudHNcIjtjb25zdCBfX3ZpdGVfaW5qZWN0ZWRfb3JpZ2luYWxfaW1wb3J0X21ldGFfdXJsID0gXCJmaWxlOi8vL3dvcmsvZnJvbnRlbmQvdml0ZS5jb25maWcudHNcIjsvLy8gPHJlZmVyZW5jZSB0eXBlcz1cInZpdGVzdFwiIC8+XG5pbXBvcnQgeyBmaWxlVVJMVG9QYXRoLCBVUkwgfSBmcm9tIFwibm9kZTp1cmxcIjtcblxuaW1wb3J0IHRhaWx3aW5kY3NzIGZyb20gXCJAdGFpbHdpbmRjc3Mvdml0ZVwiO1xuaW1wb3J0IHJlYWN0IGZyb20gXCJAdml0ZWpzL3BsdWdpbi1yZWFjdFwiO1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCB7IGNvdmVyYWdlQ29uZmlnRGVmYXVsdHMgfSBmcm9tIFwidml0ZXN0L2NvbmZpZ1wiO1xuXG5leHBvcnQgZGVmYXVsdCBkZWZpbmVDb25maWcoe1xuICBwbHVnaW5zOiBbcmVhY3QoKSwgdGFpbHdpbmRjc3MoKV0sXG4gIHJlc29sdmU6IHtcbiAgICBhbGlhczogeyBcIkBcIjogZmlsZVVSTFRvUGF0aChuZXcgVVJMKFwiLi9zcmNcIiwgaW1wb3J0Lm1ldGEudXJsKSkgfSxcbiAgfSxcbiAgLy8gQ29tcG9uZW50IHRlc3RzIGxpdmUgYmVzaWRlIHRoZSBjb21wb25lbnRzIHRoZXkgY292ZXIuIGpzZG9tIGJlY2F1c2UgVGVzdGluZ1xuICAvLyBMaWJyYXJ5IG5lZWRzIGEgRE9NOyBnbG9iYWxzIHNvIGEgdGVzdCBmaWxlIHJlYWRzIHRoZSB3YXkgZXZlcnkgVml0ZXN0XG4gIC8vIGV4YW1wbGUgZG9lcy5cbiAgdGVzdDoge1xuICAgIC8vIENvbXBvbmVudCB0ZXN0cyBvbmx5LiBTY29wZWQgdG8gYHNyYy9gIHNvIHRoZSBQbGF5d3JpZ2h0IHNwZWNzIGluIGBlMmUvYFxuICAgIC8vIC0tIHdoaWNoIG1hdGNoIHRoZSBkZWZhdWx0IGAqLnNwZWMudHNgIHBhdHRlcm4gLS0gYXJlIGxlZnQgdG8gUGxheXdyaWdodDtcbiAgICAvLyBjb2xsZWN0ZWQgaGVyZSB0aGV5IGZhaWwgb24gUGxheXdyaWdodCdzIG93biBmaXh0dXJlcy5cbiAgICBpbmNsdWRlOiBbXCJzcmMvKiovKi57dGVzdCxzcGVjfS57dHMsdHN4fVwiXSxcbiAgICBlbnZpcm9ubWVudDogXCJqc2RvbVwiLFxuICAgIGdsb2JhbHM6IHRydWUsXG4gICAgc2V0dXBGaWxlczogW1wiLi9zcmMvdGVzdC1zZXR1cC50c1wiXSxcbiAgICBjc3M6IGZhbHNlLFxuICAgIC8vIEEgSlVuaXQgWE1MIHJlcG9ydCBvbiBldmVyeSBydW4sIGluIHRoZSBmaXhlZCBmb2xkZXIgdGhlIHBsYXRmb3JtIHJlYWRzIHRvIGZpbGwgdGhlXG4gICAgLy8gdGVzdCBjYXNlIHNoZWV0IChzZWUgVEVTVElORy5tZCkuIEEgY29tbWFuZC1saW5lIC0tcmVwb3J0ZXIgcmVwbGFjZXMgdGhlc2UuXG4gICAgcmVwb3J0ZXJzOiBbXCJkZWZhdWx0XCIsIFwianVuaXRcIl0sXG4gICAgb3V0cHV0RmlsZTogeyBqdW5pdDogXCJyZXBvcnRzL2p1bml0L3ZpdGVzdC54bWxcIiB9LFxuICAgIC8vIENvdmVyYWdlIGlzIG1lYXN1cmVkIGJ5IHRoZSBzcHJpbnQncyB0ZXN0IGNoZWNrIGFuZCByZXBvcnRlZCBhcyBhXG4gICAgLy8ganNvbi1zdW1tYXJ5IHRoZSBwbGF0Zm9ybSByZWFkcyBiYWNrIGZvciB0aGUgZGV2ZWxvcG1lbnQgZGFzaGJvYXJkLlxuICAgIGNvdmVyYWdlOiB7XG4gICAgICBwcm92aWRlcjogXCJ2OFwiLFxuICAgICAgcmVwb3J0ZXI6IFtcInRleHRcIiwgXCJqc29uLXN1bW1hcnlcIl0sXG4gICAgICByZXBvcnRzRGlyZWN0b3J5OiBcIi4vY292ZXJhZ2VcIixcbiAgICAgIC8vIE9ubHkgdGhlIGFwcCdzIG93biBjb2RlIGNvdW50cy4gTGVmdCBvdXQ6IHRoZSBBUEkgY2xpZW50IGNvZGUgZ2VuZXJhdGVzLCB0aGVcbiAgICAgIC8vIGVudHJ5IHBvaW50IHRoYXQgb25seSBtb3VudHMgdGhlIGFwcCBhbmQgdGhlIHRlc3Qgc2V0dXAgLS0gbm8gdGVzdCBpcyB3cml0dGVuXG4gICAgICAvLyBmb3IgdGhlbSwgc28gdGhleSB3b3VsZCBvbmx5IHB1bGwgdGhlIGZpZ3VyZSBkb3duLlxuICAgICAgaW5jbHVkZTogW1wic3JjLyoqLyoue3RzLHRzeH1cIl0sXG4gICAgICBleGNsdWRlOiBbXG4gICAgICAgIC4uLmNvdmVyYWdlQ29uZmlnRGVmYXVsdHMuZXhjbHVkZSxcbiAgICAgICAgXCJzcmMvYXBpL3NjaGVtYS50c1wiLFxuICAgICAgICBcInNyYy9hcGkvY2xpZW50LnRzXCIsXG4gICAgICAgIFwic3JjL21haW4udHN4XCIsXG4gICAgICAgIFwic3JjL3Rlc3Qtc2V0dXAudHNcIixcbiAgICAgIF0sXG4gICAgfSxcbiAgfSxcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjtBQUNBLFNBQVMsZUFBZSxXQUFXO0FBRW5DLE9BQU8saUJBQWlCO0FBQ3hCLE9BQU8sV0FBVztBQUNsQixTQUFTLG9CQUFvQjtBQUM3QixTQUFTLDhCQUE4QjtBQU42RixJQUFNLDJDQUEyQztBQVFyTCxJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTLENBQUMsTUFBTSxHQUFHLFlBQVksQ0FBQztBQUFBLEVBQ2hDLFNBQVM7QUFBQSxJQUNQLE9BQU8sRUFBRSxLQUFLLGNBQWMsSUFBSSxJQUFJLFNBQVMsd0NBQWUsQ0FBQyxFQUFFO0FBQUEsRUFDakU7QUFBQTtBQUFBO0FBQUE7QUFBQSxFQUlBLE1BQU07QUFBQTtBQUFBO0FBQUE7QUFBQSxJQUlKLFNBQVMsQ0FBQywrQkFBK0I7QUFBQSxJQUN6QyxhQUFhO0FBQUEsSUFDYixTQUFTO0FBQUEsSUFDVCxZQUFZLENBQUMscUJBQXFCO0FBQUEsSUFDbEMsS0FBSztBQUFBO0FBQUE7QUFBQSxJQUdMLFdBQVcsQ0FBQyxXQUFXLE9BQU87QUFBQSxJQUM5QixZQUFZLEVBQUUsT0FBTywyQkFBMkI7QUFBQTtBQUFBO0FBQUEsSUFHaEQsVUFBVTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsVUFBVSxDQUFDLFFBQVEsY0FBYztBQUFBLE1BQ2pDLGtCQUFrQjtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BSWxCLFNBQVMsQ0FBQyxtQkFBbUI7QUFBQSxNQUM3QixTQUFTO0FBQUEsUUFDUCxHQUFHLHVCQUF1QjtBQUFBLFFBQzFCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFtdCn0K
