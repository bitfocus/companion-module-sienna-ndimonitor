# Changelog

All notable changes to this module are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this module uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0]

Requires Companion 5.1 or later. Existing buttons keep working.

### Added

- Set Source By Name can use variables.
- A source that is offline can be typed in Set Source By List.
- Hostnames can be used as the address.

### Changed

- Moved to the current Companion module API.
- The help and product name now say that this module is for NDI Monitor TV on Apple TV (tvOS).

### Fixed

- The module keeps polling after an error, so it recovers by itself when NDI Monitor TV is started later or restarted.
- Source names with characters such as & and # can be selected.
- Changing the polling interval works right away.
- Two connections no longer mix up their sources.

## [1.0.1]

- Last release for Companion 2.
