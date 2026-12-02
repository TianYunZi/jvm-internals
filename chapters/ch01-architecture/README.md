# 第 1 章贯穿程序与运行说明

正文为[第 1 章](chapter.html)，浏览器可阅读[完整源码](sources.html#ch01-e01)。正式编译输入是 `code/chapters/ch01-architecture/src/main/java/org/example/jvminternals/ch01/ProgramJourney.java`；阅读副本从它生成，不手工维护另一套程序。

## 身份、范围与资源

CH01-E01 对应 1.1—1.5：读取小文本、创建普通对象、调用方法，启动并协调一个平台工作线程，最后输出正常关闭阶段。它是正常教学程序，没有测试断言、故障复现或基准负载。用户于 2026 年 11 月 3 日明确授权执行 P03。

依赖 Java 开发工具包（Java Development Kit，JDK）25，普通配置无需预览或第三方依赖。本轮为 Homebrew 25.0.5.0.2、Maven 3.10.0、macOS AArch64，见[公共基线](../../执行记录/基线与约定.md)。

主线程和一个工作线程参与协作，另登记一个正常关闭钩子线程；工作对象含 1024 字节小数组。输入为本章固定文本。观察窗口必须在 0—60 秒，准备等待上限 5 秒，工作线程自身等待也有独立上限；退出时释放等待并有界 join，中断被正确传播或恢复。`-Xmx128m` 只是 Java 堆上限，不是进程总内存上限。正常运行自然结束，人工异常滞留可用终端中断键停止。

<h2 id="first-run">第一次运行</h2>

先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。在项目根目录编译。看到 `BUILD SUCCESS` 后继续。

```sh
mvn -f code/pom.xml -B -ntp -pl :ch01-architecture -am compile
```

在同一终端执行下面这段。`mktemp -d` 为本次运行创建一个新目录。程序最后的参数为 `0`，表示工作线程就绪后直接收尾。

```sh
run_dir=$(mktemp -d code/chapters/ch01-architecture/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xms32m -Xmx128m \
  "-Xlog:class+load=info:file=${run_dir:?请先创建本次运行目录}/class-load.log:uptime,level,tags" \
  -cp code/chapters/ch01-architecture/target/classes \
  org.example.jvminternals.ch01.ProgramJourney \
  code/chapters/ch01-architecture/src/main/resources/message.txt 0
```

在终端找 `stage=worker-ready` 和 `stage=main-return`。前一行说明工作线程已读到数据并通知主线程，后一行标在主线程等工作线程结束、即将从入口返回时。随后出现的 `stage=shutdown-hook` 属于正常关闭阶段。每次运行的耗时和进程号会变。[原始输出](evidence/runs/ch01-20261103-01/program.txt)

## 查看类加载日志和字节码

类加载事件保存在刚打印的目录中的 `class-load.log`。在同一终端反汇编入口类和它的内部类。

```sh
javap -c -p -classpath code/chapters/ch01-architecture/target/classes \
  org.example.jvminternals.ch01.ProgramJourney 'org.example.jvminternals.ch01.ProgramJourney$Payload'
```

历史记录中，源文件编译成功，进程退出 0，类加载日志出现入口类、`Payload` 和任务相关生成类。阶段日志的时钟从入口类初始化开始，测量完整进程启动时间需要另选起点。

## 后续复用

CH02、CH03 直接复用本章源文件与编译产物，以非零观察窗口采集进程状态。各自记录启动选项与真实运行编号，不把本轮 0 秒运行冒充后续观察条件。复用不形成源码间的隐式依赖链：先按本页独立编译 CH01，再按对应章节说明执行。

原始证据见 [ch01-20261103-01](evidence/runs/ch01-20261103-01/记录.md)，规范与实现定位见[证据索引](evidence/索引.md)。
