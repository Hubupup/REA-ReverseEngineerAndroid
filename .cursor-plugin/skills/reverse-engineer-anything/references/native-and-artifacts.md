# Non-Android compatibility reference

This reference is intentionally outside the Android-only public surface. Use
[Android applications](android-applications.md) for supported APK, device,
Flutter, JEB, Frida, and native `.so` workflows.

Headerless regions extracted from an Android image stay Android support analysis.
Select `architecture_variant` (`armv6-m`, `armv7-m`, `armv7e-m`, `armv8-m.base`,
`armv8-m.main`, `armv8.1-m.main`) with Ghidra, and keep the load address an
explicit caller input; see `docs/raw-binary.md`.
