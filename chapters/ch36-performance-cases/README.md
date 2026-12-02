# 第36章运行说明

Java开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64。用户明确授权本章有限前后对照和小规模Java微基准工具（Java Microbenchmark Harness，JMH）代码／运行；没有新增测试、断言、无限压力或故障终止。以下在项目根执行，不覆写精选证据，运行命令会创建新的输出目录。附加命令在第二个终端执行。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先看启动对照的历史记录。将同一输入下的入口和就绪时间配对，再把训练和装配花费单独记下。首次阅读可以据此理解时序，然后再对照其他三组案例。[四组历史记录](evidence/runs/ch36-20261103-01/记录.md)

长时性能、混合负载和真实容器边界分别登记在[性能与故障验证计划](../../执行计划/性能与故障验证计划.md)。本章下列命令沿用的是历史记录中的有界输入。

```bash
mvn -f code/pom.xml -pl :ch36-performance-cases -am compile
run_dir=$(mktemp -d code/chapters/ch36-performance-cases/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
```

## CH36-E01 启动与预热

直接复用第31章CacheJourney的正式源和固定归档，先按该章说明构建target/cache.jar；没有复制修改它的源码。提前处理（Ahead-of-Time，AOT）训练与自动装配的总实时间单独保留；当前部署仍有编译，不把运行结束当成稳定期。

```bash
/usr/bin/time -p java -Xmx64m "-XX:AOTCacheOutput=${run_dir:?请先创建本次运行目录}/startup.aot" "-Xlog:aot=info:file=${run_dir:?请先创建本次运行目录}/train.log" -cp code/chapters/ch31-aot-cache/target/cache.jar org.example.jvminternals.ch31.CacheJourney add
/usr/bin/time -p java -Xmx64m -XX:AOTMode=off "-XX:AOTCache=${run_dir:?请先创建本次运行目录}/startup.aot" "-Xlog:aot=info,jit+compilation=debug:file=${run_dir:?请先创建本次运行目录}/startup-off.log" -cp code/chapters/ch31-aot-cache/target/cache.jar org.example.jvminternals.ch31.CacheJourney add
/usr/bin/time -p java -Xmx64m -XX:AOTMode=on "-XX:AOTCache=${run_dir:?请先创建本次运行目录}/startup.aot" "-Xlog:aot=info,jit+compilation=debug:file=${run_dir:?请先创建本次运行目录}/startup-on.log" -cp code/chapters/ch31-aot-cache/target/cache.jar org.example.jvminternals.ch31.CacheJourney add
```

实际三轮顺序off/on、on/off、off/on；每组日志独立，未清系统文件缓存。原始重复数据在evidence/runs/ch36-20261103-01。

## CH36-E02 分配与复用

CaseWorkload固定10,000次预热和40,000次测量。allocate每次新建4096字节数组，reuse复用当前线程数组；同一索引写入和volatile逃逸。计时向量及计时调用也有成本，分配统计包含结果向量。

```bash
/usr/bin/time -p java -Xms32m -Xmx32m -XX:+UseG1GC "-Xlog:gc*=info:file=${run_dir:?请先创建本次运行目录}/allocate.log" -cp code/chapters/ch36-performance-cases/target/classes org.example.jvminternals.ch36.CaseWorkload allocate
/usr/bin/time -p java -Xms32m -Xmx32m -XX:+UseG1GC "-Xlog:gc*=info:file=${run_dir:?请先创建本次运行目录}/reuse.log" -cp code/chapters/ch36-performance-cases/target/classes org.example.jvminternals.ch36.CaseWorkload reuse
```

Garbage-First（G1）日志的11次年轻代暂停统计包含热身；不能宣称都发生于测量窗口。三轮按allocate/reuse、reuse/allocate、allocate/reuse运行。复用仅在消费者不持有旧数组的本例语义下成立。

## CH36-E03 同步与线程预算

每进程64个任务，每任务10毫秒等待。locked在锁内等待，narrow只锁计数；platform-budget使用四平台工作线程，virtual-budget使用虚拟线程和四许可，后两组限制同一等待阶段的并发数。

```bash
for mode in locked narrow platform-budget virtual-budget; do
  /usr/bin/time -p java -Xms32m -Xmx32m -Djdk.virtualThreadScheduler.parallelism=2 -Djdk.virtualThreadScheduler.maxPoolSize=2 -cp code/chapters/ch36-performance-cases/target/classes org.example.jvminternals.ch36.CaseWorkload "$mode"
done
```

实际三轮中第二轮反序，其余正序。提交到完成延迟包含排队，64样本的99百分位取最大值。调度器两载体限制不是操作系统两核配额；载体卸载机制复用第28章实际记录，不重新运行本地固定库。

## CH36-E04 本地内存生命周期

每组均请求并触及32块256千字节内存；retained在一个Arena保留到窗口结束，scoped逐任务关闭。外部函数与内存（Foreign Function & Memory，FFM）作用域退出后不得继续使用内存段。每进程八秒正常退出。

```bash
java -Xms32m -Xmx32m -XX:+StartAttachListener -XX:NativeMemoryTracking=summary -cp code/chapters/ch36-performance-cases/target/classes org.example.jvminternals.ch36.CaseWorkload retained
java -Xms32m -Xmx32m -XX:+StartAttachListener -XX:NativeMemoryTracking=summary -cp code/chapters/ch36-performance-cases/target/classes org.example.jvminternals.ch36.CaseWorkload scoped
```

约两秒时在另一终端采集基线／持有快照，约六秒时采集关闭后差异；目标使用当前输出的进程号。本地内存跟踪（Native Memory Tracking，NMT）不同于系统驻留集大小（Resident Set Size，RSS）。

```bash
printf '输入本次进程号\n'
read -r task_pid
jcmd "$task_pid" VM.native_memory baseline
jcmd "$task_pid" VM.native_memory summary
ps -o pid,rss,vsz,%cpu,etime -p "$task_pid"
jcmd "$task_pid" VM.native_memory summary.diff
```

Linux容器的真实配额与终止记录按用户同意保留补充环境复核，本轮采用内核文档和已有本机证据解释容量账本，不生成假容器输出。

## CH36-E05 独立 JMH 微基准

固定JMH1.37与注解处理器1.37；不进入普通根模块。两个独立进程，每进程2次200毫秒预热、3次200毫秒测量；计时路径不打印日志。构建插件版本固定，不全局安装基准工具。

```bash
mvn -f code/chapters/ch36-performance-cases/benchmarks/pom.xml compile org.apache.maven.plugins:maven-dependency-plugin:3.8.1:build-classpath -Dmdep.outputFile=target/classpath.txt
benchmark_classpath="code/chapters/ch36-performance-cases/benchmarks/target/classes:$(cat code/chapters/ch36-performance-cases/benchmarks/target/classpath.txt)"
java -Xmx64m -Djmh.bindAddress=127.0.0.1 -cp "$benchmark_classpath" org.openjdk.jmh.Main WorkBenchmark -rf json -rff "${run_dir:?请先创建本次运行目录}/jmh.json"
```

JavaScript对象表示法（JavaScript Object Notation，JSON）结果与完整工具输出并存；JMH需要本机子进程通信，绑定回环。首次沙箱失败与获准后的成功分别保留。已弃用Unsafe与实验性编译器Blackhole告警未隐藏；本轮短运行不作为业务性能承诺。
