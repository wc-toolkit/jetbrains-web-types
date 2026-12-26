import { type Component, EXCLUDED_TYPES } from "./tools/cem-utils";
import type {
  WebTypeAttribute,
  WebTypeCssProperty,
  WebTypeCssPart,
} from "./types";

/**
 * Returns the literal values of a type (ex: `'primary' | 'secondary'` or `--a|4px`).
 * Returns an empty array for types that are not a list of literals, such as `string` or `Size`.
 * @param typeText the type text from the Custom Elements Manifest
 */
export function getLiteralValues(typeText?: string): string[] {
  if (!typeText) {
    return [];
  }

  const separator = typeText.includes("|") ? "|" : ",";
  const members = typeText.split(separator).map((x) => x.trim());
  const values: string[] = [];

  for (const member of members) {
    const quoted = member.match(/^(['"])(.*)\1$/);
    if (quoted) {
      values.push(quoted[2]);
    } else if (
      members.length === 1 ||
      EXCLUDED_TYPES.includes(member) ||
      !/^[^\s<>()[\]{}:;,'"]+$/.test(member)
    ) {
      return [];
    } else {
      values.push(member);
    }
  }

  return values;
}

function uniqueByName<T extends { name: string }>(items: T[]): T[] {
  return items.filter(
    (item, index) => items.findIndex((x) => x.name === item.name) === index,
  );
}

export function getCssPropertyList(
  components: Component[],
): WebTypeCssProperty[] {
  return uniqueByName(
    components.flatMap(
      (component) =>
        component.cssProperties?.map((prop) => {
          const values = getLiteralValues(prop.type?.text);
          return {
            name: prop.name,
            description: prop.description || undefined,
            values: values.length ? values : undefined,
          };
        }) || [],
    ),
  );
}

export function getCssPartList(components: Component[]): WebTypeCssPart[] {
  return uniqueByName(
    components.flatMap(
      (component) =>
        component.cssParts?.map((part) => {
          return {
            name: part.name,
            description: part.description || undefined,
          };
        }) || [],
    ),
  );
}

export function getComponentAttributes(component: Component, typeSrc = "type") {
  const attributes: WebTypeAttribute[] = [];
  component?.attributes?.forEach((attr) => {
    const name = attr.name || attr.fieldName;
    if (attributes.some((x) => x.name === name)) {
      return;
    }

    const typeText = (attr as any)[`${typeSrc}`]?.text || attr.type?.text;
    const values = getLiteralValues(typeText);

    attributes.push({
      name,
      description: attr.description || undefined,
      deprecated: attr.deprecated || undefined,
      value: {
        type: values.length ? values : typeText || "string",
        default: attr.default,
      },
    } as WebTypeAttribute);
  });

  return attributes;
}
