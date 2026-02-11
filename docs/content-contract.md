# Sweetleaves Content Contract (Next.js <-> WordPress)

This document defines the WordPress fields and GraphQL shape the frontend expects.

## Required WordPress plugins

- `acf`
- `wp-graphql`
- `wp-graphql-acf`
- `wordpress-seo`
- `add-wpgraphql-seo`

## Field group

- Group key: `group_sweetleaves_headless_page_fields`
- GraphQL field: `headlessPageFields`
- Attached to: `Page`

### Fields

- `header` (`String`)
- `subheader1` (`String`)
- `body1` (`String`)
- `subheader2` (`String`)
- `body2` (`String`)
- `showcarousel` (`Boolean`)

## Frontend usage

- `/` uses `pageBy(uri: "/")` and maps:
  - `headlessPageFields.header`
  - `headlessPageFields.subheader1`
  - `headlessPageFields.body1`
  - `headlessPageFields.subheader2`
  - `headlessPageFields.body2`
  - `headlessPageFields.showcarousel`
  - `seo.title`
  - `seo.metaDesc`
- `/shop` uses `pageBy(uri: "/shop")` and maps:
  - `headlessPageFields.header`
  - `headlessPageFields.body1`
  - `seo.title`
  - `seo.metaDesc`

## Change rules

- Do not rename/remove these fields without updating frontend queries and mappers.
- Keep GraphQL field names stable across environments.
- Export ACF changes to `wp-content/acf-json` and commit them.
