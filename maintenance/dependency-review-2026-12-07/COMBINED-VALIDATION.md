# Combined dependency validation — 7 December 2026

Draft maintenance candidate; not a release, not a deployment, and not a normative change.

Baseline: `6051d58d30e26db37b0a35b67348577d10622fe5`.

This branch combines the already-reviewed changes from [#51](https://github.com/veritaschain/vcp-explorer-api/pull/51) (`f46a133721e4bfaf4b2f3f9b9775bde5ad7231fc`), [#52](https://github.com/veritaschain/vcp-explorer-api/pull/52) (`61a8915a0a8d0aa496e728734ae92771961bb58d`), and [#53](https://github.com/veritaschain/vcp-explorer-api/pull/53) (`ba861a14f9ff391c1de96ca1a71d3e29abfde2f2`). Workflow files are taken from #51 and the manifest/lock are merged on disjoint JSON changes. All three originals remain open; this is a combined validation branch only.

- setup-node v7.2.0 (SHA pinned, Node runtime unchanged)
- ESLint 10.16.0 and Prettier 3.10.2
- globals 17.15.0

The three original heads had green CI separately. Fresh combined CI, SDK integration, dependency audit and local-settings guard must succeed on this branch; separate success does not imply combined success. No lockfile re-resolution or production dependency bump is intended. #41's rate-limit policy, TypeScript and Node types migrations remain separate.

A previous main update triggered [GitHub Pages deployment](https://github.com/veritaschain/vcp-explorer-api/actions/runs/46345855927). This work excludes public deployment, so do not merge any of these PRs or this Draft while the automatic publication gate is unresolved. Do not disable Pages, change deployment configuration, or mark a release merely to finish dependency maintenance. A later explicitly authorized merge can retire this integration branch or use its verified changes.