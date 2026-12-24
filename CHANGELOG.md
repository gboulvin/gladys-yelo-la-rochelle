# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-15

### Added

- First version of the Yélo La Rochelle integration, created from the Gladys JavaScript template.
- One device per Yélo bike station (bikes available, free docks), read from the La Rochelle open data.
- Scene triggers `station_empty` and `station_full`, scene action `get_station_availability`, and the `yelo_network` dashboard widget.
- Manifest texts and documentation in English, French, German and Spanish; cloud transport, France only (`countries`).

### Removed

- The template's demonstration devices, Open-Meteo weather example, and their scene entries, widget and tests.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-yelo-la-rochelle/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-yelo-la-rochelle/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-yelo-la-rochelle/releases/tag/v1.1.0
