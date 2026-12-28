# CLI

The first Surface interface is a local CLI. It should be boring, inspectable, and useful in CI before the product has a hosted console.

## Commands

Try the [read-only release review](console.md#try-a-release-review) with bundled sample data in this build.

```sh
surface console --demo
```

Generate a report from a native Surface trust input in a checkout:

```bash
surface report --input examples/surface-example-bundle.json --format summary
```

Every command derives under the current status function version (`"4"`). There
is no flag to select version `"3"` or `"2"`; those are available through the
library API only (see [Status function version 4](schema-versioning.md#status-function-version-4)).

Generate reports from a custom registered adapter:

```bash
surface report --adapter my-producer --input producer-export.json --format summary
```

Custom producer packages can register adapters explicitly through the public registry; those registered adapters are available by name with `--adapter`. See [Adapters and the Producer Boundary](adapters.md) for the registration API and an external adapter example.

Query local trust state from the same report contract:

```bash
surface stale
surface missing
surface get --claim-id claim.field-attested-records.registration-status
surface policy --claim-id claim.field-attested-records.registration-status
```

Serve trust state to AI agents over the Model Context Protocol:

```bash
surface mcp --input producer-export.json
```

`surface mcp` exposes the same query contract (`surface_summary`, `surface_stale_claims`, `surface_missing_evidence`, `surface_get_claim`, `surface_policy`) as MCP tools over stdio. See [Agents and MCP](mcp.md).

Author claims in a local claim store:

```bash
surface claim list
surface claim add --type software-evidence --surface veritas.evidence-check --subject-type repository --subject-id my-repo --field "npm test"
surface claim edit --claim-id my-repo.veritas-evidence-check.npm-test --impact high
surface claim remove --claim-id my-repo.veritas-evidence-check.npm-test
surface claim validate
```

Output formats:

- `json`: full trust report with claims, evidence, policies, events, and derived summary.
- `summary`: compact human-readable status overview.
- `linked`: JSON-LD-style linked output for graph-oriented consumers.
- `analytics`: trust analytics projection with producer-namespace coverage, stale/disputed queues, transparency gap rollups through the current `transparencyGaps` field, requirement gaps, confidence basis, and attestation validity signals.

Query commands emit JSON:

- `surface stale`: stale claim queue. For a report built by Surface 6.2 or later, each item carries `staleReason`, why the claim is stale (see [Why a claim is stale](schemas.md#why-a-claim-is-stale)). Items from an older report have no `staleReason`.
- `surface missing`: evidence and requirement gaps, including weak attestation signals. Surfaces gaps by type: `provenance_gap` (missing evidence), `policy_violation` (missing required method), `freshness_breach` (verification expired), `attestation_authority_unverified` (attestation lacks authority source), `attestation_identity_unverified` (attestation lacks actor identity), and `attestation_integrity_missing` (attestation lacks content hash).
- `surface get`: claim drilldown with evidence, events, policy, requirement gaps, current `transparencyGaps` annotations, and a `derivation` read model.
- `surface policy`: policy drilldown or policy index with related claims and gaps.
- `surface claim`: read and write `veritas.claims.json` claim stores.

## Contract

The CLI does not trust incoming status labels by default. A claim is only `verified` when a verification event and required evidence support it. Commit-scoped verification becomes `stale` when the current integrity reference no longer matches the evidence used by the verification event.

`surface get --claim-id <derived-claim>` preserves the existing top-level shape:

```typescript
{
  claim,
  evidence,
  authorityTrace,
  events,
  policy,
  evidenceRequirement,
  transparencyGaps,
  derivation
}
```

The `derivation` field starts at the requested claim and exposes `directInputs`, nested `childInputs`, `leafClaims`, and `diagnostics`. Structured `derivationEdges` keep their method metadata, such as `sum`, `max`, `model`, `rule-application`, `copy`, `normalization`, and `manual`. Leaf claims include their direct evidence and events so agents can explain a derived claim back to source evidence without changing how ordinary claims are consumed.

## Claim Store Flags

`surface claim` defaults to `./veritas.claims.json`. Use `--store <path>` to write elsewhere.

`surface claim add` requires `--type`, `--surface`, `--subject-type`, `--subject-id`, and `--field`. Optional flags are `--id`, `--impact`, `--policy-id`, and `--metadata` with a JSON object.

## Near-term additions

- `surface validate` for schema-only checks.
- `surface diff` for comparing two reports.
- `surface adapters` for listing registered custom adapters and their expected input shapes.
- `surface publish` for writing static reports to Pages or artifact storage.

The `analytics` format is the local evidence-intelligence contract that query commands, the MCP server, and the Surface Console consume. It is derived from the report; it is not a hosted store or generic BI surface.
