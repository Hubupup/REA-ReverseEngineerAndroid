# Supported targets and requirements

REA:Reverse Engineer Android requires Node.js 22.x (>=22.23.4), 24.x
(>=24.22.1), or 26.12.1+, plus npm. The table lists what this fork returns for
each target and which tools or host it requires.

## Public targets

| Target                | What REA:Reverse Engineer Android returns                                                                                                 | Requirements and guide                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Android APKs          | Package identity, SDK and permission declarations, manifest components, classes, methods, references, JNI bindings, and decompiled output | Headless JADX MCP JAR 0.8.0 and a full JDK 17 or newer; [Android guide](../android-analysis.md) |
| APK signatures        | v1/v2/v3/v3.1 signers, certificate fingerprints, key rotation, source stamp, and content-digest self-consistency                          | Built-in static inspection; [APK signature guide](../apk-signature.md)                          |
| Android devices       | Devices, packages, processes, logs, files, screenshots, bugreports, app lifecycle, and explicit package/file mutations                    | Caller-supplied `adb`; [ADB guide](../adb-device-analysis.md)                                   |
| Android resources     | Decoded manifest, resource metadata, locale string tables, package version facts, and bounded decode coverage                             | Caller-supplied Apktool 2.7.0 or newer; [Apktool guide](../apktool-resource-analysis.md)        |
| Flutter apps          | Dart snapshot hashes, per-ABI library digests, engine build provenance, and supported AOT snapshot details                                | Built-in APK parsing; [Flutter guide](../flutter-analysis.md)                                   |
| JEB projects          | Engine-backed project units, artifact digests, and type or method pseudo-code                                                             | A caller-started JEB client selected with `REA_JEB_MCP_URL`; [JEB guide](../jeb-analysis.md)    |
| Android runtime       | Frida device/process discovery, caller-authored scripts, messages, session state, and cleanup                                             | Caller-supplied Frida and an Android target; [Frida guide](../frida-instrumentation.md)         |
| Native libraries      | ELF metadata, exports, pseudocode, assembly, callers, callees, references, CFG context, and function dossiers                             | Ghidra or IDA; [native investigation](../native-investigation.md)                               |
| APK archive inventory | APK member inventory, digests, integrity observations, extraction, and Android application graph projection                               | Built-in archive inspection                                                                     |

## Android support analysis

These areas support Android workflows, tests, documentation, and fixtures. They
do not add a public MCP family or CLI command by themselves.

| Area                     | What it supports                                                                         | Guide                                                              |
| ------------------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| System images            | boot/vendor_boot/init_boot/recovery, DTB/DTBO, sparse images, super partitions, AVB, OTA | [System images](../android-system-images.md)                       |
| Android boot images      | boot and vendor_boot header facts                                                        | [Android boot images](../android-boot-image.md)                    |
| Android DTBO images      | DTBO partition images                                                                    | [Android DTBO](../android-dtbo.md)                                 |
| OTA payloads             | Android A/B OTA payload inventories                                                      | [OTA payloads](../guides/firmware/android-ota-payload.md)          |
| AVB/vbmeta images        | Android Verified Boot vbmeta images                                                      | [vbmeta images](../guides/firmware/android-vbmeta.md)              |
| Sparse images            | Android sparse partition images                                                          | [Sparse images](../guides/firmware/android-sparse-image.md)        |
| SQLite databases         | Android application data snapshots                                                       | [SQLite databases](../sqlite-databases.md)                         |
| Packet captures          | Saved network traffic from an Android app or device                                      | [Packet captures](../packet-captures.md)                           |
| Packet summaries         | Endpoints, DNS, TLS SNI, protocol distribution and HTTP requests                         | [PCAP summaries](../pcap-analysis.md)                              |
| Process capture          | Runtime evidence from a selected process                                                 | [Process capture](../process-capture.md)                           |
| Recorded crashes         | Crash triage for Android processes                                                       | [Recorded crashes](../guides/native/recorded-crashes.md)           |
| Signal recordings        | Recorded logic signals                                                                   | [Signal recordings](../signal-recordings.md)                       |
| Devicetree               | Flattened devicetree inspection                                                          | [Devicetree](../devicetree.md)                                     |
| Kernel modules           | Linux kernel modules from an Android system image                                        | [Kernel modules](../kernel-modules.md)                             |
| Kernel build config      | Linux kernel build configuration                                                         | [Kernel build config](../guides/native/kernel-build-config.md)     |
| Raw binary               | Headerless raw-binary analysis through Ghidra                                            | [Raw binary](../raw-binary.md)                                     |
| Cross-language libraries | Unity, Godot, React Native, Hermes, Go, Rust and Python Android artifacts                | [Cross-language libraries](../android-cross-language-libraries.md) |
| UnityFS archives         | Unity AssetBundle inventory and extraction                                               | [UnityFS](../unityfs.md)                                           |
| Maven/Gradle metadata    | Maven POM and Gradle module metadata                                                     | [Maven and Gradle](../maven-gradle-metadata.md)                    |

## Native binary diagnostics

Built-in static readers support Android native libraries and the formats they
carry. These are not separate public targets.

| Reader              | What it returns                                                       | Guide                                                      |
| ------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| ELF notes           | PT_NOTE/SHT_NOTE owners, types, and supported note metadata           | [ELF notes](../elf-notes.md)                               |
| ELF dependencies    | DT_NEEDED, SONAME, RPATH/RUNPATH, GNU versions, and undefined imports | [ELF dependencies](../elf-dependencies.md)                 |
| ELF debug link      | Separate debug file identity                                          | [ELF debug link](../guides/native/elf-debug-link.md)       |
| ELF unwind ranges   | Unwind function ranges                                                | [ELF unwind ranges](../guides/native/elf-unwind-ranges.md) |
| DWARF compile units | Compile-unit name, directory, producer, language, and dwo_name        | [DWARF units](../guides/native/dwarf-units.md)             |
| Binary hardening    | PIE, NX, RELRO, CFG and related header flags                          | [Binary hardening](../binary-hardening.md)                 |
| Native exports      | PE/ELF export tables                                                  | `inspect_native_exports`                                   |
| Binary layout       | Sections, segments, symbols and relocations                           | `inspect_binary_layout`                                    |
| Byte entropy        | Entropy distribution                                                  | `inspect_byte_entropy`                                     |
| Function matching   | Native function matching across builds                                | [Function matching](../native-function-matching.md)        |

## Choosing a deep analysis provider

Native analysis uses Ghidra or IDA. Provider selection is explicit; there is no
automatic fallback between engines. See the
[Ghidra provider guide](../ghidra-provider.md), the
[IDA guide](../ida-provider.md), and
[experimental Windows Ghidra support](../windows-ghidra-p0.md).

Ghidra also supports [MIPS ELF analysis](../ghidra-mips.md),
[RISC-V ELF analysis](../ghidra-riscv.md), and
[headerless raw-binary analysis](../raw-binary.md).

For large binaries, raise the provider's startup deadline with
`REA_GHIDRA_STARTUP_TIMEOUT_MS`. For provider selection, see the
[CLI guide](../cli.md#choose-a-provider).

## Provider ownership

JADX, JDK, ADB, Apktool, Ghidra, IDA, JEB, and Frida remain caller-supplied.
REA:Reverse Engineer Android does not install or upgrade any of them.
