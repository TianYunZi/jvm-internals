# 第 2 章观察说明

本章复用[第 1 章贯穿程序](../ch01-architecture/README.md)和同一份编译产物。历史观察使用 Java 开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64。[第 2 章正文](chapter.html)

<h2 id="first-run">第一次采集</h2>

按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)完成工具选择。两个终端都打开在项目根目录，确认 `java -version` 和 `mvn -version` 均使用 25。

**终端一启动程序。** 先编译，再启动 60 秒观察窗口。看到 `pid=… observation_seconds=60` 时，记下等号后面的本次进程号。程序会自然退出。

```sh
mvn -f code/pom.xml -B -ntp -pl :ch01-architecture -am compile
java -Xms32m -Xmx128m -XX:+StartAttachListener -XX:NativeMemoryTracking=detail \
  -cp code/chapters/ch01-architecture/target/classes \
  org.example.jvminternals.ch01.ProgramJourney \
  code/chapters/ch01-architecture/src/main/resources/message.txt 60
```

**终端二采一份堆快照。** 粘贴下列三行，出现提示时再输入终端一的进程号。读 `used` 和 `committed`，分别是当时堆已用量和已提交量。不同收集器的输出字段可能略有差别。

```sh
printf '输入本次进程号\n'
read -r task_pid
jcmd "${task_pid:?请先输入本次进程号}" GC.heap_info
```

## 补看线程、映射与本地分类

同一进程仍在窗口内时，可以在终端二逐项执行。附加由运行该示例的同一账号发起。若程序已退出，重新开一个窗口并输入新的进程号。若出现 `Operation not permitted`，先确认工具是否被沙箱限制，以及两个终端是否属于同一账号。附加失败不提供堆的数据。

```sh
jcmd "${task_pid:?请先输入本次进程号}" Thread.print -l
jcmd "${task_pid:?请先输入本次进程号}" VM.native_memory detail scale=KB
ps -p "${task_pid:?请先输入本次进程号}" -o pid,ppid,%cpu,rss,vsz,etime,command
```

下面两条用于 macOS 的线程列表和内存映射。

```sh
ps -M -p "${task_pid:?请先输入本次进程号}"
vmmap -summary "${task_pid:?请先输入本次进程号}"
```

## 实际证据

[首次观察](evidence/runs/ch02-20261103-01/记录.md)保留受限环境下的附加失败。[成功观察](evidence/runs/ch02-20261103-02/记录.md)采集了映射、系统与 Java 线程、堆和本地内存跟踪（Native Memory Tracking，NMT）信息。堆上限 128 兆二进制字节（mebibyte，MiB），进程驻留值还涵盖其他资源。各命令的采样时刻不同，附加与记录也会带来开销。

页大小、缓存行和调用约定需要结合平台理解。x86-64 部分为规范和实现对照。[来源索引](evidence/索引.md)
