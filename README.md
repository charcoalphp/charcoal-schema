# Charcoal Schema

This schema can be used to provide code-completion and hints within your IDE.

## Configuration

### VSCode

You can add the following configuration to your VSCode settings.

Replace all instances of `{PATH_TO_SCHEMAS}` with your system user.

```json
"json.schemas": [
  {
    "fileMatch": [
      "/metadata/**/models/**/*.json",
      "/metadata/**/model/**/*.json",
      "/metadata/**/objects/**/*.json",
      "/metadata/**/object/**/*.json",
      "/metadata/**/attachments/**/*.json",
      "/metadata/**/attachment/**/*.json",
      "/metadata/**/mixins/**/*.json",
      "/metadata/**/mixin/**/*.json",
      "/metadata/**/contracts/**/*.json",
      "/metadata/**/contract/**/*.json"
    ],
    "url": "file://{PATH_TO_SCHEMAS}/charcoal-schema/model.json"
  },
  {
    "fileMatch": [
      "/metadata/**/templates/**/*.json",
      "/metadata/**/template/**/*.json"
    ],
    "url": "file://{PATH_TO_SCHEMAS}/charcoal-schema/template.json"
  },
  {
    "fileMatch": [
      "/config/**/*.json"
    ],
    "url": "file://{PATH_TO_SCHEMAS}/charcoal-schema/config.json"
  },
  {
    "fileMatch": [
      "/config/admin/**/*.json"
    ],
    "url": "file://{PATH_TO_SCHEMAS}/charcoal-schema/config/admin.json"
  }
]
```

### PHPStorm
#### JSON Schema Config file
Copy the `jsonSchemas.xml` to your project's `.idea` folder.
You may need to adjust the relative paths within the file.

#### Manual Configuration (optional)

1. Open Settings
2. Go to Languages & Frameworks ➡️ Schemas and DTDs ➡️ JSON Schema Mappings
3. Add new schema
4. Point Schema file or URL to the model.json file found in this package
5. Set Schema version to 7
6. Add mappings for:
   1. Models (`model.json`)
      - `metadata/**/models/**/*.json`
      - `metadata/**/model/**/*.json`
      - `metadata/**/objects/**/*.json`
      - `metadata/**/object/**/*.json`
      - `metadata/**/attachments/**/*.json`,
      - `metadata/**/attachment/**/*.json`,
      - `metadata/**/mixins/**/*.json`,
      - `metadata/**/mixin/**/*.json`,
      - `metadata/**/contracts/**/*.json`,
      - `metadata/**/contract/**/*.json`
   2. Templates (`template.json`)
      - `metadata/**/templates/**/*.json`
      - `metadata/**/template/**/*.json`
   3. Config (`config.json`)
      - `config/**/*.json`
   4. Admin Config (`config/admin.json`)
      - `config/admin/**/*.json`
## Validating the schemas

Requires Node 22+. Install once with `npm install`, then check real Charcoal files against the schemas:

```sh
# A project: files under metadata/ and config/ get the same schemas as in the IDE config
npm run validate -- --quiet ~/Sites/my-project

# Charcoal's own packages
npm run validate -- --quiet ~/Sites/my-project/vendor/charcoal/charcoal/packages/*

# Any files against one schema
npm run validate -- --schema model.json "path/to/metadata/**/*.json"
```

Files that Charcoal accepts should validate. `*.local.json` files are skipped.
