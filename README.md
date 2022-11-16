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
      "/metadata/**/object/**/*.json"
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
  }
]
```

### PHPStorm

1. Open Settings

2. Go to Languages & Frameworks :arrow_right: Schemas and DTDs :arrow_right: JSON Schema Mappings

3. Add new schema

4. Point Schema file or URL to the model.json file found in this package

5. Set Schema version to 7

6. Add mappings for:
   `metadata/**/models/**/*.json`
   `metadata/**/model/**/*.json`
   `metadata/**/objects/**/*.json`
   `metadata/**/object/**/*.json`
