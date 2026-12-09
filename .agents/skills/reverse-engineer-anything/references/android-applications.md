# Android applications

Use the connected server's advertised Android tools. A skill installation alone does not register MCP or install JADX, Java, ADB, Apktool, Ghidra, IDA, JEB, or Frida.

## Static APK

For JNI implementations, discover `inspect_android_jni_bindings`. Select raw
DEX class/method identities and optional descriptors, ABI or logical library
paths. Prefer `detail: "summary"`; complete Evidence remains retained and
`android-jni` views page declarations, libraries, candidates or binding rows
with exact fields. Global native-pair ambiguity survives class selection.
Preserve slot/relocation provenance and source coverage: matched means observed
candidate presence; partial scans do not establish uniqueness or absence.
This reads DEX/ELF bytes without loading the APK into the decompiler or executing
target code. Runtime registration and loading remain unknown. See the
[JNI guide](https://github.com/morluto/rea/blob/main/docs/guides/android/android-analysis.md#link-native-declarations-to-jni-candidates).

For an R8/ProGuard release build with its `mapping.txt`, pass the absolute
`mapping_path` to `inspect_android_class` or `inspect_android_method`. Prefer
`detail: "summary"` to receive normalized symbols or the selected body without
duplicate raw class metadata. Complete Evidence stays retained under the linked
parent ID and can be exported; CLI summary delivery requires `--evidence_output`.
Omitted or complete detail preserves the full inline response. Keep
selecting by observed names; the separate `mapping` block reports each symbol
as `mapped`, `ambiguous` or `unmapped` after checking DEX types and prototypes.
REA does not verify that the mapping belongs to the APK build.

The provider requires a separately supplied headless JADX MCP JAR 0.8.0 and
Java 17 or newer. `REA_JADX_MCP_JAR` selects the absolute JAR path; `JAVA_HOME`
can select Java. Use `rea doctor --provider jadx --json` to check the JADX
configuration and obtain remediation for missing prerequisites. Java and the
headless JADX MCP JAR remain caller-supplied; REA setup does not install or
configure them. Configuration readiness does not establish successful analysis
of a particular APK.

Use `inspect_android_jni_bindings` to link DEX `ACC_NATIVE` declarations to observed `Java_*` exports or `RegisterNatives` table candidates. Preserve library occurrence, ABI, slot, relocation, and coverage facts. A partial scan does not prove absence or uniqueness. Static binding candidates do not prove that Android loaded or registered the library.

Use `decode_android_resources` for resource tables, localized strings, and the decoded manifest. Use `inspect_apk_signature` for declared signing schemes, signers, certificate fingerprints, and content-digest self-consistency. This is identity and integrity evidence, not a trust verdict.

## Device And Runtime

Use `list_adb_devices` and `inspect_adb_device` to bind the exact serial and build. `list_adb_packages` and `pull_adb_package` inventory and acquire the base APK plus splits. `read_adb_logcat` returns a bounded log dump.

Mutation tools never run implicitly: `install_adb_package`, `uninstall_adb_package`, `push_adb_file`, `start_adb_app`, `start_adb_activity`, and `stop_adb_app`.

For dynamic instrumentation, select a device and process with `list_frida_processes`, start a session, load a caller-authored script, inspect `frida_session_status`, unload scripts, and close the session. Scripts can read or change memory and behavior and can access the target's capabilities.

## Native Libraries

Open the selected `.so` with `open_binary` and an explicit `provider_id` of `ghidra` or `ida`. Use `inspect_elf_notes` and `inspect_native_exports` for build and export identity. Use `binary_overview`, `search_procedures`, `search_strings`, `analyze_function`, `procedure_pseudo_code`, `procedure_assembly`, `xrefs`, `procedure_callers`, `procedure_callees`, and `get_call_graph` for focused analysis.

Indirect calls, unresolved JNI registration, stripped symbols, unavailable provider facets, and unobserved runtime behavior remain unknown.
