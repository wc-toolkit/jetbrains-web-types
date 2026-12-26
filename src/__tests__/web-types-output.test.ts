import { expect, describe, test } from "vitest";
import { getWebTypesData } from "../web-types-generator";
import { getLiteralValues } from "../cem-utilities";

const customElementsManifest = {
  schemaVersion: "1.0.0",
  modules: [
    {
      kind: "javascript-module",
      path: "src/my-button.ts",
      declarations: [
        {
          kind: "class",
          name: "MyButton",
          tagName: "my-button",
          customElement: true,
          deprecated: "use my-link",
          members: [
            {
              kind: "field",
              name: "variant",
              type: { text: "'primary' | 'secondary'" },
              default: "'primary'",
            },
          ],
          attributes: [
            {
              name: "variant",
              fieldName: "variant",
              type: { text: "'primary' | 'secondary'" },
            },
            { name: "size", fieldName: "size", type: { text: "Size" } },
          ],
          events: [
            { name: "my-click", type: { text: "CustomEvent" } },
            { type: { text: "Event" } },
          ],
          cssProperties: [
            { name: "--btn-color", type: { text: "string" } },
            { name: "--btn-align", type: { text: "'left' | 'right'" } },
          ],
          cssParts: [{ name: "label" }],
          slots: [{ name: "" }],
        },
      ],
      exports: [
        {
          kind: "custom-element-definition",
          name: "my-button",
          declaration: { name: "MyButton", module: "src/my-button.ts" },
        },
      ],
    },
  ],
} as any;

describe("getWebTypesData", () => {
  test.each([
    [{}],
    [{ excludeCss: true }],
    [{ excludeHtml: true }],
    [{ defaultIcon: 'icon"with-quotes.svg' }],
  ])("given options %j, it should return valid JSON", (options) => {
    expect(() =>
      JSON.parse(getWebTypesData(customElementsManifest, options)),
    ).not.toThrow();
  });

  test("given a component, it should only contribute events under js", () => {
    const data = JSON.parse(getWebTypesData(customElementsManifest, {}));
    const element = data.contributions.html.elements[0];

    expect(element.events).toBeUndefined();
    expect(element.js.events.map((x: any) => x.name)).toEqual(["my-click"]);
  });

  test.skip("given a component with CSS parts, it should contribute them as parts", () => {
    const data = JSON.parse(getWebTypesData(customElementsManifest, {}));

    expect(data.contributions.css.parts).toEqual([{ name: "label" }]);
    expect(data.contributions.css["pseudo-elements"]).toBeUndefined();
  });

  test("given a component, it should include deprecation and the TypeScript syntax", () => {
    const data = JSON.parse(getWebTypesData(customElementsManifest, {}));
    const element = data.contributions.html.elements[0];

    expect(element.deprecated).toBe("use my-link");
    expect(data["js-types-syntax"]).toBe("typescript");
  });

  test("given a literal union attribute, it should contribute the values", () => {
    const data = JSON.parse(getWebTypesData(customElementsManifest, {}));
    const [variant, size] = data.contributions.html.elements[0].attributes;

    expect(variant.value.type).toEqual(["primary", "secondary"]);
    expect(size.value.type).toBe("Size");
  });

  test("given a referencesTemplate returning a reference, it should set doc-url", () => {
    const data = JSON.parse(
      getWebTypesData(customElementsManifest, {
        referencesTemplate: (name: string, tag?: string) => ({
          name: "Docs",
          url: `https://example.com/${tag}`,
        }),
      }),
    );

    expect(data.contributions.html.elements[0]["doc-url"]).toBe(
      "https://example.com/my-button",
    );
  });

  test("given a referencesTemplate returning a list, it should use the first reference with a url", () => {
    const data = JSON.parse(
      getWebTypesData(customElementsManifest, {
        referencesTemplate: (name: string, tag?: string) => [
          { name: "Empty", url: "" },
          { name: "Docs", url: `https://example.com/${tag}` },
        ],
      }),
    );

    expect(data.contributions.html.elements[0]["doc-url"]).toBe(
      "https://example.com/my-button",
    );
  });

  test("given no reference url, it should not set doc-url", () => {
    const data = JSON.parse(
      getWebTypesData(customElementsManifest, {
        referencesTemplate: () => ({ name: "Docs", url: "" }),
      }),
    );

    expect(data.contributions.html.elements[0]["doc-url"]).toBeUndefined();
  });

  test("given a component without descriptions, it should not print undefined", () => {
    const data = JSON.parse(getWebTypesData(customElementsManifest, {}));
    const description = data.contributions.html.elements[0].description;

    expect(description).not.toContain("undefined");
  });
});

describe("getLiteralValues", () => {
  test("given a primitive type, it should return no values", () => {
    expect(getLiteralValues("string")).toEqual([]);
  });

  test("given a union of quoted literals, it should return the values", () => {
    expect(getLiteralValues("'a' | 'b'")).toEqual(["a", "b"]);
  });
});
