# OpenAPI Initiative Publications

Source for [spec.openapis.org](https://spec.openapis.org/): the HTML renderings of the Arazzo,
OpenAPI and Overlay specifications, their JSON Schema iterations, and the OpenAPI Initiative
registries.

| Specification         | Markdown repository                                                       | Published versions                                               |
| :-------------------- | :------------------------------------------------------------------------ | :--------------------------------------------------------------- |
| Arazzo Specification  | [OAI/Arazzo-Specification](https://github.com/OAI/Arazzo-Specification)   | [spec.openapis.org/arazzo/](https://spec.openapis.org/arazzo/)   |
| OpenAPI Specification | [OAI/OpenAPI-Specification](https://github.com/OAI/OpenAPI-Specification) | [spec.openapis.org/oas/](https://spec.openapis.org/oas/)         |
| Overlay Specification | [OAI/Overlay-Specification](https://github.com/OAI/Overlay-Specification) | [spec.openapis.org/overlay/](https://spec.openapis.org/overlay/) |

## Development

```sh
npm ci
npm run build   # content + static export into out/
npm run serve   # http://localhost:4173
```

A fork published at `https://<user>.github.io/<repo>/` needs its base path. The deploy workflow
sets `BASE_PATH` from GitHub Pages automatically; it is empty on spec.openapis.org. To check such a
build locally:

```sh
BASE_PATH=/oai-spec npm run build
BASE_PATH=/oai-spec npm run serve   # http://localhost:4173/oai-spec/
```

To add a registry entry, follow the [Contributing Guide](./CONTRIBUTING.md).

## How it is built

1. `tools/build-content.ts` reads the published ReSpec HTML, schema iterations and registry
   Markdown, and writes `.content/` plus the search indexes, anchor maps, API JSON and RSS feed.
   Each specification is split into one page per section; large sections are split further.
2. `next build` renders every page as static HTML from `.content/`.
3. `tools/finalize-export.ts` restores directory-index URLs, copies raw schema files and removes
   files that static hosting does not need.

Design rules taken from the Figma file are documented in [DESIGN.md](./DESIGN.md).
