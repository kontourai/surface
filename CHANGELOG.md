# Changelog

## [6.4.0](https://github.com/kontourai/surface/compare/v6.3.0...v6.4.0) (2026-12-28)


### Features

* compare conflicting build digests in a read-only demo ([#394](https://github.com/kontourai/surface/issues/394)) ([fc61060](https://github.com/kontourai/surface/commit/fc610606600d2880fa62b9c835afc21a534af757))


### Documentation

* **examples:** add data-flow and learned-rule freshness worked examples ([#372](https://github.com/kontourai/surface/issues/372)) ([93084ee](https://github.com/kontourai/surface/commit/93084ee3cfd9cf5d9d4674a7f240f1294335a7f9))

## [6.3.0](https://github.com/kontourai/surface/compare/v6.2.1...v6.3.0) (2026-11-03)


### Features

* **accumulation:** project admitted knowledge accumulation ([#359](https://github.com/kontourai/surface/issues/359)) ([b7d932b](https://github.com/kontourai/surface/commit/b7d932b8b496bb01af7437df5325f0e0b1fecd51))
* recompute claims after input erasure ([#355](https://github.com/kontourai/surface/issues/355)) ([c3921b6](https://github.com/kontourai/surface/commit/c3921b6b9a09baaa22a494de66fad53901f3db07))
* **visibility:** derive visibility for derived claims ([#356](https://github.com/kontourai/surface/issues/356)) ([18e3570](https://github.com/kontourai/surface/commit/18e3570636cdb5f9e73d38d9274a2bcd1dc04b9f))


### Fixes

* restrict identity grouping to equivalence links and design knowledge accumulation ([#354](https://github.com/kontourai/surface/issues/354)) ([7486c6d](https://github.com/kontourai/surface/commit/7486c6d8b3d942b1b2aa11e4cdd958f8b1b8aa9f))

## [6.2.1](https://github.com/kontourai/surface/compare/v6.2.0...v6.2.1) (2026-10-19)


### Fixes

* **basis:** accept opaque owner ids in contribution refs ([#346](https://github.com/kontourai/surface/issues/346)) ([2527750](https://github.com/kontourai/surface/commit/252775094b158e1dcf01d823b94983164868d4f5))

## [6.2.0](https://github.com/kontourai/surface/compare/v6.1.0...v6.2.0) (2026-10-16)


### Features

* **status:** label why a claim is stale ([#340](https://github.com/kontourai/surface/issues/340)) ([7b35fd8](https://github.com/kontourai/surface/commit/7b35fd8ead62fc5e3a1584abbcfe769aa1960ad6))


### Fixes

* **console:** use held ephemeral ports in browser fixtures ([#342](https://github.com/kontourai/surface/issues/342)) ([1fbf63d](https://github.com/kontourai/surface/commit/1fbf63d01747ded650845592d8daa71f5d42d57c))


### Documentation

* declare product purpose and verified building blocks ([#336](https://github.com/kontourai/surface/issues/336)) ([fd0e791](https://github.com/kontourai/surface/commit/fd0e7912e023e76c624103a3b0df1444270e9665))
* lead Surface with bundle inspection task ([#343](https://github.com/kontourai/surface/issues/343)) ([25c4ea0](https://github.com/kontourai/surface/commit/25c4ea0182e0af3b04564c9eba0a46e2f6d1ba49))
* resolve the stale-reason schema identity and state its limits ([#341](https://github.com/kontourai/surface/issues/341)) ([d3ef284](https://github.com/kontourai/surface/commit/d3ef2849571a81dec465afd83a91210d5e9ce208))

## [6.1.0](https://github.com/kontourai/surface/compare/v6.0.1...v6.1.0) (2026-10-13)


### Features

* **deps:** adopt @kontourai/ui 1.20.0 and its contour Surface mark ([#334](https://github.com/kontourai/surface/issues/334)) ([cfa7d47](https://github.com/kontourai/surface/commit/cfa7d479b463055fc5c2fce273f9935820d1b852))


### Documentation

* **readme:** add Docs badge and documentation links to the header ([#332](https://github.com/kontourai/surface/issues/332)) ([1102f49](https://github.com/kontourai/surface/commit/1102f49d0fb30149e5e2b792edc7cc8b2ccdccc2))

## [6.0.1](https://github.com/kontourai/surface/compare/v6.0.0...v6.0.1) (2026-10-12)


### Fixes

* **status:** compare authority-trace bounds as instants under every version ([#331](https://github.com/kontourai/surface/issues/331)) ([d8ce470](https://github.com/kontourai/surface/commit/d8ce470798a810ce4925bf84d4c7dbaedec305ee)), closes [#320](https://github.com/kontourai/surface/issues/320)


### Documentation

* adopt docs-kit gate, Pages site, and MCP bundle ([#326](https://github.com/kontourai/surface/issues/326)) ([2f2dc43](https://github.com/kontourai/surface/commit/2f2dc4315aad6b06dc924f13f8773692c99eea87))
* extras adds. docs:check and docs:build now pin efe0bfe, the org pin. ([2f2dc43](https://github.com/kontourai/surface/commit/2f2dc4315aad6b06dc924f13f8773692c99eea87))

## [6.0.0](https://github.com/kontourai/surface/compare/v5.1.0...v6.0.0) (2026-10-11)


### ⚠ BREAKING CHANGES

* **status:** derived statuses can change for existing bundles that are derived without an explicit statusFunctionVersion. Under "4" every time the fold reads must be an RFC 3339 date-time with an offset and is compared exactly; a dispute resolution whose time, or whose resolver's trace bound, cannot be evaluated is not honoured; a blocking failure with an unevaluable observedAt is not set aside by a resolution; an unevaluable event time sorts oldest; validity windows are exact decimal products. A status can strengthen as well as weaken. Reports, inquiry records and checkpoints record "4". Under "4", a derivation rule's fresherThan reads times the same way, and a claim whose own expiresAt or ttlSeconds window cannot be evaluated carries an unevaluable-validity-rule gap. Every derivation entry point refuses a non-Date now with RangeError (buildTrustReport and deriveTrustSnapshot used to throw TypeError). The exported StatusFunctionVersion type gains "4", so exhaustive switches over it must handle it. Pass statusFunctionVersion: "3" to re-derive under the previous rules. See docs/reference/schema-versioning.md, "Migrating from version 3". Console gap titles changed under every version: a derived freshness_breach gap reads "Freshness · Verification is stale" and a producer freshness hint "Freshness · Freshness concern" (both previously "Quality failure · Verification failed"), and an unevaluable-validity gap reads "Validity could not be evaluated".

### Features

* **status:** adopt Hachure 0.18 and make status function version 4 the default ([#317](https://github.com/kontourai/surface/issues/317)) ([a51c214](https://github.com/kontourai/surface/commit/a51c2140c9235fdc5fe60bbe3c27b183bcea114e)), closes [#311](https://github.com/kontourai/surface/issues/311)

## [5.1.0](https://github.com/kontourai/surface/compare/v5.0.0...v5.1.0) (2026-10-05)


### Features

* **schema:** accept Hachure 0.17 schemaVersion 9 and the basis-annotations profile ([#316](https://github.com/kontourai/surface/issues/316)) ([db83143](https://github.com/kontourai/surface/commit/db83143250fdd0763208a12b546c98f818cda8f6)), closes [#311](https://github.com/kontourai/surface/issues/311)

## [5.0.0](https://github.com/kontourai/surface/compare/v4.4.1...v5.0.0) (2026-10-03)


### ⚠ BREAKING CHANGES

* **status:** derived statuses change for existing bundles. A claim whose latest event is `verified` now derives `proposed` when no policy resolves, when its verificationPolicyId names a policy that is not in the bundle, when the resolved policy names no required evidence type or method, or when a required check (test_output, calculation_trace, runtime_observation) does not report `passing: true`; and derives `stale` when its validity rule cannot be evaluated (for example a commit rule without currentIntegrityRef). A blocking failure with an unmet requirement derives `disputed` instead of `proposed`. A claim with no event and no evidence under a policy that requires nothing derives `unknown` instead of `proposed`. Authority-trace windows are compared as instants. Pass statusFunctionVersion: "2" to re-derive under the previous rules. validateTrustBundle no longer rejects a commit rule on a claim without currentIntegrityRef unless called with { statusFunctionVersion: "2" }. ClaimEvidenceEvaluation gains required statusFunctionVersion and qualifyingEvidence fields; ClaimEvidenceItem.passing is boolean | null. See docs/reference/schema-versioning.md, "v7 to v8 migration".

### Features

* render claim statuses with @kontourai/ui's shared trust-state chip ([#293](https://github.com/kontourai/surface/issues/293)) ([d205e49](https://github.com/kontourai/surface/commit/d205e49e4a7930a22259e03b711306a9991a4b4c)), closes [#274](https://github.com/kontourai/surface/issues/274)
* **status:** adopt Hachure 0.16.0 — status function v3 and schemaVersion 8 ([#310](https://github.com/kontourai/surface/issues/310)) ([703ab8c](https://github.com/kontourai/surface/commit/703ab8c4339399c8815e5d44b9b9adcdae9d167c))


### Fixes

* **basis:** treat malformed reviewer and method values as absent in view and report ([#303](https://github.com/kontourai/surface/issues/303)) ([3082715](https://github.com/kontourai/surface/commit/308271553b8b307c02b70031565cdc49abdc952a)), closes [#300](https://github.com/kontourai/surface/issues/300)

## [4.4.1](https://github.com/kontourai/surface/compare/v4.4.0...v4.4.1) (2026-09-29)


### Fixes

* **basis:** treat a non-string reviewerAuthority as absent in claimBasisView ([#299](https://github.com/kontourai/surface/issues/299)) ([adf71ef](https://github.com/kontourai/surface/commit/adf71efacdeddb8e47b8ae0995f98fd6d1a3241c))
* **reviewed-extraction:** refuse hidden rivals by default for Survey 6+ imports with a broken item binding ([#302](https://github.com/kontourai/surface/issues/302)) ([9f45f76](https://github.com/kontourai/surface/commit/9f45f76e73bf72e532a7f3af1e5b5745da1ef9b3))

## [4.4.0](https://github.com/kontourai/surface/compare/v4.3.0...v4.4.0) (2026-09-29)


### Features

* reviewed-extraction v3 choice profile for multi-candidate review ([#296](https://github.com/kontourai/surface/issues/296)) ([4904121](https://github.com/kontourai/surface/commit/4904121cd8c67ef9093dafb67a14de115defd1ee))

## [4.3.0](https://github.com/kontourai/surface/compare/v4.2.0...v4.3.0) (2026-09-29)


### Features

* reviewed-extraction capability flags, excerpt-verification and excluded-rival signals ([#294](https://github.com/kontourai/surface/issues/294)) ([bedd531](https://github.com/kontourai/surface/commit/bedd5314018bb018027f45c1270321feaee2a5dd))

## [4.2.0](https://github.com/kontourai/surface/compare/v4.1.0...v4.2.0) (2026-09-28)


### Features

* reviewed-extraction evidence v2 reference profile (import record by digest) ([#290](https://github.com/kontourai/surface/issues/290)) ([a062dc9](https://github.com/kontourai/surface/commit/a062dc9abbbc50b2b65d9a6727d7bbaac265e53f)), closes [#262](https://github.com/kontourai/surface/issues/262)

## [4.1.0](https://github.com/kontourai/surface/compare/v4.0.0...v4.1.0) (2026-09-28)


### Features

* accept proposals without confidence, refuse lost-chunk success envelopes, repair release bundle signing ([#287](https://github.com/kontourai/surface/issues/287)) ([d7d50f1](https://github.com/kontourai/surface/commit/d7d50f1e91911f323cdac182b5369177665960b8))

## [4.0.0](https://github.com/kontourai/surface/compare/v3.3.0...v4.0.0) (2026-09-28)


### ⚠ BREAKING CHANGES

* **trust:** evaluateReviewedGroundingPolicy refuses requiredClaimIds: [] (previously allowed). Reports carry new blocking gaps for policy-free claims, cited failed checks and result-less required checks. Checkpoints without input digests, including those from cloned reports, no longer short-circuit.
* bundles with unknown top-level keys, or with repeated claim or evidence ids, validated before and now throw.

### Features

* **trust:** bind reviewed values, derive structural trust, close checkpoint and gap holes ([#280](https://github.com/kontourai/surface/issues/280)) ([e48c707](https://github.com/kontourai/surface/commit/e48c70789da2d3e5615cb4c3cc5193e22b91ddda))


### Fixes

* reject unknown bundle keys, bind proposal model, refuse incomplete extractions ([#279](https://github.com/kontourai/surface/issues/279)) ([60a6348](https://github.com/kontourai/surface/commit/60a63480265a5ca744d94e1b882c09107d01a562)), closes [#268](https://github.com/kontourai/surface/issues/268)

## [3.3.0](https://github.com/kontourai/surface/compare/v3.2.0...v3.3.0) (2026-09-27)


### Features

* **display:** add claim basis view and basis label tables ([#276](https://github.com/kontourai/surface/issues/276)) ([42ab7b3](https://github.com/kontourai/surface/commit/42ab7b3b3d4fbf7a325e7b8e6be68059746269c9))


### Fixes

* **release:** fail closed Sigstore bundle verification ([#251](https://github.com/kontourai/surface/issues/251)) ([c059bf0](https://github.com/kontourai/surface/commit/c059bf0c3a3540e608b71577397060979da05975))


### Documentation

* **agents:** point UI work at the Kontour DESIGN.md ([#273](https://github.com/kontourai/surface/issues/273)) ([3531f78](https://github.com/kontourai/surface/commit/3531f78e442481223a607d348d5cea1bd5556003))

## [3.2.0](https://github.com/kontourai/surface/compare/v3.1.0...v3.2.0) (2026-08-27)


### Features

* **basis:** add reviewed source projection v2 ([#248](https://github.com/kontourai/surface/issues/248)) ([17d512f](https://github.com/kontourai/surface/commit/17d512f45169d3c40305d36270cd11de40266e0e))

## [3.1.0](https://github.com/kontourai/surface/compare/v3.0.0...v3.1.0) (2026-08-26)


### Features

* preserve reviewed source capture observations ([#245](https://github.com/kontourai/surface/issues/245)) ([85b1c2b](https://github.com/kontourai/surface/commit/85b1c2bb74e7ec72bbf5abf52041daece1d3dab6))

## [3.0.0](https://github.com/kontourai/surface/compare/v2.18.0...v3.0.0) (2026-08-26)


### ⚠ BREAKING CHANGES

* **basis:** assessment v1 and caller-asserted createSurfacePolicyOutcome are replaced by the strict owner-evaluated assessment v2 contract. Required evidence facts and structured panel policy require explicit consumer migration. Release as Surface3.0; Hachure statusFunctionVersion2 is unchanged.

### Features

* **basis:** evaluate answer support through owner profiles ([#242](https://github.com/kontourai/surface/issues/242)) ([89ec301](https://github.com/kontourai/surface/commit/89ec301bae69f81998dc914e9ab48910ef6a004d))

## [2.18.0](https://github.com/kontourai/surface/compare/v2.17.0...v2.18.0) (2026-08-26)


### Features

* **basis:** expose exact context contribution refs ([#240](https://github.com/kontourai/surface/issues/240)) ([1c678e2](https://github.com/kontourai/surface/commit/1c678e2e4ae6ba0a4563990081c9f9f47e73665f))

## [2.17.0](https://github.com/kontourai/surface/compare/v2.16.0...v2.17.0) (2026-08-25)


### Features

* **basis:** add shared viewer contract ([e4143cc](https://github.com/kontourai/surface/commit/e4143cccd88aeaf933b89647c3ea2b103c3dba79))
* **basis:** unify Basis and the Surface Trust Panel ([#234](https://github.com/kontourai/surface/issues/234)) ([ef51731](https://github.com/kontourai/surface/commit/ef517317a39ec5af0b5752bd8999fdddd91ed051))


### Fixes

* **basis:** align viewer delivery with MCP Apps 1.7 ([6b6f825](https://github.com/kontourai/surface/commit/6b6f82538e8378740fcd4d1d87a026063ebe44d6))
* **basis:** close viewer contract hardening gaps ([14b7b80](https://github.com/kontourai/surface/commit/14b7b80b2947cb7c8c303a7653eeab0266866cff))
* **basis:** harden viewer and MCP contracts ([bde74db](https://github.com/kontourai/surface/commit/bde74dbd0a0448d98d964d1df529be719896caec))
* **basis:** inline the official MCP Apps client ([d061029](https://github.com/kontourai/surface/commit/d061029f1f830045daef1dee135e608a5442984a))

## [2.16.0](https://github.com/kontourai/surface/compare/v2.15.0...v2.16.0) (2026-08-25)


### Features

* add headless Basis projection core ([f7f7877](https://github.com/kontourai/surface/commit/f7f78771b401cf792d1c1c90a4ae37e4e0b25732))
* add Surface Basis headless projection ([#232](https://github.com/kontourai/surface/issues/232)) ([c9ea551](https://github.com/kontourai/surface/commit/c9ea5517f3a74adb689a4244fb8e57f9e164a19b))


### Fixes

* **basis:** close authority and projection seams ([e5cb4dc](https://github.com/kontourai/surface/commit/e5cb4dcd65ed4f15cc3e4d4b92892833ef547872))
* **basis:** defer owner context relationships ([160c222](https://github.com/kontourai/surface/commit/160c2225781b148e126524b4fc7d5474b4919502))
* **basis:** harden assessment authority and parsing ([530fe9e](https://github.com/kontourai/surface/commit/530fe9ed952be550195295ecffcd2747ca1e7e5e))
* **basis:** preserve Surface evidence contracts ([bfa27ad](https://github.com/kontourai/surface/commit/bfa27ada57f2c923859fe141d2e09b337bd77a74))

## [2.15.0](https://github.com/kontourai/surface/compare/v2.14.0...v2.15.0) (2026-08-24)


### Features

* add answer card projection ([#230](https://github.com/kontourai/surface/issues/230)) ([35368f1](https://github.com/kontourai/surface/commit/35368f15743100ef5eb8fc6b9e8dcb43db594f01))
* **kit:** declare builder.build workflow routing ([#215](https://github.com/kontourai/surface/issues/215)) ([679a611](https://github.com/kontourai/surface/commit/679a61158c2dbb16c0bf50f68c0293c725961fbe))
* **vocab:** canonical display names for provenance and status — one table, both renderers ([#224](https://github.com/kontourai/surface/issues/224)) ([#225](https://github.com/kontourai/surface/issues/225)) ([8c1c0df](https://github.com/kontourai/surface/commit/8c1c0df08329701ab301991c3dcd027132f58910))


### Fixes

* **rollup:** a requirement of disclosed gaps must not report verified ([#227](https://github.com/kontourai/surface/issues/227)) ([cc0decb](https://github.com/kontourai/surface/commit/cc0decb9f2aee0aceeee08c5dfa71c38311f721c))
* surface unevaluable validity rules ([#220](https://github.com/kontourai/surface/issues/220)) ([aaf657b](https://github.com/kontourai/surface/commit/aaf657b4cbe12fc92a6e673e7bb0f43320a3e399))

## [2.14.0](https://github.com/kontourai/surface/compare/v2.13.1...v2.14.0) (2026-08-02)


### Features

* serve MCP 2026-07-28 and legacy clients ([#203](https://github.com/kontourai/surface/issues/203)) ([a11c83e](https://github.com/kontourai/surface/commit/a11c83ef5a2cc1882f14edd2abda876d2cc869f9))


### Fixes

* attestation gaps require a value, not merely a key ([#199](https://github.com/kontourai/surface/issues/199)) ([becad3a](https://github.com/kontourai/surface/commit/becad3a54fe19abc0e7a7a7aadf3794df78abc6d))
* **trust-panel:** render the evidence state a reader needs, and give the status chip test power ([#214](https://github.com/kontourai/surface/issues/214)) ([a26878b](https://github.com/kontourai/surface/commit/a26878bbf52f9f05f6edc4b7ae5aa9f0790a1ff5)), closes [#213](https://github.com/kontourai/surface/issues/213)

## [2.13.1](https://github.com/kontourai/surface/compare/v2.13.0...v2.13.1) (2026-07-27)


### Documentation

* use US spellings ([#173](https://github.com/kontourai/surface/issues/173)) ([148d214](https://github.com/kontourai/surface/commit/148d214d29e0879f77d8c06be4d050b9b1c1730a))

## [2.13.0](https://github.com/kontourai/surface/compare/v2.12.0...v2.13.0) (2026-07-20)


### Features

* evaluate reviewed grounding policies ([c8b57e9](https://github.com/kontourai/surface/commit/c8b57e918d2fa7308cc970cff3ad9fc82434a65f))
* evaluate reviewed grounding policies ([be4e9c8](https://github.com/kontourai/surface/commit/be4e9c82c7d1c2af1bd7ae16ea1fda6bfd67bdb3))
* project reviewed extraction evidence ([caf103c](https://github.com/kontourai/surface/commit/caf103cb2b781e1a7d15944c21abb76e2e2e7d2f))
* project reviewed extraction evidence ([b5944a0](https://github.com/kontourai/surface/commit/b5944a02ac142d26b95a8330f314211d57bcbc50))


### Documentation

* clarify Hachure and Surface boundaries ([#163](https://github.com/kontourai/surface/issues/163)) ([6472086](https://github.com/kontourai/surface/commit/64720864edbba8d430f8d0df69a44262059f60e2))

## [2.12.0](https://github.com/kontourai/surface/compare/v2.11.0...v2.12.0) (2026-07-17)


### Features

* **examples:** contract-claim profiles and policy template (hachure contract-claims) ([#160](https://github.com/kontourai/surface/issues/160)) ([4889013](https://github.com/kontourai/surface/commit/488901345f626ad15469b9647469d44da4181724)), closes [#154](https://github.com/kontourai/surface/issues/154)
* **schema:** adopt hachure 0.15.0 — runtime_observation + content-sensitive schemaVersion stamping ([#158](https://github.com/kontourai/surface/issues/158)) ([4f2c336](https://github.com/kontourai/surface/commit/4f2c336e24c974fc05ed23424713d55e4399d35c)), closes [#153](https://github.com/kontourai/surface/issues/153)

## [2.11.0](https://github.com/kontourai/surface/compare/v2.10.0...v2.11.0) (2026-07-16)


### Features

* add validateInquiryRecord — the symmetric OTF read-side validator ([#157](https://github.com/kontourai/surface/issues/157)) ([de27d93](https://github.com/kontourai/surface/commit/de27d93c7b4aee30800faabe3dccdec617262d80))


### Documentation

* add Portfolio Layer Doctrine as the canonical cross-product architecture ([#155](https://github.com/kontourai/surface/issues/155)) ([284f875](https://github.com/kontourai/surface/commit/284f8751995f16dd85da8336f1937da098513144))

## [2.10.0](https://github.com/kontourai/surface/compare/v2.9.1...v2.10.0) (2026-07-14)


### Features

* add explainClaim(report, claimId) claim-explanation projection ([#151](https://github.com/kontourai/surface/issues/151)) ([d33672c](https://github.com/kontourai/surface/commit/d33672c7aaad28134e220dd3a186d4a5858540f4))

## [2.9.1](https://github.com/kontourai/surface/compare/v2.9.0...v2.9.1) (2026-07-13)


### Documentation

* **product:** where Kontour fits (validated) + newcomer explainer + seller enablement ([#149](https://github.com/kontourai/surface/issues/149)) ([01bc031](https://github.com/kontourai/surface/commit/01bc031a75632cc24ce070f2a108c20b683d5c4c))

## [2.9.0](https://github.com/kontourai/surface/compare/v2.8.0...v2.9.0) (2026-07-12)


### Features

* **schema:** carry conclusionConfidence on claims ([#25](https://github.com/kontourai/surface/issues/25)) ([#148](https://github.com/kontourai/surface/issues/148)) ([6af01af](https://github.com/kontourai/surface/commit/6af01afd0abf9b824223f8e37edc75f0baeb308d))


### Documentation

* **decision:** propose Conclusion Confidence shape ([#25](https://github.com/kontourai/surface/issues/25)) ([#146](https://github.com/kontourai/surface/issues/146)) ([cbfb636](https://github.com/kontourai/surface/commit/cbfb636c6559c1b0f6ccced2534c1e4fbaf9155f))

## [2.8.0](https://github.com/kontourai/surface/compare/v2.7.0...v2.8.0) (2026-07-12)


### Features

* **mcp:** veritas envelope adapter + input-agnostic server ([#84](https://github.com/kontourai/surface/issues/84), [#95](https://github.com/kontourai/surface/issues/95)) ([#145](https://github.com/kontourai/surface/issues/145)) ([0fd2e6f](https://github.com/kontourai/surface/commit/0fd2e6f0e24db42ac9a2f6111607dbf87d4db401))
* **recompute:** emit recompute change records for derived claims ([#16](https://github.com/kontourai/surface/issues/16)) ([#144](https://github.com/kontourai/surface/issues/144)) ([130b6fb](https://github.com/kontourai/surface/commit/130b6fbb49447b59094ec59690b1c8e3984b6dc6))


### Documentation

* derivation & counterfactual algorithms page + docs refresh ([#142](https://github.com/kontourai/surface/issues/142)) ([08fc6f2](https://github.com/kontourai/surface/commit/08fc6f22abce3231c24ed3d96349948bbcc51996))

## [2.7.0](https://github.com/kontourai/surface/compare/v2.6.0...v2.7.0) (2026-07-12)


### Features

* **counterfactual:** add derived trust impact traversal ([#17](https://github.com/kontourai/surface/issues/17)) ([#140](https://github.com/kontourai/surface/issues/140)) ([ff7aff5](https://github.com/kontourai/surface/commit/ff7aff591471c744de969afbeef42de9f09f0e9d))

## [2.6.0](https://github.com/kontourai/surface/compare/v2.5.0...v2.6.0) (2026-07-12)


### Features

* **console:** add Claim Detail Projection; render detail sheet from projected fields ([#4](https://github.com/kontourai/surface/issues/4)) ([#138](https://github.com/kontourai/surface/issues/138)) ([e10cfd8](https://github.com/kontourai/surface/commit/e10cfd8c44193d719870a7c309a15dc3787e77b8))
* **evaluation:** centralize claim evidence/policy satisfaction facts ([#1](https://github.com/kontourai/surface/issues/1)) ([#136](https://github.com/kontourai/surface/issues/136)) ([880a7da](https://github.com/kontourai/surface/commit/880a7da6429900f489afb16d202849702fa62dbb))


### Refactoring

* **console:** extract SurfaceConsoleRuntime from the HTTP server ([#2](https://github.com/kontourai/surface/issues/2)) ([#139](https://github.com/kontourai/surface/issues/139)) ([df89652](https://github.com/kontourai/surface/commit/df89652767861cb22d99bee8c21d2004da660c60))

## [2.5.0](https://github.com/kontourai/surface/compare/v2.4.0...v2.5.0) (2026-07-12)


### Features

* **derivation:** optional sensitivity range on DerivationEdge ([#24](https://github.com/kontourai/surface/issues/24)) ([#135](https://github.com/kontourai/surface/issues/135)) ([ca782fe](https://github.com/kontourai/surface/commit/ca782fe2df53b518632465a5929ff485d224dd88))


### Documentation

* gate-filtered learning principle — learners consume only verified claims ([#121](https://github.com/kontourai/surface/issues/121)) ([#131](https://github.com/kontourai/surface/issues/131)) ([54fbd0e](https://github.com/kontourai/surface/commit/54fbd0ed72913bb546e22ed3b1b0d5d7d0d5f9cc))
* **status:** document `revoked`, the 9th trust status, + conformance case ([#134](https://github.com/kontourai/surface/issues/134)) ([a63f5cc](https://github.com/kontourai/surface/commit/a63f5cc2d641da5a0fbd77229b7ad82eea5d7d28))


### Refactoring

* **validate:** extract per-record shape validators ([#3](https://github.com/kontourai/surface/issues/3)) ([#133](https://github.com/kontourai/surface/issues/133)) ([d24e8df](https://github.com/kontourai/surface/commit/d24e8df5b20d6b052000dec2824d10c5db0de511))

## [2.4.0](https://github.com/kontourai/surface/compare/v2.3.0...v2.4.0) (2026-07-10)


### Features

* **schema:** validate waiver-validity report fields against Hachure extension schema ([#128](https://github.com/kontourai/surface/issues/128)) ([#130](https://github.com/kontourai/surface/issues/130)) ([33579de](https://github.com/kontourai/surface/commit/33579ded2db8cc3f7844b3c94b85c0e3962d90f4))
* **waiver:** derive and expose canonical accepted-gap waiver validity ([#123](https://github.com/kontourai/surface/issues/123)) ([#126](https://github.com/kontourai/surface/issues/126)) ([1f42353](https://github.com/kontourai/surface/commit/1f42353d0adc7744c42d054623b37807fc36c388))


### Fixes

* **trust-snapshot:** prototype-safe evidenceRequirementsByClaimId map ([#127](https://github.com/kontourai/surface/issues/127)) ([#129](https://github.com/kontourai/surface/issues/129)) ([611bc6b](https://github.com/kontourai/surface/commit/611bc6b0e42a529ce13743826556c9b81a9c7a7e))


### Documentation

* **language:** derived-deterministically pass; align claims with actual kernel behavior ([#124](https://github.com/kontourai/surface/issues/124)) ([79993aa](https://github.com/kontourai/surface/commit/79993aa1da70574b2d404c20490772d4376c9e87))

## [2.3.0](https://github.com/kontourai/surface/compare/v2.2.0...v2.3.0) (2026-07-04)


### Features

* add claim-subject identity matching ([#119](https://github.com/kontourai/surface/issues/119)) ([91c5796](https://github.com/kontourai/surface/commit/91c5796a597e9f1c456f214333530b78e2470310))
* ClaimStore storage-adapter seam ([#118](https://github.com/kontourai/surface/issues/118)) ([2e6dd2b](https://github.com/kontourai/surface/commit/2e6dd2b5e518260bc575a25560ebe99b8abb535e))

## [2.2.0](https://github.com/kontourai/surface/compare/v2.1.2...v2.2.0) (2026-07-03)


### Features

* **validate:** hachure 0.10.1 — accept schemaVersion 6, round-trip the proof block ([#116](https://github.com/kontourai/surface/issues/116)) ([1ca7857](https://github.com/kontourai/surface/commit/1ca7857e971fd4898480281b97b0651d3189f7d3))

## [2.1.2](https://github.com/kontourai/surface/compare/v2.1.1...v2.1.2) (2026-07-03)


### Fixes

* **settings:** point utteranceCheck bundlePath at gitignored runtime dir ([#113](https://github.com/kontourai/surface/issues/113)) ([b09ffb3](https://github.com/kontourai/surface/commit/b09ffb38e8cf0ac669883522412b58b603de5ee3))

## [2.1.1](https://github.com/kontourai/surface/compare/v2.1.0...v2.1.1) (2026-07-02)


### Fixes

* console --input notice, ?run= sanitization, stray .kontour fixtures, store.ts non-mutating shim ([#111](https://github.com/kontourai/surface/issues/111)) ([8bee094](https://github.com/kontourai/surface/commit/8bee094fae2d7be75a9b044ab95191fb01b8d0e0))

## [2.1.0](https://github.com/kontourai/surface/compare/v2.0.0...v2.1.0) (2026-07-02)


### Features

* console multi-producer merge view (repeatable --input) ([#106](https://github.com/kontourai/surface/issues/106)) ([ac52eed](https://github.com/kontourai/surface/commit/ac52eed4af8ef4d29cc0a14066a92cd7ee976409))

## [2.0.0](https://github.com/kontourai/surface/compare/v1.3.1...v2.0.0) (2026-07-02)


### ⚠ BREAKING CHANGES

* Claim.surface is renamed to Claim.facet across the schema, validation, merge, and store layers to match hachure spec 0.9.0. schemaVersion now accepts 5. producerId is optional. SurfaceTrustCoverage is renamed to FacetTrustCoverage (SurfaceTrustCoverage kept as a deprecated alias export). merge.ts normalizes facet/surface at the API boundary so callers only ever see facet on the way out.

### Features

* **merge:** order-independent multi-producer merge + producerId; execute hachure 0.7.0 conformance ([#103](https://github.com/kontourai/surface/issues/103)) ([1d2b490](https://github.com/kontourai/surface/commit/1d2b490af0ab620baddd042973ad2eb7caa97246))
* rename Claim.surface to facet (hachure 0.9.0 parity, schemaVersion 5) ([#105](https://github.com/kontourai/surface/issues/105)) ([9f2a67f](https://github.com/kontourai/surface/commit/9f2a67f29913633b711b2316b7b15067e9fdee89))


### Refactoring

* decompose trust-snapshot; single-source status taxonomy ([#101](https://github.com/kontourai/surface/issues/101)) ([7da006d](https://github.com/kontourai/surface/commit/7da006d2ee1e4bc370f145fde295866df0e9e581))

## [1.3.1](https://github.com/kontourai/surface/compare/v1.3.0...v1.3.1) (2026-06-29)


### Fixes

* **surface:** escape canonical key segments; accept sub-second/offset timestamps ([#97](https://github.com/kontourai/surface/issues/97)) ([38934b4](https://github.com/kontourai/surface/commit/38934b438d035b38c6e1e3b1eaa752788bbc0aad))
* **surface:** generate schemas/ from hachure + schema-parity test (ops[#9](https://github.com/kontourai/surface/issues/9)) ([#100](https://github.com/kontourai/surface/issues/100)) ([ebac158](https://github.com/kontourai/surface/commit/ebac15801d775e554f384adb6a8838dfdbf87451))

## [1.3.0](https://github.com/kontourai/surface/compare/v1.2.1...v1.3.0) (2026-06-24)


### Features

* multi-producer trust-bundle merge (WS1 connective tissue) ([#91](https://github.com/kontourai/surface/issues/91)) ([4bf2012](https://github.com/kontourai/surface/commit/4bf2012dfc3adc878cc0c32f1ce127ee83c1b724))

## [1.2.1](https://github.com/kontourai/surface/compare/v1.2.0...v1.2.1) (2026-06-17)


### Fixes

* bump hachure to 0.5.1 so release signing passes ([#89](https://github.com/kontourai/surface/issues/89)) ([d7688f7](https://github.com/kontourai/surface/commit/d7688f75980b5fb6ffd9b91f1a67a2b94df45ddd))

## [1.2.0](https://github.com/kontourai/surface/compare/v1.1.0...v1.2.0) (2026-06-17)


### Features

* time-aware trust derivation, checkpoints & freshness events ([#87](https://github.com/kontourai/surface/issues/87)) ([0dc1c76](https://github.com/kontourai/surface/commit/0dc1c7666c9e4a9e23ad2acba69133cfbc1566e1))

## [1.1.0](https://github.com/kontourai/surface/compare/v1.0.1...v1.1.0) (2026-06-17)


### Features

* **mcp:** serve the trust panel as a declared MCP Apps (SEP-1865) resource ([#85](https://github.com/kontourai/surface/issues/85)) ([7cc28f8](https://github.com/kontourai/surface/commit/7cc28f836a46edd2cf650aa8bd7f9e996b4ebf2f))
* migrate design system to @kontourai/ui@^1.1.0 and adopt Surface product mark ([#82](https://github.com/kontourai/surface/issues/82)) ([d113c39](https://github.com/kontourai/surface/commit/d113c3920d9624afa16c58914c9461560c922dea))

## [1.0.1](https://github.com/kontourai/surface/compare/v1.0.0...v1.0.1) (2026-06-15)


### Fixes

* **validate:** accept Evidence.execution; emit-validate round-trip gate in release bundle ([#80](https://github.com/kontourai/surface/issues/80)) ([2042b58](https://github.com/kontourai/surface/commit/2042b58a8d30aedbe5fe1a3234cec943006ef34f))

## [1.0.0](https://github.com/kontourai/surface/compare/v0.14.0...v1.0.0) (2026-06-12)


### ⚠ BREAKING CHANGES

* require Node >= 22; verify on current LTS (22, 24) ([#78](https://github.com/kontourai/surface/issues/78))

### Features

* require Node &gt;= 22; verify on current LTS (22, 24) ([#78](https://github.com/kontourai/surface/issues/78)) ([b32d2d1](https://github.com/kontourai/surface/commit/b32d2d1f3459cce8b200eb23d4a6c7b59e9937e2))

## [0.14.0](https://github.com/kontourai/surface/compare/v0.13.0...v0.14.0) (2026-06-12)


### Features

* **console:** UX polish, theming toggle, live read-model refresh ([#76](https://github.com/kontourai/surface/issues/76)) ([699327f](https://github.com/kontourai/surface/commit/699327f0dfff7f074fe35a572539e0b3883c3945))

## [0.13.0](https://github.com/kontourai/surface/compare/v0.12.2...v0.13.0) (2026-06-12)


### Features

* **trust-panel:** heading attribute; default heading matches component name ([#74](https://github.com/kontourai/surface/issues/74)) ([24efdd3](https://github.com/kontourai/surface/commit/24efdd39713def69a2260ab86f30d93d37e85929))

## [0.12.2](https://github.com/kontourai/surface/compare/v0.12.1...v0.12.2) (2026-06-12)


### Fixes

* **ci:** author release PRs via kontour-release-bot app token ([25c753e](https://github.com/kontourai/surface/commit/25c753e894d94a40a8c12246b45319509eebbe47))

## [0.12.1](https://github.com/kontourai/surface/compare/v0.12.0...v0.12.1) (2026-06-12)


### Fixes

* **mcp-ui:** escape script-closing sequences in inlined trust panel module ([#71](https://github.com/kontourai/surface/issues/71)) ([f2e24bc](https://github.com/kontourai/surface/commit/f2e24bc27d962d54efcca2a9baf76ad3b3b3cee1))

## [0.12.0](https://github.com/kontourai/surface/compare/v0.11.0...v0.12.0) (2026-06-12)


### Features

* active-authority and distinct-actor corroboration predicates in derivation rules ([#69](https://github.com/kontourai/surface/issues/69)) ([b8295f9](https://github.com/kontourai/surface/commit/b8295f939be35ed88fbb75b5e47eaf74d4715f91))


### Fixes

* sign raw statement bytes once (cosign-verifiable DSSE); verify in pipeline ([#70](https://github.com/kontourai/surface/issues/70)) ([43b1718](https://github.com/kontourai/surface/commit/43b1718cdbee16b27658a17b55f77c63a0cbe5dd))


### Documentation

* ADR 0004 channel roster amendment (media-attested actions) ([#67](https://github.com/kontourai/surface/issues/67)) ([a648b4a](https://github.com/kontourai/surface/commit/a648b4a1fc7d3f24b6263d99c774ff85b0e528f8))

## [0.11.0](https://github.com/kontourai/surface/compare/v0.10.0...v0.11.0) (2026-06-12)


### Features

* **mcp:** embedded MCP UI trust panel resources in tool results ([#66](https://github.com/kontourai/surface/issues/66)) ([127c364](https://github.com/kontourai/surface/commit/127c36466aee2cfa4514e18cf42e4d91efcdc215))
* rule composition (ruleRef) and freshness-window predicates in derivation rules ([#65](https://github.com/kontourai/surface/issues/65)) ([a4ebdb9](https://github.com/kontourai/surface/commit/a4ebdb978e26bfda1b19ff6b08c05c0f28763c2e))
* sigstore keyless signing of release trust bundles ([#63](https://github.com/kontourai/surface/issues/63)) ([da6a423](https://github.com/kontourai/surface/commit/da6a4233c416876b49eabbb9de5c68d2b2deb264))
