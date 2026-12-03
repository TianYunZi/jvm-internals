# Java 虚拟机原理图文书

以 Java 开发工具包（Java Development Kit，JDK）25 和 OpenJDK HotSpot 为基础，讲解 Java 虚拟机（Java Virtual Machine，JVM）从类文件、执行引擎到内存管理、线程与诊断的工作原理。全书包含 **8 篇、36 章、6 个附录**，正文、教学源码、机制图和观察证据按章节组织。

正式书稿采用超文本标记语言（Hypertext Markup Language，HTML），支持本地离线阅读。代码由 Shiki 生成静态高亮；机制图保留可编辑图源及本地显示文件。

## 开始阅读

在浏览器中打开 [全书目录](index.html)，即可阅读，无需编译源码或安装作者工具。迁移时复制整个项目目录并保持相对路径。外部规范和源码链接用于追溯，访问这些外部资料需要网络。

- 从头学习：[第 1 章：JVM 的职责与整体架构](chapters/ch01-architecture/chapter.html)。
- 先看样章：[第 4 章：类文件结构与信息表达](chapters/ch04-classfile/chapter.html)。
- 按目标学习：[附录 F：实验环境与阅读路线](appendices/f-environments/appendix.html#sec-f-3)，提供原理入门、源码进阶和故障分析三条路线。
- 查找术语、指令、命令和源码入口：[六个附录](index.html#appendices)。
- 查阅逐章复核、异常与内存记录、压力测试及 44 张火焰图：[核验报告与实测证据](index.html#reports)。

章内的 `sources.html` 用于阅读完整源码，`README.html` 用于阅读运行命令，`README.md` 是运行说明维护源。可编辑源码集中于 `code/chapters/`，模块目录名与书稿章节目录名一致。正式正文以 `chapter.html` 为维护源，附录以 `appendix.html` 为维护源。

## 全书内容

| 篇 | 章节 | 主题 |
| --- | --- | --- |
| [第一篇](index.html#part-1) | 1—3 | 从 Java 程序到虚拟机：整体架构、计算机基础、源码阅读与观察环境 |
| [第二篇](index.html#part-2) | 4—8 | 类文件、字节码验证、类加载、连接与初始化、类型元数据 |
| [第三篇](index.html#part-3) | 9—12 | 运行时内存、对象布局、分配与生命周期、本地内存 |
| [第四篇](index.html#part-4) | 13—18 | 解释执行、方法调用、动态调用、分层编译、优化与去优化 |
| [第五篇](index.html#part-5) | 19—24 | 垃圾收集基础、安全点与屏障、各类收集器及运行时协作 |
| [第六篇](index.html#part-6) | 25—29 | 内存模型、平台线程、监视器、虚拟线程、作用域值与结构化并发 |
| [第七篇](index.html#part-7) | 30—32 | 启动与退出、类数据共享、提前处理缓存、本地调用与外部内存 |
| [第八篇](index.html#part-8) | 33—36 | 可观测性、飞行记录器、故障定位与综合性能案例 |

附录 A—F 分别整理术语与英文缩写、类文件与字节码、参数与诊断命令、HotSpot 源码导航、版本演进、实验环境与阅读路线。

## 编译与运行示例

在 OpenIDEA 中打开 [`code/`](code/)，以 [`code/pom.xml`](code/pom.xml) 作为 Maven 工程入口，选择 JDK 25。既有观察使用 Homebrew OpenJDK `25.0.5.0.2`、Maven `3.10.0` 与 macOS AArch64。版本、发行版差异及锁定源码提交见[基线与约定](执行记录/基线与约定.md)。

先按[附录 F 的 Java 25 环境设置](appendices/f-environments/appendix.html#sec-f-java25)选择工具，并确认 `java -version` 和 `mvn -version` 都使用 25。首次动手可从[第 1 章贯穿程序](chapters/ch01-architecture/README.html#first-run)开始。

在项目根目录执行下列命令时，Maven 编译第 4 章及其所需模块。

```sh
mvn -f code/pom.xml --batch-mode --no-transfer-progress -pl :ch04-classfile -am compile
```

编译结果位于 `code/chapters/ch04-classfile/target/`。带日志、飞行记录或共享归档的练习会在所属章节的 `target/` 下创建新的运行目录。示例输入及运行步骤见[第 4 章运行说明](chapters/ch04-classfile/README.html#first-run)。

`code/pom.xml` 聚合普通教学模块，编译阶段不会自动启动教学程序。编译全部普通模块前，先按[第 10 章运行说明](chapters/ch10-object-layout/README.md)安装随书固定对象布局工具，再在项目根目录执行以下命令。

```sh
mvn -f code/pom.xml --batch-mode --no-transfer-progress compile
```

预览特性、本地库和微基准采用独立构建或命令，分别按所属章节说明选择。运行示例前阅读本章的输入、资源限制与停止方式；具体观察结果及适用边界以该章证据为准。

## 项目结构

| 路径 | 职责 |
| --- | --- |
| [index.html](index.html) | 全书阅读入口与连续章节导航 |
| `chapters/` | 36 章正文、源码阅读页、运行说明、图源、证据与任务单 |
| `appendices/` | 六个附录正文及其任务和来源材料 |
| `assets/` | 共用屏幕与打印样式、绘图配置 |
| [`code/`](code/) | OpenIDEA 工程目录，含 Maven 聚合构建、章节源码与独立实验 |
| [`code/tools/code-highlighting/`](code/tools/code-highlighting/README.md) | 静态代码高亮生成器、分阶段配置及精确依赖锁 |
| [大纲.md](大纲.md)、`分篇大纲/` | 全书章、节编号和写作要点 |
| [执行计划.md](执行计划.md)、`执行计划/` | 执行规则、分章任务定义与任务模板 |
| `执行记录/` | 公共基线、术语、阶段记录与全书验收证据 |
| `artifacts/` | 大型原始记录、转储与临时产物；默认不纳入版本管理 |
| `交付/` | 本地交付副本与压缩归档；默认不纳入版本管理 |

各章 `figures/` 保留教学图源：一般原理、内存布局与位字段使用可缩放矢量图形（Scalable Vector Graphics，SVG）；架构、交互、流程与状态图使用 Mermaid，保留 `.mmd` 并导出 `.svg` 供离线显示。`evidence/` 保存来源索引、精选输出和实际记录。完整 OpenJDK 源码在项目外独立检出，位置与提交由基线记录登记。

## 当前状态与证据范围

截至 2026 年 11 月 3 日，公共记录中的 P00—P11 已按用户明确的范围完成。全书完成正文、图解、源码与证据整合及页面验收；迁移副本和断网阅读由用户实际检查确认。验收范围见[全书验收](执行记录/全书验收.md)，交付副本、清单和摘要的使用方式见[交付说明](交付说明.md)。

书稿历史观测的主环境为 macOS AArch64。后续在 x86-64 Linux 专用机补采了异常、压力和第一版控制组的终止证据。第二版控制组、原生崩溃、诊断构建和长期性能等边界按各报告记录。[异常与内存记录](执行记录/2026-12-02-阿里云异常与内存记录.html) · [压力测试报告](执行记录/2026-12-02-阿里云压力测试报告.html)

2026 年 12 月 2 日修订了各章运行说明、内存诊断示例、手机导航和打印排版。实际运行与浏览器样张见[修订验证记录](执行记录/evidence/运行与阅读修订-20261202/验证记录.md)。

2026 年 12 月 3 日将三份完整报告、火焰图及证据索引纳入离线阅读版。[随书报告入口](index.html#reports)

## 维护与接手

开始修改前阅读[项目规则](AGENTS.md)和[公共任务记录](执行记录/公共任务.md)，再按[执行总计划](执行计划.md)、[分章任务清单](执行计划/分章任务清单.md)、对应分纲及本章 `TASK.md` 确定范围。

- 章节进度只在本章 `TASK.md` 维护；全书入口、共用资源与根配置的改动记入公共任务记录。
- 修改教学源码或代码展示后，按[高亮工具说明](code/tools/code-highlighting/README.md)选择对应生成配置，同步阅读页面；修改 Mermaid 图后从图源重新导出显示图。
- 保留规范、实现、实测与推断的区别，未核查环境继续标注边界。既有记录不因文档整理而追溯改写。
- 遵守最小改动与最小验证原则；新增或修改测试代码须有用户明确授权。

[.gitignore](.gitignore) 排除本机元数据、编辑器配置、各级 `target/`、`node_modules/`、大型产物和本地交付副本；`artifacts/.gitkeep` 保留目录占位。正文、静态高亮页、图源与显示图、依赖锁及 `evidence/` 中的正式证据均应保留，不按日志、类文件或归档后缀一概忽略。[.ignore](.ignore) 为默认文本检索提供产物排除规则。

工程目录的[忽略规则](code/.gitignore)覆盖 OpenIDEA 本机配置、模块编译输出和工具依赖。此前的实验记录与交付快照使用采集时的路径。

公共材料入口：[基线与约定](执行记录/基线与约定.md) · [术语表](执行记录/术语表.md) · [公共任务](执行记录/公共任务.md) · [全书验收](执行记录/全书验收.md)。

## 开源许可

除另有说明的第三方材料外，本项目的原创书稿、配套源码、图解及其他原创材料采用 [Apache License 2.0](LICENSE) 开源，完整条款见根目录 `LICENSE` 文件。

第三方源码、工具、摘录及其衍生材料保留各自的许可证和版权声明，不因本项目的许可声明而改用 Apache License 2.0。例如，第 10 章随附布局工具的[许可证](chapters/ch10-object-layout/evidence/tools/LICENSE)与[第三方说明](chapters/ch10-object-layout/evidence/tools/THIRD-PARTY)继续适用；其他来源以材料附带说明及所属章节来源索引为准。
