// cypress.config.js
const { defineConfig } = require("cypress");

module.exports = defineConfig({
  projectId: "portfolio-qa",
  e2e: {
    baseUrl: "http://localhost:3000",  // Local test server
    viewportWidth: 1280,
    viewportHeight: 720,
    screenshotOnFailure: true,
    video: true,
    reporter: "cypress-mochawesome-reporter",
    setupNodeEvents(on, config) {
      require("cypress-mochawesome-reporter/plugin")(on);
    },
  },
});
