# @swarmai/meeting-ocr

> **SwarmAI Meeting Hub plugin** — Extracts text from image artefacts via Tesseract.js.

Maintained by [NorthPeak Malaysia](https://github.com/northpeakmalaysia). Published to the [SwarmAI Hub](https://hub.northpeak.app) as an `official`-tier package.

## Install

From the SwarmAI Meeting Hub super-admin UI: **Plugins → Install `@swarmai/meeting-ocr`**. Or programmatically:

```http
POST /admin/hub/plugins/install
{ "id": "@swarmai/meeting-ocr" }
```

The Meeting Hub fetches the tarball from this repo's GitHub release, verifies its SHA-256 against the registered checksum, extracts to `<hub-data>/plugins/swarmai__meeting-ocr/`, and loads it on next boot.

## Build (for forks)

```sh
pnpm install
pnpm build
pnpm typecheck
```

## License

MIT.
