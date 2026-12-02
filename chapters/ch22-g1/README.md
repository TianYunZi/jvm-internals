# 第22章 Garbage-First（G1）的分区回收机制：源码与运行

容量单位采用兆二进制字节（mebibyte，MiB）和千二进制字节（kibibyte，KiB）。本章观察垃圾收集（Garbage Collection，GC）机制。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先看“释放一半长期持有”和“正常退出”。再打开 `g1.log` 找并发周期，区分程序释放了引用和收集器处理空间的时点。

Java开发工具包（Java Development Kit，JDK）25.0.5.0.2，HotSpot、macOS AArch64。CH22-E01 RegionJourney：32 MiB长期载荷，释放一半；64+128 MiB短命载荷，一次600 KiB数组，一次显式并发回收请求；128 MiB堆。用户“执行P06”授权普通教学源码及有界机制观察；没有测试、断言、压力、性能基准或主动资源耗尽。

## 完整命令

在项目根目录执行。编译只编译，不自动运行；结束后进程正常退出，必要时可用终端中断停止。

```sh
mvn -f code/pom.xml -B -ntp -pl :ch22-g1 -am compile
run_dir=$(mktemp -d code/chapters/ch22-g1/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xms128m -Xmx128m -XX:ActiveProcessorCount=2 -XX:+UseG1GC -XX:G1HeapRegionSize=1m -XX:InitiatingHeapOccupancyPercent=20 -XX:-G1UseAdaptiveIHOP -XX:+ExplicitGCInvokesConcurrent "-Xlog:gc*,gc+ergo+cset=trace,gc+remset=debug:file=${run_dir:?请先创建本次运行目录}/g1.log:uptimemillis,level,tags" -cp code/chapters/ch22-g1/target/classes org.example.jvminternals.ch22.RegionJourney
```

## 实际记录与边界

正常周期已实际记录；没有主动故障、性能对比或跨版本改善比例，失败分支与预算推理按固定实现解释。

原始输入、实际观察与退出情况见[evidence/runs/ch22-20261103-01/记录.md](evidence/runs/ch22-20261103-01/记录.md)。[正文](chapter.html)、[源码静态阅读](sources.html)与[证据索引](evidence/索引.md)相互对应。软件交互、流程和状态图用Mermaid维护，空间布局用可缩放矢量图形（Scalable Vector Graphics，SVG）；导出工具与高亮版本沿用公共基线，图源修改后重新导出。
