<div align="center">

[English](../../README.md) · **简体中文** · [繁體中文](README_zh-TW.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Português (Brasil)](README_pt-BR.md) · [Español](README_es.md) · [한국어](README_ko.md) · [日本語](README_ja.md)

# REA:Reverse Engineer Android

### 一个面向 Android 应用逆向工程分析的 MCP。

**检查 APK，沿功能追踪到原生代码，并保留支撑每项结论的证据。**

[![MCP 工具目录](https://img.shields.io/badge/MCP-117_Android_tools-5c4ee5?style=flat-square)](#tool-catalog)
[![Node.js 要求](https://img.shields.io/badge/Node.js-24.22.1-339933?style=flat-square&logo=nodedotjs&logoColor=white)](#requirements)
[![Featured in Awesome REA](https://img.shields.io/badge/Featured%20in-Awesome%20REA-f0b429)](https://github.com/AIshihzong/awesome-reverse-engineer-anything)
[![MIT 许可证](https://img.shields.io/badge/license-MIT-f4c430?style=flat-square)](../../LICENSE)

[快速开始](#quick-start) · [工作原理](#how-it-works) · [可分析内容](#what-you-can-analyze) · [提供方配置](#deep-analysis-providers) · [智能体设置](#set-up-your-agent) · [常见问题](#faq) · [文档](#documentation)

<code>node scripts/rea.mjs setup</code>

</div>

> [!IMPORTANT]
> 本仓库是 [morluto/rea](https://github.com/morluto/rea) 的 Android 专用硬分叉，
> 基于 REA 7.0.0。它设计为从当前本地源码检出构建和运行，
> 不从公共 `rea-agents` npm 包更新。

[morluto/rea](https://github.com/morluto/rea) 项目的说明通常也适用本项目，
您可以访问 [https://rea.tools/zh-CN/](https://rea.tools/zh-CN/) 阅读使用说明。

---

REA:Reverse Engineer Android 将智能体连接到本地工具，用于检查 Android
APK、设备状态、运行时行为、资源和原生库。相同工作流可通过 MCP 服务和终端使用。

本项目保留 `rea`、`rea-agents` 和 `reverse-engineer-anything` 标识以兼容现有安装。
随附 skill、服务指令、CLI 命令和 MCP 目录均为 Android-only。

分析在本机运行，结果保留对应的 Evidence、提供方身份、覆盖范围、限制和未知项。

<a id="quick-start"></a>

## 快速开始

<a id="requirements"></a>

### 要求

REA:Reverse Engineer Android 使用 [.nvmrc](../../.nvmrc) 固定的 Node.js 版本。
安装项目依赖：

```sh
npm ci
```

Node.js 需要 22.x（22.23.4 及以上）、24.x（24.22.1 及以上）或 26.12.1 及以上，
npm 随 Node.js 一起安装。先确认版本：

```sh
node -v
npm -v
```

如果 `node -v` 显示的版本更旧，或提示找不到命令，请先安装 Node.js 24 LTS。

在 Windows PowerShell 上，如果运行 npm 命令时提示“此系统上禁止运行脚本”，
改用 `npm.cmd`，例如 `npm.cmd ci`。

静态 APK 分析还需要完整的 JDK 17 或更高版本，以及调用方提供的
`jadx-headless-mcp-0.8.0-all.jar`。用 `REA_JADX_MCP_JAR` 选择 JAR，
必要时用 `JAVA_HOME` 选择 Java。

设备工作流需要调用方提供的 `adb`。可用 `REA_ADB_PATH` 指定，
或将 `adb` 放入 `PATH`。

资源解码需要 Apktool 2.7.0 或更高版本。可用 `REA_APKTOOL_COMMAND` 指定，
或将 `apktool` 放入 `PATH`。

原生库分析使用已有的 Ghidra 或 IDA。JEB 和 Frida 由调用方提供，
分别用于更深层的引擎分析和运行时分析。

REA:Reverse Engineer Android 不会安装或升级 Java、JADX、ADB、Apktool、
Ghidra、IDA、JEB 或 Frida。

### 构建本地运行时

```sh
npm run build:cached
node scripts/rea.mjs --help
```

Windows 上的 JADX 和 Ghidra 工作流使用 `native/windows/build/` 下的
Windows x64 原生控件。源码检出可从同一 `rea-agents@7.0.0` tarball 恢复匹配文件，
参见 [Windows 原生说明](../../native/windows/README.md)。

### 设置智能体

```sh
node scripts/rea.mjs setup
```

选择要使用的智能体，检查计划变更并批准。设置流程会添加本地
REA:Reverse Engineer Android 服务、安装 Android-only skill，
并在写入前备份已有配置。完成后重启智能体。

本地启动器是 `scripts/rea.mjs`。客户端需要显式命令时，使用该脚本的绝对路径，
并使用构建此源码检出时的同一 Node.js 运行时。

可配置的客户端及其 setup ID 见[支持的智能体](../installation.md#supported-agents)。
指定单个客户端时，把对应 ID 传给 `--client`：

```sh
node scripts/rea.mjs setup --client codex
```

在 REA 的客户端列表中，这台电脑上找到的客户端已默认选中。用方向键移动，
用空格键选中或取消选中，按 Enter 继续。如果没有选中任何客户端，
就没有助手能使用 REA。

### 检查连接

设置完成后重启客户端。桌面应用（Claude Desktop、Cursor、Windsurf、VS Code）
需要完全退出后再打开，只关窗口不够；终端助手（Claude Code、Codex、Gemini CLI）
退出当前会话再启动一次。

在终端中检查连接，把 `codex` 换成你的客户端 setup ID：

```sh
node scripts/rea.mjs doctor --client codex --json
```

检查通过时会显示 `"healthy": true`。用编辑器时，还需要在 MCP 设置中启用 REA，
并在助手聊天中允许使用它的工具。

### 向智能体提问

```text
检查这个 APK，解释登录流程如何工作，并展示证据。
需要时继续追踪到原生库。
```

把示例替换为你的目标 APK 和想了解的行为。

### 使用终端

```sh
node scripts/rea.mjs inspect-android-package /absolute/path/application.apk
node scripts/rea.mjs search-android-classes /absolute/path/application.apk MainActivity
node scripts/rea.mjs inspect-android-class /absolute/path/application.apk com.example.MainActivity
node scripts/rea.mjs inspect-android-method /absolute/path/application.apk com.example.MainActivity onCreate
node scripts/rea.mjs trace-android-references /absolute/path/application.apk com.example.MainActivity
```

除非使用 MCP 会话，每条命令都是隔离的。完整 Evidence 随结果返回。

<a id="how-it-works"></a>

## 工作原理

智能体通过 MCP 调用 REA:Reverse Engineer Android，你也可以通过 CLI 使用相同工作流。
它会检查选定的 APK 或设备，追踪相关类、方法、资源、引用和原生代码，
并返回带 Evidence 的发现。

![REA:Reverse Engineer Android 调查流程：智能体询问本地目标，服务检查并追踪目标，智能体使用返回的 Evidence 解释或实现功能。](../../website/public/assets/figures/rea-investigation-flow.svg)

逆向工程就是通过检查程序本身来了解软件如何工作。有了 REA:Reverse Engineer
Android，你的助手可以追踪代码、解释一个功能，并帮你重新实现它。整个过程分三步：

1. **问一个具体功能**：给助手一个程序或设备，再提一个问题，例如登录流程如何工作、
   某个校验码如何生成。
2. **检查程序**：REA:Reverse Engineer Android 帮助助手读取实际的类、方法、资源和
   原生代码，了解程序运行时的行为。
3. **理解它，再试着修改**：助手根据这些发现解释行为，或在你的项目里重新实现这个
   功能，并对照原版验证。

助手拿到的是指令、反编译代码、调用关系和未知项，而不是结论：它需要读懂指令、
追踪调用，再还原计算过程。你可以就同一段发现继续追问，例如“这些函数调用分别
做什么”“这个分支对应哪个运算符”。

静态分析不能证明运行时行为。运行时工具只作用于明确选择的设备、包、进程、
脚本和观察窗口。

<a id="tool-catalog"></a>

## 工具目录

默认 MCP 目录包含 **117 个 Android 工具**：

| Family        | 覆盖范围                                                              |
| ------------- | --------------------------------------------------------------------- |
| `android`     | APK 包、清单组件、类、方法、引用和 JNI 绑定                           |
| `apktool`     | Apktool 就绪检查和 Android 资源解码                                   |
| `artifact`    | APK/归档清单、受控提取和 APK 签名检查                                 |
| `flutter`     | Flutter 构建识别和 Dart AOT 检查                                      |
| `adb`         | 设备、包、文件、日志、进程、应用生命周期和显式设备修改                |
| `frida`       | 设备/进程发现、插桩脚本、会话和清理                                   |
| `jeb`         | JEB 客户端、项目、单元和反编译                                        |
| `native`      | ELF notes、原生导出、ELF 布局和字节熵                                 |
| `direct`      | Ghidra 和 IDA 无界面原生分析操作                                      |
| `enhanced`    | 函数 dossier、调用图、批量反编译和原生追踪工作流                      |
| `application` | Android 指引、分析视图/设置和 Android 应用图投影                      |
| `session`     | 二进制生命周期、Evidence bundle、比较、未知项和 Android/native 上下文 |

可用 `REA_MCP_TOOL_FAMILIES` 按工作流缩窄目录。无效或已移除的 family id
会阻止服务启动并返回当前 family 列表。

MCP 默认使用紧凑输入 schema。客户端需要完整字段说明和嵌套验证细节时，
设置 `REA_MCP_INPUT_SCHEMA_PROFILE=full`。两种 profile 都验证同一套服务端规范契约。

<a id="what-you-can-analyze"></a>

## 可以分析什么

| 目标           | 返回内容                                                                   | 要求和指南                                                                           |
| -------------- | -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Android APK    | 包身份、SDK/权限、清单组件、类、方法、引用、JNI 绑定和反编译输出           | JADX MCP JAR 0.8.0 和完整 JDK 17+；[Android 指南](../android-analysis.md)            |
| APK 签名       | v1/v2/v3/v3.1 签名者、证书指纹、密钥轮换、source stamp 和摘要自洽性        | 内置静态检查；[APK 签名指南](../apk-signature.md)                                    |
| Android 设备   | 设备、包、进程、日志、文件、截图、bugreport、生命周期和显式修改            | 调用方提供的 `adb`；[ADB 指南](../adb-device-analysis.md)                            |
| Android 资源   | 解码清单、资源元数据、语言字符串表、版本信息和覆盖范围                     | 调用方提供的 Apktool 2.7.0+；[Apktool 指南](../apktool-resource-analysis.md)         |
| Flutter 应用   | Dart 快照哈希、按 ABI 库摘要、引擎构建溯源和受支持 AOT 信息                | 内置 APK 解析；[Flutter 指南](../flutter-analysis.md)                                |
| JEB 项目       | 引擎项目单元、工件摘要和类型/方法伪代码                                    | 调用方启动的 JEB 客户端，通过 `REA_JEB_MCP_URL` 选择；[JEB 指南](../jeb-analysis.md) |
| Android 运行时 | Frida 设备/进程发现、脚本、消息、会话状态和清理                            | 调用方提供的 Frida 和 Android 目标；[Frida 指南](../frida-instrumentation.md)        |
| 原生库         | ELF 元数据、导出、伪代码、汇编、调用者、被调用者、引用、CFG 和函数 dossier | Ghidra 或 IDA；[原生分析](../native-investigation.md)                                |
| APK 归档清单   | APK 成员清单、摘要、完整性观察、提取和 Android 应用图投影                  | 内置归档检查                                                                         |

### Android 支撑分析

默认 Android 工具目录仍以上表为准。本仓库还记录了不会新增公开 MCP family 的
Android 支撑分析：

- [Android 系统镜像](../android-system-images.md)：boot/vendor_boot/init_boot/recovery、DTB/DTBO、sparse 镜像、super/dynamic 分区、AVB/vbmeta、OTA、A/B 槽位、kernel、SELinux 和 init。
- [SQLite 数据库](../sqlite-databases.md)、[数据包捕获](../packet-captures.md)、[进程捕获](../process-capture.md) 和 [崩溃记录](../recorded-crashes.md)：Android 应用数据、已保存的网络流量、运行时证据和崩溃归类。
- [Devicetree](../devicetree.md)、[kernel module](../kernel-modules.md)、[raw binary](../raw-binary.md)、[Ghidra MIPS](../ghidra-mips.md) 和 [Ghidra RISC-V](../ghidra-riscv.md)：Android 系统、启动链、设备和原生架构上下文。

### 跨语言 Android 产物

Android 应用可以包含 Java/Kotlin 和 Flutter 之外的原生与脚本产物。这些属于支撑分析，
不是新的 MCP family：

- Unity Android：`libunity.so`、`libil2cpp.so`、`assets/bin/Data`、`global-metadata.dat`、资源包和原生引擎结构。
- Godot Android：Godot 原生 `.so` 库、PCK/资源归档、压缩元数据和未解析资源。
- React Native：`libreactnativejni.so`、`libreactnative.so`、JavaScript bundle 和原生桥接候选项。
- Hermes：`libhermes.so`、Hermes 字节码、bundle 路径和版本事实。
- Go 和 Rust：带语言运行时元数据、符号、构建字符串以及 panic 或运行时表的 Android 原生 `.so` 库。
- Python：仅限 Android 分析辅助、fixture 和工具链支持；不再重新公开通用的打包 Python 目标。

原生 `.so` 分析仍由 Ghidra 或 IDA 执行。Unity、Godot、React Native 和 Hermes 提供
Android 上下文、APK 成员溯源和支撑关系；语言或引擎识别不能证明运行时加载或执行。
参见[跨语言 Android 库](../android-cross-language-libraries.md)和[原生分析](../native-investigation.md)。

Android-only 服务不会注册浏览器、Electron、独立 JavaScript、Apple、
HarmonyOS、桌面、固件、托管 .NET、RL 环境或其他非 Android family。
SQLite、已保存的数据包捕获、进程/崩溃证据、devicetree、raw binary、
kernel module 和旧版原生架构保留为 Android 支撑文档，不会新增公开 MCP family。

<a id="deep-analysis-providers"></a>

## 深度分析提供方

Android APK 代码通过 `src/android/` 使用调用方提供的无界面 JADX 引擎。
就绪检查会验证所选 JAR，但不能证明每个 APK 都能成功解码。

原生 `.so` 分析通过共享二进制会话使用 Ghidra 或 IDA：

```sh
node scripts/rea.mjs analyze /absolute/path/libexample.so \
  --provider-id ghidra

node scripts/rea.mjs decompile /absolute/path/libexample.so \
  --procedure Java_com_example_Native_run \
  --provider-id ghidra
```

运行 `node scripts/rea.mjs doctor --provider ghidra --json` 或 `--provider ida`
检查原生提供方，使用 `--provider jadx` 检查 Android APK 提供方配置。

Android-only 分支不会注册 Hopper 或 Kuna。

### 配置提供方

每个提供方都由调用方提供，REA:Reverse Engineer Android 只读取你配置的环境变量。

**Ghidra**：安装包含 Java 编译器的 64 位 JDK 25 或更新版本，以及 Ghidra 12.2。
解压发布归档包（不是 Source code），把包含 `ghidraRun` 或 `ghidraRun.bat` 的
文件夹的完整路径填入 `GHIDRA_INSTALL_DIR`，并把 JDK 路径填入 `JAVA_HOME`。
先确认 Java 与编译器：

```sh
java -XshowSettings:properties -version
javac -version
```

第一条命令会显示 `java.home`，把该文件夹用于 `JAVA_HOME`。在同一个终端会话中
设置路径后重新运行 setup，再重启助手：

```sh
export GHIDRA_INSTALL_DIR="/absolute/path/to/ghidra_12.2_PUBLIC"
export JAVA_HOME="/absolute/path/to/jdk-25"
```

Windows PowerShell 使用 `$env:GHIDRA_INSTALL_DIR = "C:/tools/ghidra_12.2_PUBLIC"`
和 `$env:JAVA_HOME = "C:/tools/jdk-25"`。

**IDA**：按 IDA 分析工具指南准备上游 MCP 注册配置，用文本编辑器把可用的连接
配置保存为 `ida-mcp.json`。Windows 记事本保存时选择“所有文件”，避免自动添加
`.txt`。如果使用提供 `idb_open`、`idb_list` 和 `idb_close` 的无界面 supervisor，
文件可以这样写：

```json
{
  "command": "idalib-mcp",
  "args": ["--stdio", "--max-workers", "1"],
  "mode": "headless"
}
```

然后设置环境变量并检查：

```sh
export REA_IDA_MCP_CONFIG="/absolute/path/to/ida-mcp.json"
export REA_ANALYSIS_PROVIDER="ida"
```

**JADX、ADB、Apktool、Frida、JEB**：分别用 `REA_JADX_MCP_JAR`、
`REA_ADB_PATH`、`REA_APKTOOL_COMMAND` 选择可执行文件或 JAR；JEB 用
`REA_JEB_MCP_URL` 选择调用方启动的客户端；Frida 使用调用方提供的 Frida 运行时。
Android 设备工作流需要 `adb`，资源解码需要 Apktool 2.7.0 或更新版本。

### 故障排查

**助手看不到 REA 工具**：配置后重启或重新连接客户端，用
`node scripts/rea.mjs doctor --client <setup-id> --json` 检查连接。使用编辑器时，
在 MCP 设置中启用 REA，并在助手聊天中允许使用它的工具。

**分析工具出现问题**：检查正在使用的分析工具，例如
`node scripts/rea.mjs doctor --provider ghidra --json`。报告会列出失败的检查和
建议的下一步。

**Windows、WSL 与含空格的路径**：Windows 客户端和分析工具使用 Windows PowerShell。
如果编程助手在 WSL 内运行，就在那个 Linux 环境中安装 Node.js 和 REA，并使用
Linux 路径。无界面分析工具与 REA 运行在同一主机上。在终端里，包含空格的路径
需要加引号。

### 静态 APK 检查

```sh
node scripts/rea.mjs inspect-android-package /absolute/path/application.apk
node scripts/rea.mjs inspect-android-jni-bindings /absolute/path/application.apk
node scripts/rea.mjs inspect-apk-signature /absolute/path/application.apk
node scripts/rea.mjs decode-android-resources /absolute/path/application.apk
node scripts/rea.mjs identify-flutter-build /absolute/path/application.apk
```

release 构建有 R8 或 ProGuard `mapping.txt` 时，向类或方法检查传入绝对路径：

```sh
node scripts/rea.mjs inspect-android-class /absolute/path/application.apk \
  a.b \
  --mapping-path /absolute/path/mapping.txt \
  --detail summary \
  --evidence_output /absolute/path/class-evidence.json
```

映射注解与观察到的 DEX 名称分开保留。
REA:Reverse Engineer Android 不会验证 mapping 是否属于该 APK 构建。

### 设备和运行时工作流

```sh
node scripts/rea.mjs list-adb-devices
node scripts/rea.mjs inspect-adb-device emulator-5554
node scripts/rea.mjs list-adb-packages emulator-5554
node scripts/rea.mjs pull-adb-package emulator-5554 com.example
node scripts/rea.mjs read-adb-logcat emulator-5554
node scripts/rea.mjs list-adb-processes emulator-5554
```

设备修改和执行工具必须显式调用：

```sh
node scripts/rea.mjs install-adb-package emulator-5554 /absolute/path/application.apk
node scripts/rea.mjs start-adb-app emulator-5554 com.example
node scripts/rea.mjs stop-adb-app emulator-5554 com.example
node scripts/rea.mjs uninstall-adb-package emulator-5554 com.example
```

Frida 操作使用同一显式目标模型：

```sh
node scripts/rea.mjs list-frida-devices
node scripts/rea.mjs list-frida-processes --device-id emulator-5554
node scripts/rea.mjs instrument-with-frida \
  --device-id emulator-5554 \
  --pid 1234 \
  --script-file /absolute/path/hook.js
```

Frida 脚本可以读取或修改目标内存和行为，并访问目标进程能力。
关闭 Frida 会话只会解除插桩，不会终止目标。

## Evidence 和限制

工具结果区分观察、推导、推断和未知项。Evidence 保留选定目标、提供方身份、
来源位置、覆盖范围、限制和稳定 Evidence ID。

静态分析不能建立运行时执行事实。类名、清单声明、原生导出和 JNI 表候选项
是 shipped artifact 的证据，不能证明 Android 在运行时加载了某一路径。
不完整解码、剥离符号、动态加载、反射、间接调用和未观察设备状态仍为未知。

用 `record_unknown` 保留重要未解问题。需要完整 Evidence 超出当前会话时，
使用 `export_evidence_bundle`。

<a id="set-up-your-agent"></a>

## 设置智能体

设置流程支持现有客户端适配器。注册指向此源码检出，安装的 skill 为 Android-only。

```sh
node scripts/rea.mjs setup
node scripts/rea.mjs doctor --client codex --json
node scripts/rea.mjs mcp
```

手动 stdio 注册时，使用绝对 Node.js 可执行文件和本检出的绝对
`scripts/rea.mjs` 路径：

```json
{
  "mcpServers": {
    "rea": {
      "command": "/absolute/path/to/node",
      "args": ["/absolute/path/to/rea-main/scripts/rea.mjs", "mcp"]
    }
  }
}
```

检查客户端配置格式，并保留无关设置和备份。

## 更新

此分支不从上游 npm 包更新。`rea update` 只报告 source-managed 状态，
不会替换 Android-only 运行时。

刷新检出：

```sh
npm ci
npm run build:cached
```

随后重新安装或重新连接客户端注册，使客户端使用新构建的运行时。

未来上游变更的选择规则见 [Android 分支维护](../fork-maintenance.md) 和
[upstream-sync.json](../../upstream-sync.json)。

<a id="faq"></a>

## 常见问题

<details>
<summary><strong>Unity、Godot、React Native、Hermes、Go 或 Rust 的提及会增加 MCP 工具吗？</strong></summary>

不会。它们是 Android 支撑分析记录。公开目录仍限于已记录的 Android family；
新增 family 或工具需要新的范围决定、契约、测试和提供方验证。
参见 [MCP 契约](../mcp-contracts.md#tool-families)。

</details>

<details>
<summary><strong>可以从本地源码检出运行吗？</strong></summary>

可以。运行 `npm run build:cached`，然后使用 `node scripts/rea.mjs`。
设置和手动注册可直接指向此检出。

</details>

<details>
<summary><strong>它会从 npm 更新吗？</strong></summary>

不会。`rea update` 是 source-managed，不会安装上游 REA 包。

</details>

<details>
<summary><strong>支持哪些原生引擎？</strong></summary>

Android 原生库使用 Ghidra 或 IDA。此分支不注册 Hopper 或 Kuna。

</details>

<details>
<summary><strong>REA:Reverse Engineer Android 会上传我的 APK 吗？</strong></summary>

分析在本机运行。智能体接收工具结果，其模型提供方受自身数据政策约束。

</details>

<a id="documentation"></a>

## 文档

- [Android content audit](../maintenance/android-content-audit.json): per-path restoration and deletion decisions.

- [支持的智能体](../installation.md#supported-agents)、[MCP 注册表](../installation.md#mcp-registry) 和 [生成目录](../mcp-contracts.md#generated-catalog)：设置入口和当前工具清单。

- [Android 支持分析](../android-system-images.md)、[跨语言库](../android-cross-language-libraries.md)、[SQLite 数据库](../sqlite-databases.md)、[数据包捕获](../packet-captures.md)、[进程捕获](../process-capture.md) 和 [崩溃记录](../recorded-crashes.md)：这些 Android 支撑内容不会新增公开 MCP family。

- [安装与设置](../installation.md)：客户端注册、就绪检查、更新和卸载。
- [CLI 与 Evidence](../cli.md)：命令、提供方选择、快照、导入/导出和退出状态。
- [MCP 契约](../mcp-contracts.md)和[智能体提示词](../mcp-prompts.md)。
- [Android APK 分析](../android-analysis.md)。
- [ADB 设备分析](../adb-device-analysis.md)。
- [Android 资源](../apktool-resource-analysis.md)。
- [APK 签名](../apk-signature.md)。
- [Flutter 分析](../flutter-analysis.md)。
- [JEB 分析](../jeb-analysis.md)。
- [Frida 插桩](../frida-instrumentation.md)。
- [原生分析](../native-investigation.md)。
- [测试](../testing.md)和[架构图](../architecture.mermaid)。

## 免责声明

负责任使用指引见 [DISCLAIMER.md](../../DISCLAIMER.md)。

REA:Reverse Engineer Android 用于合法的研究、教育、互操作性、软件保存，
以及分析你拥有或获准检查的软件。

调用方必须合法取得并遵守所使用引擎或工具（包括 IDA、JEB 等商业工具）的条款。
REA:Reverse Engineer Android 不提供工具许可、密钥或激活权利。

## 参与贡献

欢迎聚焦错误修复、文档改进、测试和 Android 专用工作流。

开发设置见 [CONTRIBUTING.md](../../CONTRIBUTING.md)，验证流程见
[测试指南](../testing.md)，依赖和所有权边界见[架构图](../architecture.mermaid)。

## 许可证

[MIT](../../LICENSE)

本分支编写的代码采用 MIT 许可。第三方内容保留各自许可和版权声明；
依赖清单和外部工具条款见[第三方声明](../../THIRD_PARTY_NOTICES.md)。
