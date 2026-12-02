# 第34章运行说明

本章基于Java开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64。以下命令在项目根目录执行，环境变量只用于本任务，不改变系统默认Java。普通构建只编译，不自动启动教学进程。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先看三个 `请求完成` 和 `记录已保存`。读取事件时把 `book.Request` 的请求编号与 `book.Holder` 的持锁区间对齐，再解释一次慢请求。

## CH34-E01 请求区间与持锁事件

LatencyJourney是正式教学源；记录上限16兆字节，三次请求，持锁休眠180毫秒。JDK飞行记录器（JDK Flight Recorder，JFR）在程序内显式开始、停止并关闭，不依赖持续后台进程。方法插桩仅匹配service。

```bash
mvn -f code/pom.xml -pl :ch34-flight-recorder -am compile
run_dir=$(mktemp -d code/chapters/ch34-flight-recorder/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xmx64m -cp code/chapters/ch34-flight-recorder/target/classes org.example.jvminternals.ch34.LatencyJourney "${run_dir:?请先创建本次运行目录}/latency.jfr"
jfr summary "${run_dir:?请先创建本次运行目录}/latency.jfr"
jfr metadata --events 'book.*,jdk.MethodTrace,jdk.MethodTiming,jdk.CPUTimeSample' "${run_dir:?请先创建本次运行目录}/latency.jfr"
jfr print --events 'book.*,jdk.JavaMonitorEnter,jdk.MethodTrace,jdk.MethodTiming' "${run_dir:?请先创建本次运行目录}/latency.jfr"
jfr view hot-methods "${run_dir:?请先创建本次运行目录}/latency.jfr"
```

首次方法追踪包含初始化成本；自定义事件边界在方法内部，不要求两者时间一致。处理器时间画像使用中央处理器（Central Processing Unit，CPU）时间；25版该实验特性限Linux，macOS普通执行采样不冒充它。

## 图形分析

JDK Mission Control（JMC）9.1.2通过文件打开本章原始latency.jfr。先读记录区间与自动分析，再到线程、锁、方法和事件浏览器确认时间、身份及栈；新事件可用通用字段阅读，不假设旧版规则有专用界面。升级及JDK选择记录归公共P09；本章JMC阅读记录在evidence/jmc。

没有新增测试、断言、性能基准或持续监控部署。原始记录和精选输出不混为一份；不覆写本轮证据来反复练习命令。
