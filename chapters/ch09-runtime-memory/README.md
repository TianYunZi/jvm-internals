# 第 9 章运行说明

本章为观察复用章，不创建空构建模块。Java 开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64；正式超文本标记语言（Hypertext Markup Language，HTML）正文见 [chapter.html](chapter.html)。

| 示例 | 性质、输入与授权 | 源码及证据 |
| --- | --- | --- |
| CH09-O01 | 普通对象、线程、类活动的进程账本观察；随用户“执行P04”授权复用；无新代码或新运行 | CH01-E01 ProgramJourney、message.txt；CH02-O02 同窗口采集 |

源文件入口为 `../../code/chapters/ch01-architecture/src/main/java/org/example/jvminternals/ch01/ProgramJourney.java`，阅读页为 [CH01 源码](../ch01-architecture/sources.html)。没有变更。原编译为 CH01-O01，当前源与类文件摘要复核见本章 evidence/runs/ch09-20261103-01/。复用既有编译和观测，不用一次重新编译来冒充旧进程的输入。

<h2 id="first-run">第一次跟读</h2>

按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)完成工具选择。两个终端都打开在项目根目录，确认 `java -version` 和 `mvn -version` 均使用 25。 已完成第 2 章采集时，可直接用同一组输出。需要重做时，按[第 2 章启动、取进程号和采集说明](../ch02-computer-basics/README.html#first-run)重新获得一组。原始教学进程的堆初始为 32 兆二进制字节（mebibyte，MiB），上限为 128 MiB，60 秒后自然退出。

先在 `GC.heap_info` 找 `used`，再在同一窗口的 `ps` 找 `RSS` 列。12 月 2 日核验中，堆已用为 5246 千二进制字节（kibibyte，KiB），系统记录的驻留集大小（Resident Set Size，RSS）为 62192 KiB。这两个数的统计范围和采样时刻都不同。直接相减无法把差额归到本地泄漏，要继续核对堆页、类、线程和系统映射。[12 月 2 日核验摘录](../../执行记录/evidence/逐章核验-20261202/命令与输出.txt)

启用了本地内存跟踪（Native Memory Tracking，NMT）的进程，可从第 2 章的 `VM.native_memory` 输出查看分类。附加需要本机权限。原运行的记录、时间和限制仍由以下两份材料提供。[第 2 章采集记录](../ch02-computer-basics/evidence/runs/ch02-20261103-02/记录.md) · [本章复核记录](evidence/runs/ch09-20261103-01/记录.md)

容器终止、资源耗尽和栈溢出用故障证据讲解。[正文中的异常分类](chapter.html#sec-9-5)
