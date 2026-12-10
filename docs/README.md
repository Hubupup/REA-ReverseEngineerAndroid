# Documentation directory

Find an installation step, investigation guide, or contributor reference by
task. The [REA website](https://rea.tools/) has worked examples and product
pages.

## Getting started

- [Installation and setup](installation.md)
- [Supported targets and requirements](reference/supported-targets.md)
- [Client configuration and troubleshooting](client-configuration.md)
- [CLI and Evidence](cli.md)
- [Guided MCP prompts and completion](mcp-prompts.md)
- [Roadmap](roadmap.md)

## Android applications

- [Static Android APK analysis](android-analysis.md)
- [Apktool resource decoding](apktool-resource-analysis.md)
- [ADB device inspection and acquisition](adb-device-analysis.md)
- [Flutter build identification](flutter-analysis.md)
- [APK signature schemes](apk-signature.md)
- [Android boot and vendor_boot images](android-boot-image.md)
- [Android DTBO partition images](android-dtbo.md)

## Android support analysis

These areas support Android workflows, tests, and fixtures. They do not add a
public MCP family or CLI command by themselves.

- [System images and boot chain](android-system-images.md)
- [Cross-language Android libraries](android-cross-language-libraries.md)
- [Android OTA update payloads](guides/firmware/android-ota-payload.md)
- [Android Verified Boot vbmeta images](guides/firmware/android-vbmeta.md)
- [Android sparse images](guides/firmware/android-sparse-image.md)
- [SQLite database snapshots](sqlite-databases.md)
- [Recorded packet capture inspection](packet-captures.md)
- [Packet capture summaries](pcap-analysis.md)
- [Process capture](process-capture.md)
- [Recorded crash evidence](guides/native/recorded-crashes.md)
- [Recorded signal inspection](signal-recordings.md)
- [Flattened devicetree inspection](devicetree.md)
- [Linux kernel modules](kernel-modules.md)
- [Linux kernel build config](guides/native/kernel-build-config.md)
- [Headerless raw-binary analysis with Ghidra](raw-binary.md)
- [UnityFS AssetBundle archives](unityfs.md)
- [Maven POM and Gradle module metadata](maven-gradle-metadata.md)

## Native binaries

- [Native binary investigation](native-investigation.md)
- [Match native functions across builds](native-function-matching.md)
- [Offline binary diagnostics](binary-diagnostics.md)
- [ELF note tables](elf-notes.md)
- [ELF dependency tables](elf-dependencies.md)
- [ELF separate debug files](guides/native/elf-debug-link.md)
- [ELF unwind function ranges](guides/native/elf-unwind-ranges.md)
- [DWARF compile units](guides/native/dwarf-units.md)
- [Binary hardening](binary-hardening.md)

## Provider setup and formats

- [Ghidra provider semantics](ghidra-provider.md)
- [MIPS ELF analysis through Ghidra](ghidra-mips.md)
- [RISC-V ELF analysis through Ghidra](ghidra-riscv.md)
- [Windows Ghidra P0](windows-ghidra-p0.md)
- [IDA provider](ida-provider.md)
- [JEB instrumentation and analysis](jeb-analysis.md)
- [Frida instrumentation](frida-instrumentation.md)

## Contracts and evidence

- [MCP runtime contracts](mcp-contracts.md)
- [Target failures](reference/target-failures.md)
- [Directory identity](reference/directory-identity.md)
- [Reconstruction obligation ledgers](reconstruction-obligation-ledgers.md)
- [Reconstruction coverage](reconstruction-coverage.md)
- [Settings and recovery](design/limits-and-recovery.md)
- [REA limit inventory](reference/rea-limit-inventory.md)

## Development and verification

- [Documentation ownership and authoring](development/documentation.md)
- [MCP tool design](tool-design.md)
- [Testing REA](testing.md)
- [Client and agent verification](client-verification.md)
- [Reconstruction readiness conformance](reconstruction-readiness.md)
- [Releasing REA](releasing.md)
- [Android fork maintenance](fork-maintenance.md)
- [Offline API contract inventory](api-contracts.md)
- [Measure MCP catalog costs in Codex](mcp-catalog-evaluation.md)
- [Static analysis in GitHub Actions](ci-analysis.md)
- [REA Android 7.0.0 release notes](releases/7.0.0-android.md)

## Verification records

- [Android JNI bindings](verification/android-jni-bindings-2026-10-27.md)
- [Android manifest components](verification/android-manifest-components-2026-10-24.md)
- [Android R8 mapping](verification/android-r8-mapping-2026-10-27.md)
- [APK signature](verification/apk-signature-2026-10-22.md)
- [CLI version report](verification/cli-version-report-2026-10-23.md)
- [Ghidra procedure timeout](verification/ghidra-procedure-timeout-2026-10-23.md)
- [Native decompile directory](verification/native-decompile-directory-2026-10-23.md)
- [Native function summary](verification/native-function-summary-2026-10-23.md)
- [Runtime analysis settings](verification/runtime-analysis-settings.md)
- [MCP integer allocation](verification/analysis-efficiency/mcp-integer-allocation.md)
- [MCP catalog in Codex](verification/mcp-catalog-codex-2026-11-05.md)
- [DWARF units](verification/dwarf-units-2026-10-31.md)
- [NTFS metadata](verification/ntfs-metadata-2026-11-11.md)
- [Release exposure](verification/release-exposure-2026-10-31.md)

<a id="machine-owned-documentation"></a>

## Generated files and release records

| Path                                      | Owner and update command                                                                                |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `public/product-catalog.json`             | Ignored contract projection; `npm run docs:generate`                                                    |
| `verification/managed-conformance-*.json` | Ignored managed conformance projections; `npm run evidence:generate`                                    |
| `error-contract.schema.json`              | Tracked schema from contracts; `npm run docs:error-schema`                                              |
| `user-visible-errors.csv`                 | Generated error code and category per domain and provider-owned error case; `npm run docs:error-schema` |
| `releases/<version>.contributions.json`   | Durable release contribution record; follow the [release guide](releasing.md)                           |

Regenerate catalogs and Evidence projections from their canonical source.
Release records preserve the exact commit messages and references for each
release. Guides share authored images in `assets/`.
