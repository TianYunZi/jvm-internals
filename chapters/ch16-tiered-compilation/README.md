# 第16章 即时编译与分层执行：源码与运行

Java开发工具包（Java Development Kit，JDK）25.0.5.0.2、HotSpot、macOS AArch64；工具显式选用下列目录。源码位于 code/chapters/ch16-tiered-compilation/src/main/java，页面阅读副本为[sources.html](sources.html)。

<h2 id="first-run">第一次跟读</h2>

在项目根目录执行以下各节命令。新开的终端也先按[附录 F 的 Java 25 环境设置](../../appendices/f-environments/appendix.html#sec-f-java25)确认 `java -version` 和 `mvn -version` 都使用 25。

运行命令会等待两个观察窗口。先在本次 `stdout.txt` 找“正常结束”，再对照两份编译队列快照。队列在采样时为空也是当时的实际状态。

## 示例与授权

CH16-E01 TieredJourney：100／200000／200000次，单线程、64兆二进制字节（mebibyte，MiB）堆，两段10秒观察窗口，正常结束；时间仅用于事件关联。

用户“执行P05”授权普通教学源码与有界机制观察；不包含测试框架、断言、故障耗尽或性能基准。只打印阶段与必要结果，不在热点内打印。所有命令在项目根目录执行；新运行目录由命令自行创建。编译只生成类文件。

## 完整命令

```sh
mvn -f code/pom.xml -B -ntp -pl :ch16-tiered-compilation -am compile
run_dir=$(mktemp -d code/chapters/ch16-tiered-compilation/target/run.XXXXXX)
printf '本次输出目录 %s\n' "$run_dir"
java -Xms16m -Xmx64m -XX:+StartAttachListener -XX:+UnlockDiagnosticVMOptions -XX:+LogCompilation "-XX:LogFile=${run_dir:?请先创建本次运行目录}/compilation.xml" -XX:+PrintCompilation -XX:+PrintInlining '-XX:CompileCommand=dontinline,org.example.jvminternals.ch16.TieredJourney::hot' -cp code/chapters/ch16-tiered-compilation/target/classes org.example.jvminternals.ch16.TieredJourney > "${run_dir:?请先创建本次运行目录}/stdout.txt" 2>&1 &
p05_ch16_pid=$!
printf '%s\n' "$p05_ch16_pid" > "${run_dir:?请先创建本次运行目录}/pid.txt"
sleep 1
jcmd "$p05_ch16_pid" Compiler.queue > "${run_dir:?请先创建本次运行目录}/queue-initial.txt"
sleep 11
jcmd "$p05_ch16_pid" Compiler.queue > "${run_dir:?请先创建本次运行目录}/queue-later.txt"
jcmd "$p05_ch16_pid" Compiler.codecache > "${run_dir:?请先创建本次运行目录}/codecache.txt"
wait "$p05_ch16_pid"
```

## 实际观察与边界

首次业务进程正常结束，最终结果-5706621994；hot普通入口第3层→第4层，另有第4层循环入口。初次附加Operation not permitted，稍后目标退出，失败保留。成功接续目录为../ch16-20261103-02，复用本轮编译与输入摘要，显式StartAttachListener；详见该目录记录。

第一轮失败采集不能声称已取得队列；第二轮另记成功证据。没有性能测量。第31章承接跨次画像／缓存，CH18承接On-Stack Replacement（OSR）与失效。

原始文本及退出情况见[evidence/runs/ch16-20261103-01/记录.md](evidence/runs/ch16-20261103-01/记录.md)。观察是具体配置的结果，不提供性能排名或跨平台保证。正式正文、本章配图、源码与相应编号在[正文](chapter.html)对照。

## 配图源与本地导出

软件流程、交互、状态和协作图以figures中的Mermaid源文件维护，帧布局使用可缩放矢量图形（Scalable Vector Graphics，SVG）；逐节分类见TASK.md。当前本机Mermaid命令行接口（Command-Line Interface，CLI）工具为12.2.0。下面在项目根目录只重新导出当前章节图源，不启动教学进程或测试；需要可启动本地离屏渲染器的权限。

```sh
for p05_diagram in chapters/ch16-tiered-compilation/figures/*.mmd; do
  mmdc -i "$p05_diagram" -o "${p05_diagram%.mmd}.svg" -c assets/mermaid.json -b '#f7fafc' -I "$(basename "${p05_diagram%.mmd}")" --no-font-embed
done
```

图源修订后必须重新导出；正文图片的自然宽度与打印宽度按新viewBox同步，相关尺寸记录见公共P05证据。截图只作验收证据，不替代绘制的图。
