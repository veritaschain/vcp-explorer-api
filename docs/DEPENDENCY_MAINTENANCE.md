# Explorer API dependency maintenance

**Review date:** 30 November 2026 (JST). This is first-party maintenance,
not a security certification or a statement that any public host is updated.

Runtime stays Node 24.22.1 (or later 24.x patch) and npm 11+. The committed
lockfile is the authoritative resolved version set. Use `npm ci` rather
than rewriting lockfiles opportunistically. Keep Node type definitions on
major 24; a green compile with Node 26 types does not prove Node 24 API
availability. Review TypeScript and its parser/plugin as a toolchain.

| Candidate | Review decision |
| --- | --- |
| [#47](https://github.com/veritaschain/vcp-explorer-api/pull/47) | Paired ESLint parser/plugin 8.74.0 patch; all checked CI runs succeeded and merged through PR. |
| [#37](https://github.com/veritaschain/vcp-explorer-api/pull/37) | Hold TypeScript 7 until both parser/plugin peer ranges support it; see [#43](https://github.com/veritaschain/vcp-explorer-api/issues/43). Do not force peer resolution. |
| [#48](https://github.com/veritaschain/vcp-explorer-api/pull/48) | Hold Node 26 type declarations while the runtime is Node 24. Prefer supported 24.x type updates. |
| [#49](https://github.com/veritaschain/vcp-explorer-api/pull/49) | globals major change requires a separate lint-environment and compatibility review. |
| [#41](https://github.com/veritaschain/vcp-explorer-api/pull/41) | Keep express-rate-limit 7.5.1 for now. v8 defaults to native IPv6 /56 grouping; choose the quota boundary explicitly, test different IPv6 clients and IPv4 behavior, and update the public contract together. Do not silently broaden or narrow the budget. |
| [GUI #33](https://github.com/veritaschain/vcp-explorer-gui/issues/33) | Track the picomatch advisory for both repositories. Package-entry counts may propagate one underlying advisory; distinguish unique advisory URLs from counts and full audit from production-only audit. |

## Repeatable evidence

Run from the repository root on the pinned runtime:
```sh
npm ci --ignore-scripts --no-audit --no-fund
node tools/dependency-audit.mjs /tmp/vcp-api-dependency-evidence
```
Choose a new output path. The dedicated PR workflow captures raw full and
production-only audit responses, status codes, current registry metadata,
lock digest, runtime/tool versions and transitive picomatch paths. It fails
on invalid/failed registry or audit responses, runtime/type-major or paired
parser/plugin mismatch, and nonzero production vulnerability counts.
Full development findings are retained and require review even when the
capture succeeds. A registry snapshot is time-dependent; it does not prove
a vulnerability is exploitable, absent in all paths, or fixed on a deployed
server. Do not use `npm audit fix --force`, incompatible overrides or
unsupported toolchain downgrades as a substitute for review.

A dependency change must pass the ordinary lint, type-check, build, compiled
HTTP regression and SDK evidence integration CI. Compare version and service
metadata separately from cryptographic evidence status.

## 30 November first audit observation

[Run 46344700203](https://github.com/veritaschain/vcp-explorer-api/actions/runs/46344700203) completed the audit snapshot successfully. Full and production-only npm audits both returned zero findings at that moment; registry metadata still returned picomatch 4.0.7, parser/plugin 8.74.0 with TypeScript peer range `>=4.8.4 <6.1.0`, and latest Node types 26.6.11. The previously tracked picomatch advisory is not established as fixed by a zero-count feed response. Keep the tracking issue open until the upstream status is independently reconciled. [Raw artifact 15343488066](https://github.com/veritaschain/vcp-explorer-api/actions/runs/46344700203/artifacts/15343488066) is retained for 30 days. The original report's `git_commit` recorded GitHub's event SHA `ab3677e9d639b85f9bc74bc5a08c2d5dda6859a2`, not a direct Git HEAD observation; do not relabel or rewrite that historical artifact. The follow-up recorder derives actual HEAD using Git and validates the separately supplied expected checkout, retaining the event SHA as a distinct field.

## 4 December 2026 candidate decision (not deployed)

PR #41 now proposes an explicitly configured native IPv6 /56 shared budget, with IPv4 budgets by address. This limits quota multiplication through address rotation inside a /56 but can also affect unrelated clients sharing that prefix. No proxy-trust change is made. An isolated loopback-proxy HTTP test checks shared-prefix, separate-prefix and separate IPv4 budgets. The candidate remains a Draft until reviewed; the historical 30 November policy above describes main at that date. Do not claim that this policy or dependency is active on a public host until deployment is separately verified.

## 7 December candidate quota regression (not deployed)

Keep the explicit native IPv6 /56 policy and separate IPv4 address budgets in PR #41. The shared-prefix policy is a candidate operator decision to mitigate address rotation, not a per-person quota or a guarantee of fairness: independent clients may share one /56. The existing 60/minute endpoint test is supplemented with 10/minute strict-limiter coverage, compressed/expanded IPv6 spellings, adjacent prefix and distinct IPv4 buckets. Both tests use an isolated loopback-trusted proxy; no change to actual application proxy trust is proposed. Before deployment, review actual reverse proxy address admission and trusted proxy hops, shared-network effects, and whether an in-memory per-process budget meets the deployment's needs. Do not widen proxy trust to satisfy a test. No public host policy or deployment is asserted. Fresh candidate CI is required.
