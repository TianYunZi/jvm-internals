# 第35章运行说明

本章基于Java开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64。以下命令在项目根目录执行，环境变量只用于本任务，不改变系统默认Java。普通构建只编译，不自动启动教学进程。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

初读可以直接看历史输出。对比持有和释放后的两份直方图中 `byte[]` 的总字节数，先定位增长的对象类型。要回答谁仍持有对象，需要继续查看对象图。[持有快照](evidence/runs/ch35-20261103-01/histogram-held.txt) · [释放后快照](evidence/runs/ch35-20261103-01/histogram-released.txt)

## 三个有界案例的历史记录与命令

BoundedSymptoms按memory、cpu、locks独立进程运行。memory最多保留6兆字节且十二秒退出；cpu五秒计算后退出；locks两线程以四秒tryLock超时打破环。以下保留既有案例的命令。主动故障现场复核仅在已授权的 Linux 验证服务器按本章范围执行。

```bash
mvn -f code/pom.xml -pl :ch35-troubleshooting -am compile
run_dir=$(mktemp -d code/chapters/ch35-troubleshooting/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xmx64m -XX:+StartAttachListener -XX:NativeMemoryTracking=summary "-Xlog:gc*=info:file=${run_dir:?请先创建本次运行目录}/memory-gc.log" -cp code/chapters/ch35-troubleshooting/target/classes org.example.jvminternals.ch35.BoundedSymptoms memory
java -Xmx64m -XX:+StartAttachListener "-XX:StartFlightRecording=settings=profile,filename=${run_dir:?请先创建本次运行目录}/cpu.jfr" -cp code/chapters/ch35-troubleshooting/target/classes org.example.jvminternals.ch35.BoundedSymptoms cpu
java -Xmx64m -XX:+StartAttachListener -cp code/chapters/ch35-troubleshooting/target/classes org.example.jvminternals.ch35.BoundedSymptoms locks
```

在第二个终端输入相应案例刚输出的进程号。内存案例约三秒时采集持有快照，约八秒时采集释放后快照；类直方图会请求回收，不能当成无干扰观测。处理器案例在计算窗口连续采集两次，锁案例在四秒超时前采集。

```bash
printf '输入本次进程号\n'
read -r task_pid
jcmd "$task_pid" GC.class_histogram
jcmd "$task_pid" VM.native_memory summary
ps -o pid,rss,vsz,%cpu,etime -p "$task_pid"
jcmd "$task_pid" Thread.print -l
```

处理器例结束后，回到启动它的终端读取本次飞行记录。

```bash
jfr view hot-methods "${run_dir:?请先创建本次运行目录}/cpu.jfr"
```

本地内存跟踪（Native Memory Tracking，NMT）和系统驻留统计不等价。中央处理器（Central Processing Unit，CPU）时间另按采样口径解释。没有测试／断言；有界故障代码已获用户明确授权。容器与崩溃按用户同意以官方历史案例和锁定实现完成方法分析，真实环境复核仍为补充项。已有内存、去优化、安全点和本地固定证据的精确入口见索引。
