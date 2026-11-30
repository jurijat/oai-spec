# Contributing

## Building the site

The site is a static [Next.js](https://nextjs.org/) export. You need Node.js 24 (see `.node-version`).

```sh
npm ci
npm run build   # renders every page into out/
npm run serve   # serves out/ on http://localhost:4173 like GitHub Pages does
```

`npm run dev` starts a development server on http://localhost:3000 with live reload. Spec landing
pages and schema pages keep their `.html` addresses; open those through `npm run serve`.

## Adding New Entries to the Registries

To add a new entry to the registries (either an OpenAPI
Specification Extension namespace or a specific OpenAPI
Specification Extension),
fork this repository in GitHub.
Make a local clone of your fork and check out the
`main` branch.

### Guidelines for namespaces and extensions

Try to re-use existing extensions when possible to improve interoperability.

Extensions that belong to a namespace may be defined in the OpenAPI extensions registry or in an external registry administered by the namespace owner.

Using the OpenAPI extensions registry provides the following benefits:

- No setup required.
- OpenAPI contributors will inform the design of the extension.
- Better visibility.

Using an external registry provides the following benefits:

- No review from OpenAPI contributors required.
- Control over branding, page layout and more.

In either case, if you are using extensions with namespaces, it's a good practice to register the namespace to avoid potential future collisions.

### Add a New Extension Namespace Registry Entry

Working in the `main` branch,
add a new Markdown file in `registries/_namespace/`. The file name
should be the namespace name with a `.md` extension, without the `x-`
prefix.
For example, to add an extension namespace `abc` for extensions named `x-abc-*`,
create `registries/_namespace/abc.md`. Use the following template,
replacing the instruction text in `<<instruction-text>>` markers:

```md
---
owner: <<Your-GitHub-username>>
issue:
description: <<Briefly describe your namespace>>
layout: default
registry: <<the url to your external registry OR ../extension/index.html>>
---

{% capture summary %}
The `x-{{page.slug}}-` prefix is reserved for extensions created by
<<describe your organization and namespace>>
{% endcapture %}

{% include namespace-entry.md summary=summary %}
```

You may use [GitHub Flavored Markdown](https://github.github.com/gfm/)
in the short and long descriptions.

See [oai.md](https://github.com/OAI/spec.openapis.org/blob/main/registries/_namespace/oai.md?plain=1)
for an example for the `x-oai-*` namespace.

Next, locally build
the site as described above and view
[http://localhost:4173/registry/namespace/index.html](http://localhost:4173/registry/namespace/index.html)
to verify your namespace is listed.
(Modify the URL if the server runs on a different port.)
The namespace name in **Value** column
should link to your namespace page, and the **Description**
text should be the `description:` from the Markdown frontmatter.

Preview your content at
`http://localhost:4173/registry/namespace/abc.html`
(change `abc` to your namespace name in the URL).

### Add a New Specification Extension Registry Entry

add a new Markdown file in `registries/_extension/`.
The file name should be your specification extension name with
a `.md` file extension, such as
`registries/_extension/x-abc-wander.md` to document the
`x-abc-wander` extension.

Use this template for your file,
replacing the instruction text in `<<instruction-text>>` markers:

```md
---
owner: <<Your-GitHub-username>>
issue:
description: <<Brief description of your Specification Extension>>.
schema:
  <<JSON Schema, in YAML format, for validating specification extension instances>>
 objects: <<Array of OAS objects where the specification may be used.>>
layout: default
---

{% capture summary %}
<<Detailed description of the extension.>>

Used by: (informational)

- <<bullet list of representative users of the extension>>>
{% endcapture %}

{% capture example %}

<<YAML snippet of OpenAPI source code example showing use of your specification example>

{% endcapture %}

{% include extension-entry.md summary=summary example=example %}
```

You may use [GitHub Flavored Markdown](https://github.github.com/gfm/)
in the short and long descriptions.

See [x-twitter.md](https://github.com/OAI/spec.openapis.org/blob/main/registries/_extension/x-twitter.md?plain=1)
for an example.

Build the site locally as described above.

Preview [http://localhost:4173/registry/extension/](http://localhost:4173/registry/extension/).

(Modify the URL if the server runs on a different port.)
Verify that your specification extension
is listed. The **Value** column should contain your extension name
with a link to your documentation, such as
`http://localhost:4173/registry/extension/x-abc-wander.html`,
and the **Description** should be your brief description.

### Submitting

When you have verified your content renders correctly,
submit a Pull Request against the `main` branch
of https://github.com/OAI/spec.openapis.org.
Committers will review the PR and you may be asked
to update the PR. When approved, committers
will merge your PR,
and the merge actions will publish your changes to
[https://spec.openapis.org/registry/](https://spec.openapis.org/registry/).
