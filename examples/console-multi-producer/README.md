# Console multi-producer merge demo

Three small producer bundles that merge into one Surface Console view. This is the
golden demo for `surface console --input` (repeatable), which mirrors
`surface report --input`: each bundle is validated, the bundles are merged
order-independently, and the merged ledger is projected into the console read model.

For a read-only release review, run `node bin/surface.mjs console --demo` from the built repository root. Open the printed URL and compare the two digests in **Merge collisions**. Press Ctrl+C to exit.

For a live view that watches these files, run the following from the same directory.

```sh
node bin/surface.mjs console \
  --input examples/console-multi-producer/ci-producer.bundle.json \
  --input examples/console-multi-producer/review-producer.bundle.json \
  --input examples/console-multi-producer/security-producer.bundle.json
```

## What the fixtures exercise

| Bundle | `producerId` | Notable claims |
|--------|--------------|----------------|
| `ci-producer.bundle.json` | `ci-producer` | shared repo identity; verified unit-test suite; build artifact digest (`sha256:aaaa…`) |
| `review-producer.bundle.json` | `review-producer` | shared repo identity; verified human sign-off |
| `security-producer.bundle.json` | `security-producer` | shared repo identity; verified dependency audit; build artifact digest (`sha256:9999…`) |

Each producer ships the verification policy its notable claim is verified
against. A claim derives `verified` only when a policy that names required
evidence resolves for it; the shared identity and artifact-digest claims carry
no policy or evidence and derive `unknown`.

- **Dedup + attribution.** `claim.shared.repo-identity` is byte-identical across all
  three producers, so it dedups to a single card that still attributes all three
  producers.
- **Collision (never silently dropped).** `claim.build.artifact-digest` carries a
  different digest in the CI and security bundles. The merge keeps the
  lexicographically-first content and surfaces the losing record in the console's
  "Merge collisions" section, naming both colliding producers.

A merged bundle never carries a top-level `producerId` (`merge.md` §5 rule 3), so
producer attribution is carried as projection metadata keyed by claim id, built
during the merge step — see `src/console/merged-read-model.ts`.
