# Charcoal Schema

This schema can be used to provide code-completion and hints within your IDE.

## Installation

Add the schemas to your Charcoal project as a development dependency:

```sh
composer require --dev charcoal/charcoal-schema
```

Until the package is on Packagist, add the repository to the project's `composer.json` first:

```json
"repositories": [
    { "type": "vcs", "url": "https://github.com/charcoalphp/charcoal-schema.git" }
]
```

The schemas are then in `vendor/charcoal/charcoal-schema/`, and the editor settings below use relative paths: commit them with the project so everyone gets completion.

## Configuration

| Schema | Files |
|---|---|
| `model.json` | `metadata/**/{model,models,object,objects,attachment,attachments,mixin,mixins,contract,contracts}/**/*.json` |
| `template.json` | `metadata/**/{template,templates}/**/*.json` |
| `config.json` | `config/*.json` (app config) |
| `config/admin.json` | `config/admin/**/*.json` (parts of the `admin` key, loaded with `$this['admin']->addFile()`) |

### VSCode

Copy the `json.schemas` setting from [`docs/vscode-default-config.json`](docs/vscode-default-config.json) into the project's `.vscode/settings.json`. Relative `url` paths are resolved from the workspace folder.

### PHPStorm

Copy `jsonSchemas.xml` to the project's `.idea` folder. Paths in it are relative to the project root.

Or add the mappings by hand: Settings ➡️ Languages & Frameworks ➡️ Schemas and DTDs ➡️ JSON Schema Mappings. For each schema in the table above, add a mapping with schema version 7 and its file patterns.

### Without Composer

Clone this repository and use absolute paths instead, e.g. `"url": "file:///path/to/charcoal-schema/model.json"` in your VSCode user settings.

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
