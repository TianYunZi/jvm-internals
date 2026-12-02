# 第33章运行说明

本章基于Java开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64。以下命令在项目根目录执行，环境变量只用于本任务，不改变系统默认Java。普通构建只编译，不自动启动教学进程。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先看 `重转换 value=retransform` 和 `重定义 value=redefine`，确认代理的两个动作。附加时只使用本次“诊断窗口开始”附近打印的进程号。

## CH33-E01 最小代理与观察窗口

三个正式Java文件位于code/chapters/ch33-observability/src/main/java，变换只匹配ObservedValue。清单声明重转换和重定义；不进行动态代理附加。先编译，再在本次运行目录写入清单；最后一个空参数保留清单末尾空行。

```bash
mvn -f code/pom.xml -pl :ch33-observability -am compile
run_dir=$(mktemp -d code/chapters/ch33-observability/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
printf '%s\n' 'Manifest-Version: 1.0' \
  'Premain-Class: org.example.jvminternals.ch33.ObservationAgent' \
  'Can-Retransform-Classes: true' 'Can-Redefine-Classes: true' '' \
  > "${run_dir:?请先创建本次运行目录}/agent.mf"
```

```bash
jar --create --file "${run_dir:?请先创建本次运行目录}/observation-agent.jar" --manifest "${run_dir:?请先创建本次运行目录}/agent.mf" -C code/chapters/ch33-observability/target/classes .
java -Xmx64m -XX:+StartAttachListener -XX:NativeMemoryTracking=summary "-javaagent:${run_dir:?请先创建本次运行目录}/observation-agent.jar" "-Xlog:class+load=info,safepoint=info:file=${run_dir:?请先创建本次运行目录}/runtime.log:uptime,level,tags,tid:filecount=2,filesize=1m" -cp code/chapters/ch33-observability/target/classes org.example.jvminternals.ch33.ObservationJourney
```

窗口只有十二秒。第二个终端先按提示输入第一个终端打印的运行目录与本次进程号。先采需要的单项，支持的命令以附加后的 `help` 为准。

```bash
printf '输入终端一打印的本次运行目录\n'
read -r capture_dir
printf '输入本次进程号\n'
read -r task_pid
jcmd "$task_pid" help
jcmd "$task_pid" Thread.print -l
jcmd "$task_pid" Thread.dump_to_file -format=json "$PWD/${capture_dir:?请先录入本次运行目录}/threads-$task_pid.json"
jcmd "$task_pid" VM.native_memory summary
jcmd "$task_pid" PerfCounter.print
jcmd "$task_pid" VM.log what=gc=info
```

JavaScript对象表示法（JavaScript Object Notation，JSON）转储包含本例虚拟线程，传统转储侧重平台线程和锁；本地内存跟踪（Native Memory Tracking，NMT）需要从启动时开启。不要从附加失败推导进程内容为空。

同一变换现象还以飞行记录事件观察；应用有界结束后再分析。

```bash
java -Xmx64m "-XX:StartFlightRecording=settings=profile,filename=${run_dir:?请先创建本次运行目录}/observation.jfr" "-javaagent:${run_dir:?请先创建本次运行目录}/observation-agent.jar" "-Xlog:redefine+class*=debug:file=${run_dir:?请先创建本次运行目录}/redefine.log:uptime,level,tags" -cp code/chapters/ch33-observability/target/classes org.example.jvminternals.ch33.ObservationJourney
jfr print --events 'jdk.RedefineClasses,jdk.RetransformClasses' "${run_dir:?请先创建本次运行目录}/observation.jfr"
```

本章没有测试、断言或故障复现。三次运行的原始输出分别保存，第三次专门补充事件；记录见evidence/runs。
