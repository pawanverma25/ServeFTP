# Contributing

Follow the [development guide](docs/development/README.md). Branch from main using a short name such as `fix/widget-state`. Use conventional commit messages such as `fix(android): refresh widget after shutdown`.

Keep changes focused. Include a regression test for a bug, sanitized screenshots for UI changes and a migration note for persisted data changes. Update the changelog for user-visible behavior.

Run the [verification commands](docs/testing/README.md). In your pull request describe the problem, change, tests run, device coverage and remaining risks. Review the diff for credentials, generated Android files and binaries. Report sensitive issues [privately](SECURITY.md).
