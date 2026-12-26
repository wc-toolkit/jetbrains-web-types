import { BaseOptions } from "./tools/configurations";
import type { CEM } from "./tools/cem-utils";

/**
 * WEB-TYPE
 */

export interface Options extends BaseOptions {
  /** Name of the file for your custom data */
  webTypesFileName?: string | null;
  /** Excludes any custom element documentation */
  excludeHtml?: boolean;
  /** Excludes any custom CSS documentation */
  excludeCss?: boolean;
  /** Adds a prefix to tag references */
  prefix?: string;
  /** Adds a suffix to tag references */
  suffix?: string;
  /** Automatically adds reference to yor package.json */
  packageJson?: boolean;
  /** Used to create a link within the component info bubble */
  /** @deprecated use referencesTemplate */
  referenceTemplate?: (name: string, tag?: string) => Reference;
  /** Used to create a link within the component info bubble. The first reference with a url is used. */
  referencesTemplate?: (name: string, tag?: string) => Reference | Reference[];
  /** Adds an icon link to the webtypes.json  **/
  defaultIcon?: string;
  /** Used to amend the modules paths to actual source (when outdir is a subdirectory for instance) */
  modulePathTemplate?: (name: string, modulePath: string) => string;
}

export interface Params {
  customElementsManifest: CEM;
}

export interface WebTypeElement {
  name: string;
  description: string;
  source?: WebTypeSourceSymbol;
  ["doc-url"]?: string;
  attributes: WebTypeAttribute[];
  slots?: WebTypeSlot[];
  js?: JsProperties;
  deprecated?: boolean | string;
}

export interface WebTypeSlot {
  name: string;
  description?: string;
}

export interface WebTypeAttribute {
  name: string;
  description?: string;
  default?: string;
  value: WebTypeValue;
  deprecated?: boolean | string;
}

export interface WebTypeJsProperty {
  name: string;
  description?: string;
  type?: string;
  default?: string;
  deprecated?: boolean | string;
}

export interface WebTypeValue {
  type?: string | string[];
}

export interface JsProperties {
  properties: WebTypeJsProperty[];
  events: WebTypeEvent[];
}

export interface WebTypeEvent {
  name: string;
  type?: string;
  description?: string;
}

export interface WebTypeCssPart {
  name: string;
  description?: string;
}

export interface WebTypeCssProperty {
  name: string;
  description?: string;
  values?: string[];
}

export interface Reference {
  name: string;
  url: string;
}

export interface WebTypeSourceSymbol {
  module?: string;
  symbol: string;
}
