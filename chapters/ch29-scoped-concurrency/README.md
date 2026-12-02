# 第29章：源码与运行

Java开发工具包（Java Development Kit，JDK）25.0.5.0.2，HotSpot、macOS AArch64。容量单位采用兆二进制字节（mebibyte，MiB），每个教学进程堆上限128 MiB。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

先看普通示例 `作用域退出：isBound=false`。然后运行预览模块成功路径，确认两个子任务结束和 `任务作用域已关闭`。

## 示例、性质与边界

CH29-E01：ContextJourney，包org.example.jvminternals.ch29。正式源码在code/chapters/ch29-scoped-concurrency/src/main/java，阅读副本从正式文件生成；用户“执行P07”授权普通教学源码与有界观察，无测试、断言、并发压力或性能基准。

普通示例当前线程执行。预览案例最多2个子任务，成功睡眠100毫秒，失败路径可中断睡眠3秒，作用域超时5秒，close等待全部终止。普通例为正式作用域值；结构化并发应用程序编程接口（Application Programming Interface，API）是第五次预览。失败代码与运行另获用户明确授权，不含测试框架或断言。

## 可复制命令

在项目根目录执行。先编译普通示例；预览模块与本地编译只在各自命令中显式选择。命令运行按顺序等待本轮进程结束。生成文件的位置见下列命令。

```bash
mvn -f code/pom.xml -B -ntp -pl :ch29-scoped-concurrency -am compile
java -Xmx128m -cp code/chapters/ch29-scoped-concurrency/target/classes org.example.jvminternals.ch29.ContextJourney
mvn -B -ntp -f code/chapters/ch29-scoped-concurrency/preview/pom.xml compile
java --enable-preview -Xmx128m -cp code/chapters/ch29-scoped-concurrency/preview/target/classes org.example.jvminternals.ch29.StructuredJourney
java --enable-preview -Xmx128m -cp code/chapters/ch29-scoped-concurrency/preview/target/classes org.example.jvminternals.ch29.StructuredJourney fail
```

## 实际观察和清理

普通绑定输出outer→inner→outer→未绑定并remove；预览成功路径两个子任务继承request-29；已授权失败路径fast异常、slow中断与finally、close后接收失败、绑定退出。本次slow退出先于拥有者close日志，机制不承诺这一先后。三条路径退出0；未触发5秒超时。

运行编号ch29-20261103-01，完整输入、输出、身份摘要和边界见[evidence/runs/ch29-20261103-01/记录.md](evidence/runs/ch29-20261103-01/记录.md)。所有本轮Java进程已结束；手动重跑时正常结束会join教学线程，必要时在该终端Ctrl-C停止当前进程，不寻找或结束其他进程。

## 静态阅读

[正文](chapter.html)、[源码阅读](sources.html)、[证据索引](evidence/索引.md)对应。代码采用Shiki 4.6.0、github-light主题；Java、C（本地源）、bash（命令）及text（混合输出）按实际语言生成静态超文本标记语言（Hypertext Markup Language，HTML）。图源位于figures，软件关系和流程使用Mermaid，空间示意使用可缩放矢量图形（Scalable Vector Graphics，SVG）。图源修改后重新导出，源码修改后重新生成阅读页，不依赖网络渲染。
