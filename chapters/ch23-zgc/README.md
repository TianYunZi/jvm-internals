# 第23章 Z 垃圾收集器的分代与低延迟设计：源码与运行

容量单位采用兆二进制字节（mebibyte，MiB）和千二进制字节（kibibyte，KiB）。本章观察垃圾收集（Garbage Collection，GC）机制。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先找“长期持有降至6”和两个分配阶段。程序打印累计载荷与当前已用堆，可用这两个不同的数说明反复分配为何仍在堆上限内。

Java开发工具包（Java Development Kit，JDK）25.0.5.0.2，HotSpot、macOS AArch64。CH23-E01 ConcurrentCycleJourney：12 MiB长期载荷，2 MiB最近载荷，48批共192 MiB短命载荷；中间释放一半长期持有，两次回收请求。用户“执行P06”授权普通教学源码及有界机制观察；没有测试、断言、压力、性能基准或主动资源耗尽。

## 完整命令

在项目根目录执行。编译只编译，不自动运行；结束后进程正常退出，必要时可用终端中断停止。

```sh
mvn -f code/pom.xml -B -ntp -pl :ch23-zgc -am compile
run_dir=$(mktemp -d code/chapters/ch23-zgc/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xms128m -Xmx128m -XX:ActiveProcessorCount=2 -XX:ParallelGCThreads=2 -XX:ConcGCThreads=1 -XX:+UseZGC "-Xlog:gc*:file=${run_dir:?请先创建本次运行目录}/zgc.log:uptimemillis,level,tags" -cp code/chapters/ch23-zgc/target/classes org.example.jvminternals.ch23.ConcurrentCycleJourney
```

## 实际记录与边界

只有macOS AArch64与当前发行版已实测；分配停顿没有被故意制造，没有性能排名或业务尾延迟保证；当前数据不足以确定其他负载的最小安全堆容量。

原始输入、实际观察与退出情况见[evidence/runs/ch23-20261103-01/记录.md](evidence/runs/ch23-20261103-01/记录.md)。[正文](chapter.html)、[源码静态阅读](sources.html)与[证据索引](evidence/索引.md)相互对应。软件交互、流程和状态图用Mermaid维护，空间布局用可缩放矢量图形（Scalable Vector Graphics，SVG）；导出工具与高亮版本沿用公共基线，图源修改后重新导出。
