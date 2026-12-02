# 第30章运行说明

本章使用 Java 开发工具包（Java Development Kit，JDK）25.0.5.0.2、macOS AArch64和OpenJDK HotSpot。以下命令在项目根目录执行，实际工具固定为Homebrew的25版。普通编译不启动进程；所有观察为有限教学任务，没有测试、断言、压力或性能基准。共享文件和本地二进制是平台相关产物，不保证跨版本搬运。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先运行类路径入口，找 `main返回`、`工作线程结束` 和 `关闭钩子`。共享归档对照再检查同名应用类从哪里加载。

## 示例与编译

CH30-E01为StartupJourney；CH30-E02为InstanceEntry；CH30-E03为独立紧凑源文件CompactEntry。前两个纳入普通Maven编译，紧凑源文件单独编译，无需预览。普通Java源与源码阅读页均随章节保留。

```bash
mvn -f code/pom.xml -pl :ch30-startup-sharing -am compile
run_dir=$(mktemp -d code/chapters/ch30-startup-sharing/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
jar --create --file "${run_dir:?请先创建本次运行目录}/startup.jar" --main-class org.example.jvminternals.ch30.StartupJourney -C code/chapters/ch30-startup-sharing/target/classes .
javac -d "${run_dir:?请先创建本次运行目录}/compact" code/chapters/ch30-startup-sharing/compact/CompactEntry.java
```

## 启动形式

```bash
java -Xmx64m -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
java -Xmx64m -jar "${run_dir:?请先创建本次运行目录}/startup.jar" archive-entry
java -Xmx64m --module-path "${run_dir:?请先创建本次运行目录}/startup.jar" --module startup/org.example.jvminternals.ch30.StartupJourney module-entry
java -Xmx64m -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.InstanceEntry chapter30
java -Xmx64m code/chapters/ch30-startup-sharing/compact/CompactEntry.java
java -Xmx64m -cp "${run_dir:?请先创建本次运行目录}/compact" CompactEntry
javap -p -c "${run_dir:?请先创建本次运行目录}/compact/CompactEntry.class"
```

实例入口先构造，再调用带参数候选。普通入口的工作线程仅等待100毫秒后结束；没有其他常驻线程。模块例使用文件名startup.jar派生的自动模块，未声称构建显式模块图。Java归档（Java Archive，JAR）启动与源码启动的准备工作不同。

## 类数据共享（Class Data Sharing，CDS）

以下为动态增量生成、明确使用及关闭共享对照。归档、类清单和日志保存在本次目录。

```bash
java -Xmx64m "-XX:ArchiveClassesAtExit=${run_dir:?请先创建本次运行目录}/startup.jsa" "-Xlog:class+load=info,cds=info:file=${run_dir:?请先创建本次运行目录}/dynamic-create.log" -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
java -Xmx64m -Xshare:on "-XX:SharedArchiveFile=${run_dir:?请先创建本次运行目录}/startup.jsa" "-Xlog:class+load=info,cds=info:file=${run_dir:?请先创建本次运行目录}/dynamic-use.log" -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
java -Xmx64m -Xshare:off "-Xlog:class+load=info:file=${run_dir:?请先创建本次运行目录}/sharing-off.log" -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
```

静态应用归档把类列表收集与装配分开：

```bash
java -Xmx64m -Xshare:off "-XX:DumpLoadedClassList=${run_dir:?请先创建本次运行目录}/startup.classlist" -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
java -Xmx64m -Xshare:dump "-XX:SharedClassListFile=${run_dir:?请先创建本次运行目录}/startup.classlist" "-XX:SharedArchiveFile=${run_dir:?请先创建本次运行目录}/static.jsa" -cp "${run_dir:?请先创建本次运行目录}/startup.jar"
java -Xmx64m -Xshare:on "-XX:SharedArchiveFile=${run_dir:?请先创建本次运行目录}/static.jsa" "-Xlog:class+load=info:file=${run_dir:?请先创建本次运行目录}/static-use.log" -cp "${run_dir:?请先创建本次运行目录}/startup.jar" org.example.jvminternals.ch30.StartupJourney
```

动态应用类命中top层，静态应用类命中共享文件；关闭共享来自应用归档。装配跳过事件类的警告保留在原记录。每次仍执行类初始化、工作线程和正常钩子。本轮未控制文件页缓存冷热，未执行立即停止、系统强制终止或崩溃。详见[evidence运行记录](evidence/runs/ch30-20261103-01/记录.md)。
