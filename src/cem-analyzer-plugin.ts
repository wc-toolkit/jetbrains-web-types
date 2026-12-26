import { generateJetBrainsWebTypes as generateCustomElementWebTypes } from "./web-types-generator.js";
import type { Options, Params } from "./types";

export function customElementJetBrainsPlugin(options: Options = {}) {
  return {
    name: "jetbrains-web-types",
    packageLinkPhase({ customElementsManifest }: Params) {
      generateCustomElementWebTypes(customElementsManifest, options);
    },
  };
}
