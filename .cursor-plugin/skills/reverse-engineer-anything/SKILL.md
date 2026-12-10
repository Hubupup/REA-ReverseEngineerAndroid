---
name: reverse-engineer-anything
description: Reverse engineer Android APKs, devices, resources, Flutter builds, JEB projects, Frida-instrumented processes, and native .so libraries with REA Android.
metadata:
  version: "63"
---

# REA Android

Use REA Android only for shipped Android artifacts and requested Android runtime
evidence. Do not use it for ordinary source-repository analysis.

## Connect

Use the connected server's actual `tools/list`; the default catalog is the
Android-only public surface. If registration, the runtime, or a provider is
missing, read [connection and recovery](references/connection-and-recovery.md).
Diagnose the exact blocker before retrying or restarting.
For an authorized source-free fallback, run `npx -y rea-agents@latest` from a
trusted directory outside the target project.

REA never installs or upgrades Java, JADX, ADB, Apktool, Ghidra, IDA, JEB, or
Frida. Android APK analysis requires a caller-supplied
`jadx-headless-mcp-0.8.0-all.jar` and a full JDK 17 or newer. Native analysis
requires the caller's selected Ghidra or IDA provider.

Start with the smallest useful inventory. Omit `detail` to let REA return
complete Evidence when it fits the 32 KiB agent budget, otherwise a retained
summary. Use `inspect_analysis_view` with `parent_evidence_id` to page retained
Evidence. Explicit `summary` requires CLI `--evidence_output`. Evidence must use
format 2; reject older records and recreate the observation instead of
reinterpreting them.

## Route The Target

- APK package, manifest, component, class, method, or JNI binding:
  `inspect_android_package`, then the focused Android tools. Search defaults to
  256 class names; continue with `offset`.
- APK resources and localized strings: `decode_android_resources`.
- APK signing identity: `inspect_apk_signature`.
- Flutter APK structure: `identify_flutter_build`, then `inspect_dart_aot`.
- Installed package or device behavior: `list_adb_devices`,
  `inspect_adb_device`, then `inspect_adb_package`.
- Runtime instrumentation: `list_frida_processes`, then an explicit Frida
  session and caller-authored script.
- JEB project: `inspect_jeb_client`, `open_jeb_project`, `list_jeb_units`,
  `decompile_jeb_item`.
- Native `.so`: `open_binary`, then `binary_overview`, `search_procedures`,
  `analyze_function`, `procedure_pseudo_code`, `procedure_assembly`, `xrefs`,
  and `get_call_graph` with the explicitly selected Ghidra or IDA provider.
- Archive or embedded artifact: `inspect_artifact`; extract only when
  materialized bytes are required.

For Android classes, choose an exact method overload before inspection. For
jni, preserve export/table ambiguity, slot provenance, partial scans, and
unknown runtime registration. With R8/ProGuard, pass the absolute `mapping_path`;
REA reports mapped, ambiguous, or unmapped symbols but does not prove the
mapping belongs to the APK.

## Runtime Authority

ADB install, uninstall, push, app start/stop, screen capture, log collection, and
Frida script execution are explicit effects. Keep the selected serial, package,
process, script, and observation window exact. Closing Frida detaches
instrumentation; it does not kill the target. A failed or interrupted cleanup
retains the owning resource and must be retried.

## Evidence Discipline

Distinguish observations from cited Evidence, derivations from validated
producer facts, inferences with confidence and alternatives, and unknowns caused
by missing execution, reflection, dynamic loading, obfuscation, incomplete
resource decoding, indirect calls, or limited provider coverage.

Never turn absence from incomplete evidence into proof of absence. Static
inspection does not establish runtime behavior. Provider pseudocode remains an
inference, not original source.

When a result is partial, preserve `partial_observation` and its delivery facts.
Callers handle `failure_kind`, `retry`, `target_integrity_mismatch`,
`input_conflict`, `host_io_failed`, and `artifact_changed` explicitly.

Use `record_unknown` for material unresolved questions. Use
`export_evidence_bundle` when complete records must survive session close; v1
bundles are refused.

## Finish

Explain findings in plain language with Evidence IDs, coverage, limitations, and
unresolved questions. Close an open binary session with `close_binary` and a
Frida session with `close_frida_session`.

- [Android applications](references/android-applications.md)
- [Connection and recovery](references/connection-and-recovery.md)
