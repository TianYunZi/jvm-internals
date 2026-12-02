# 第 12 章运行说明

历史观察使用 Java 开发工具包（Java Development Kit，JDK）25.0.5.0.2、Maven3.10.0、macOS AArch64。普通教学与有界观测随用户“执行P04”授权；没有测试、断言、故障耗尽、压力或性能基准。正文与源阅读副本为 [chapter.html](chapter.html)、[sources.html](sources.html)。

| 示例 | 源码／对应节／观察目的 | 资源和结束 |
| --- | --- | --- |
| CH12-E01 NativeJourney | code/chapters/ch12-native-memory/src/main/java/org/example/jvminternals/ch12/NativeJourney.java；12.1—12.5；基线、持有与释放的用途账本 | 每阶段45秒，约135秒自然退出；4工作线程在主流程停止后join，自身最多等待90秒；8MiB直接缓冲区、256KiB外部块、24加载器；最多两次回收请求 |

MiB为兆二进制字节（mebibyte），KiB为千二进制字节（kibibyte）。堆32—128MiB，每教学平台线程栈512KiB，直接池容量上限16MiB。只保留一个容量为 1 字节的直接切片；Arena显式关闭，直接池清理与类卸载依赖回收协作。不访问失效内存，不创建网络连接。提前停止只中断自己的新进程；最终系统会回收进程资源，但这不代替长进程及时关闭。

<h2 id="first-run">第一次跟读</h2>

按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)完成工具选择。两个终端都打开在项目根目录，确认 `java -version` 和 `mvn -version` 均使用 25。

**终端一启动。** 先编译，再运行。程序先打印 `进程=…` 和 `阶段=基线`。后续的 `阶段=持有` 和 `阶段=释放请求后` 各有约 45 秒。保留终端输出，新的日志写入打印出的目录。

```sh
mvn -f code/pom.xml -B -ntp -pl :ch12-native-memory -am compile
javac --release 25 -g -parameters \
  -d code/chapters/ch12-native-memory/target/disposable \
  code/chapters/ch08-type-metadata/variants/disposable/org/example/jvminternals/ch08/disposable/Disposable.java
run_dir=$(mktemp -d code/chapters/ch12-native-memory/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
(
  set -o pipefail
  java -Xms32m -Xmx128m -Xss512k -XX:MaxDirectMemorySize=16m \
    -XX:+StartAttachListener -XX:NativeMemoryTracking=summary \
    "-Xlog:class+unload=info,gc+metaspace=info,gc=info:file=${run_dir:?请先创建本次运行目录}/lifecycle.log" \
    -cp code/chapters/ch12-native-memory/target/classes \
    org.example.jvminternals.ch12.NativeJourney code/chapters/ch12-native-memory/target/disposable \
    2>&1 | tee "${run_dir:?请先创建本次运行目录}/program.txt"
)
```

**终端二先建立一个基线。** 等终端一出现 `阶段=基线`，在提示后输入本次进程号。看到 `Baseline taken` 后到终端一等待持有阶段。

```sh
printf '输入本次进程号\n'
read -r task_pid
jcmd "${task_pid:?请先输入本次进程号}" VM.native_memory baseline
```

**持有与释放各采一次。** 每次都先在终端一核对阶段名，再到终端二执行同一条命令。两份差异使用同一个基线。

```sh
jcmd "${task_pid:?请先输入本次进程号}" VM.native_memory summary.diff scale=KB
```

先看终端一的 `直接池：数量=`、`容量=` 两列。持有阶段应能看到一个直接缓冲区的底层块。12 月 2 日的实际容量为 0 → 8388608 → 0 字节。最后一项发生在那次回收窗口，别的运行可以晚一些。终端二的本地内存跟踪（Native Memory Tracking，NMT）差异按用途汇总，和直接池里的容量各自有独立口径。[当前核验的三阶段摘录](../../执行记录/evidence/逐章核验-20261202/命令与输出.txt)

如果附加失败，先确认示例还在当前窗口，以及两端是否由同一账号运行。错过基线时重新启动一轮，避免把两轮快照的差值当作一次运行。也可以先读终端一的三阶段，再对照历史采集。

## 补采堆、类与线程

在每个相应的阶段可挑选下面的命令。隔离编译的 `Disposable` 仅供本章加载器使用，和本章主类路径分开放置。

```sh
jcmd "${task_pid:?请先输入本次进程号}" GC.heap_info
jcmd "${task_pid:?请先输入本次进程号}" VM.classloader_stats
jcmd "${task_pid:?请先输入本次进程号}" Thread.print
ps -p "${task_pid:?请先输入本次进程号}" -o pid,rss,vsz,etime,command
```

macOS 还可用 `vmmap -summary` 读取区域统计。历史首轮持有阶段采晚，成功轮的完整命令、阶段、退出和原始输出分别保留。[第 12 章历史观察](evidence/runs/ch12-20261103-02/记录.md)
