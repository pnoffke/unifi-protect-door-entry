// Bundles the card and its dependencies (lit, pako) into the single file the integration serves.
// The output is committed, because HACS installs the integration folder as it is in the release.
import { readFileSync } from "node:fs";
import resolve from "@rollup/plugin-node-resolve";

const { version } = JSON.parse(
  readFileSync("custom_components/unifi_protect_door_entry/manifest.json", "utf8"),
);

export default {
  input: "src/unifi-protect-door-entry-card.js",
  output: {
    file: "custom_components/unifi_protect_door_entry/frontend/unifi-protect-door-entry-card.js",
    format: "es",
    banner: `/* UniFi Protect Door Entry card ${version}. Built from src/ by Rollup: don't edit this file. */`,
  },
  plugins: [resolve()],
};
