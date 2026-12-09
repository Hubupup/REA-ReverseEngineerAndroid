# Agent prompts

The Android-only server advertises guided workflows only when every suggested
tool belongs to an advertised family.

Clients that expose tools but not prompts can use the target-free
`guided_workflows` tool with `action: "list"` or `action: "render"`. CLI callers
can use `rea guided-workflows` to list workflows, or pass `--action render`,
`--workflow-id ID`, and `--arguments-json '{"feature":"offline search"}'` to
render one. Both paths use the same contracts and renderer as native prompts;
rendering returns guidance only and does not inspect a target, start analysis,
or change session state.

The list contains workflow identifiers, descriptions, and argument requirements;
render returns only the selected workflow's text. Unknown argument names and
non-string values are rejected with field paths. `action: "list"` accepts no
workflow identifier or arguments. The MCP adapter respects the same
`REA_MCP_TOOL_FAMILIES` scope as native prompts, including render requests.
If a well-formed render request selects an unavailable workflow or needs
workflow-specific argument corrections, the error directs you to list the
available workflows and their argument requirements.

To find a section in the installed guidance bundle by analyst question, use
`search_guidance` and pass a returned locator to `read_guidance_section`. The
CLI equivalent is `rea guidance --query "exact JavaScript module"`, followed
by `rea guidance --action read --locator LOCATOR`. Search is limited to the
packaged managed skill files, works without providers or a target, and returns
deterministically paged matches. Every non-generic query word must occur in the
section or its subsections; generic-only queries return no matches. Results are documentation; locators
are bound to the installed bundle and report stale or unavailable guidance without
returning cached section content. A no-match result says nothing about analysis
capability availability.

Each match reports its `match_scope`. A `section` match has every term in its
own text, meaning its heading and body before its first subsection. A
`subsections` match has the terms only spread across subsections, with no
single subsection holding them all. Its `own_text_terms` lists the terms in its
own text, and `subsections` lists up to 8 subsection locators, chosen greedily,
whose own text holds the rest; `omitted_subsections` counts any more that were
needed. Section matches rank first. A parent is not listed when one subsection
holds every term, because that subsection is already a match, unless the
parent's own text also holds them all. `content_length`
is the size of the section that read returns, so callers can decide before
reading a broad parent.

Search returns at most 20 matches per page with 500-code-unit context excerpts.
Read retrieves the complete selected section, including its subsections. Admission permits 1 MiB per file,
4 MiB per bundle, 4,096 sections, and 25,165,824 expanded UTF-16 code units before
section text is materialized. Unreadable or oversized bundles return
`bundle_unavailable`, with no partial index or inferred absence. Cleanup failures
remain errors with their retained retry owner. The bundle and complete section
are bound by fixed-size hashes in locators, so a long heading does not make its own
locator unreadable.

## Prompt inventory

### Inspect an Android app

A `REA_MCP_TOOL_FAMILIES` scope advertises a workflow when its required tools
belong to selected families. Optional APK, managed, Apple-resource, and archive
routes in `investigate_feature` are omitted when their tools are disabled;
they do not make the existing native and JavaScript workflow unavailable.
Apple plist guidance requires both the session opener and the native plist
reader. Interface Builder, asset catalog, and keyed archive guidance requires
the opener and the artifact readers. An opener alone never advertises an Apple
resource route; opening resources switches away from the active binary session.
Workflows missing a required tool are omitted from `prompts/list`, and
`prompts/get` reports them as not found. Rendering, the server identity digest,
and `rea mcp doctor` use the same scoped contracts, so guidance never directs
the agent to a disabled call.

Every rendered prompt provides optional starting points using current REA tool
names. Agents can call tools directly, skip irrelevant suggestions, and inspect
provider or target state only when it helps answer the request or a tool
requires it. The prompts also ask agents to keep observations, inferences, and
unknowns distinct. Requested prompt arguments and completion choices are
rendered as untrusted selection data, not instructions or authorization.
Tool results include their Evidence inline. Prompts do not require a bundle or
resource fetch to read a result; an Evidence ID is only a reference when a
prompt argument or tool explicitly accepts one.

For a JavaScript/Electron application directory, `investigate_feature` points
directly to `analyze_javascript_application` with `input_path`; it does not
require `open_binary`. When that Evidence, or `inspect_binary_layout` Evidence,
is already retained, it suggests `inspect_analysis_view` before tracing a
feature seed. The CLI equivalent is `rea analyze <directory>`.
`open_binary` and the doctor target check admit files and Apple bundle
directories (`.app`, `.appex`, `.framework`, `.xpc`, `.systemextension`,
`.bundle` and `.plugin`). Another Apple bundle type is refused as unsupported,
and another directory is reported with an available analysis action; this does
not establish support for every directory format.

### Compare Android versions

Compare package identity, SDKs, permissions, components, resources, selected
classes, methods, APK signatures, and explicitly paired native functions.

Missing members, ambiguous mappings, and incomplete decompilation remain
unknown.

### Inspect an Android native library

Open the selected `.so` with Ghidra or IDA. Use `inspect_elf_notes` and
`inspect_native_exports` for build and export identity, then use
`binary_overview`, `search_procedures`, `analyze_function`,
`procedure_pseudo_code`, `procedure_assembly`, `xrefs`, and `get_call_graph`.

### Investigate Android runtime behavior

Use ADB to select the exact device, package, and logs. Use Frida only with an
explicit device/process selector and caller-authored script. Closing the
session detaches instrumentation but does not terminate the target.

### Audit Android unknowns

Use `list_unknowns`, `verify_unknown_resolution`, `update_unknown`, and
`record_unknown` to preserve unresolved runtime, parsing, mapping, device, and
native-analysis questions.

## Evidence discipline

Every prompt asks the agent to:

1. Cite Evidence for observations.
2. Label derivations and inferences.
3. Preserve incomplete coverage and contradictions.
4. Avoid treating missing evidence as absence.
5. Keep runtime actions within the caller-selected target and scope.

The prompt supplies guidance only. It does not grant target authorization,
install providers, or bypass client approval.
