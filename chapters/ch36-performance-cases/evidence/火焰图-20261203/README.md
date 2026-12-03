# 阿里云压测火焰图

这些图使用专用机上的实际调用栈。2026 年 12 月 3 日用 Eclipse Temurin Java 开发工具包（Java Development Kit，JDK）25.0.5.1+2 对启动、分配与回收、线程、堆外内存、诊断和微基准补采。第 34、35 章的两张图直接使用 12 月 2 日的飞行记录。对应的完成量、耗时和失败记录见[压测报告](../../../../执行记录/2026-12-02-阿里云压力测试报告.md)。

## 怎样读图

在浏览器打开图后，悬停查看方法名和数值，点击栈帧放大，用左上角的搜索按钮或树视图追踪调用路径。横向位置不表示先后顺序。每张图都使用自己的总量作为宽度，比较两张图时同时查看下文的样本数或字节数。

| 图上单位 | 宽度表示 |
| --- | --- |
| `samples`，处理器样本 | 采样窗口中，处理器上观测到该调用栈的权重。 |
| `samples`，墙钟样本 | 按墙钟间隔采到的线程栈权重，可包含等待。已卸载的虚拟线程不能从载体样本反推。 |
| `bytes` | 对应调用栈的累计采样分配字节。释放后的内存量仍看同阶段内存账本。 |
| `ns` | 纳秒。锁图是多个线程的竞争等待时间之和，因此可以超过程序的墙钟用时。 |

## 启动与提前处理缓存

第 30、31、36.2 节使用同一 `CacheJourney add` 和 32—64 兆二进制字节（mebibyte，MiB）堆。部署开关各三次，沿用同一个缓存文件。三次打开均在日志中确认，程序结果均为 `1800390000`。

| 阶段 | 图与权重 |
| --- | --- |
| 提前处理（Ahead-of-Time，AOT）训练 | [训练](startup-train-cpu.html)，786 个处理器样本 |
| 缓存装配 | [装配](startup-assembly-cpu.html)，326 个进程外处理器样本，能看到归档工作线程的重定位路径 |
| 部署关闭缓存 | [关闭](startup-off-cpu.html)，393 个处理器样本 |
| 部署启用缓存 | [启用](startup-on-cpu.html)，107 个处理器样本 |

部署使用 1 毫秒处理器采样，窗口从进程内采样器开始到退出。装配由外置 `perf` 从命令启动时采集，目标频率为 499 赫兹，两种采样器的样本总数按各自口径阅读。采样器启动会影响就绪时点，原压测报告中的开关缓存计时来自独立轮次。

## 分配与回收

第 36.4 节固定三对新建、复用对照。每轮含 10,000 次预热和 40,000 次测量。分配采样间隔为 32 千二进制字节（kibibyte，KiB），从虚拟机启动后开始。

| 模式 | 火焰图 | 累计采样权重 |
| --- | --- | --- |
| 每次新建数组 | [新建数组](array-allocate-bytes.html) | 595,590,032 字节，其中 `CaseWorkload.allocation` 下为 594,017,171 字节 |
| 复用数组 | [复用数组](array-reuse-bytes.html) | 2,621,435 字节，其中 `CaseWorkload.allocation` 下为 1,048,574 字节 |

图中包含预热、测量和启动时的分配。它与压测报告中按线程读取的 40,000 次实际测量区间口径不同。

第 21—24 章堆档对照使用同一 `ConcurrentCycleJourney`，每轮累计载荷 204 MiB。下表每个单元格为该轮 2 毫秒间隔的处理器样本数。

| 收集器 | 128 MiB | 64 MiB | 32 MiB |
| --- | --- | --- | --- |
| Garbage-First（G1） | [139](collector-g1-128.html) | [131](collector-g1-64.html) | [173](collector-g1-32.html) |
| Z 垃圾收集器（Z Garbage Collector，ZGC） | [179](collector-zgc-128.html) | [158](collector-zgc-64.html) | [184](collector-zgc-32.html) |
| Shenandoah `satb` | [157](collector-shenandoah-satb-128.html) | [361](collector-shenandoah-satb-64.html) | [229](collector-shenandoah-satb-32.html) |
| 分代 Shenandoah | [159](collector-shenandoah-generational-128.html) | [167](collector-shenandoah-generational-64.html) | [225](collector-shenandoah-generational-32.html) |

- ZGC 64 MiB 的两档进程数各完成 12 个进程。每档合并同组实际采样。[串行，2030 个样本](zgc-serial-cpu.html) · [两路并行，2120 个样本](zgc-parallel-cpu.html)
- 堆耗尽两轮采用进程外采样，失败前保留用户态调用栈。Epsilon 128 MiB 对照正常退出。失败原因和回收事件以对应日志为准。[G1 24 MiB 失败，53 个样本](g1-24-failure-cpu.html) · [Epsilon 32 MiB 失败，65 个样本](epsilon-32-failure-cpu.html) · [Epsilon 128 MiB 正常，168 个样本](epsilon-128-cpu.html)

## 线程并发与等待

第 25—29、36.6.1 节使用原先的 64 项固定任务与四路等待预算。墙钟采样间隔为 5 毫秒。四个预算组各有 48 个进程，均完成 3072 项。

| 模式 | 墙钟火焰图 |
| --- | --- |
| 在锁内等待 / 缩小持锁范围 | [锁内等待，3364 个样本](locks-locked-wall.html) · [缩窄，356 个样本](locks-narrow-wall.html) |
| 单进程串行批次 | [平台线程，48,164 个样本](thread-one-platform-budget-wall.html) · [虚拟线程，50,648 个样本](thread-one-virtual-budget-wall.html) |
| 两路并行批次 | [平台线程，46,931 个样本](thread-two-platform-budget-wall.html) · [虚拟线程，53,384 个样本](thread-two-virtual-budget-wall.html) |

锁内等待轮另记录了 36 个监视器竞争事件，累计等待约 12.84 秒。第 28 章的两个单载体轮用 10 毫秒墙钟间隔采样，原本地回调的固定原因见压测报告。本地线程额度失败图只覆盖退出前的处理器调用栈，失败栈另在异常记录中。[锁竞争图](locks-locked-blocked.html) · [监视器模式](carrier-monitor-wall.html) · [本地回调模式](carrier-native-wall.html) · [任务额度 15，49 个处理器样本](thread-limit-external-cpu.html)

## 堆外内存与控制组容量

第 36.5 节保留了统一持有与逐次关闭的同源分配栈，两轮都调用 32 次固定分配。本地内存跟踪（Native Memory Tracking，NMT）开启时，两轮的主分配栈分别累计 8,389,184 字节。96 MiB 控制组轮的同一路径累计 8,388,608 字节，程序正常结束。图筛选保留经过 `CaseWorkload.nativeMemory` 的原生分配栈，小额运行时分配仍可在图中展开。

| 轮次 | 火焰图 |
| --- | --- |
| 相同堆外请求，改变关闭时点 | [统一持有](native-retained-bytes.html) · [逐次关闭](native-scoped-bytes.html) |
| 96 MiB 控制组，正常结束 | [原生分配字节](cgroup-96m-bytes.html) |
| 36 MiB 控制组，正常结束 | [进程外处理器样本，48 个](cgroup-36m-external-cpu.html) |
| 28 MiB 控制组，内核发出信号 9 | [终止前进程外处理器样本，52 个](cgroup-28m-external-cpu.html) |

分配火焰图显示两种生命周期申请了相同规模的本地内存。存留时间和关闭后的变化见压力报告里的 `Other` 内存账本。28 MiB 的栈按 Java 进程号从外置采样提取，并与内核同进程号的终止事件关联。其范围到终止前为止。

## 诊断与微基准

第 33—36 章诊断组在基础、默认飞行记录和分析用飞行记录三个配置中，各用同一套 2 毫秒处理器采样补跑 12 个进程。每个配置均完成 240,000 次数组测量和 384 个等待任务。加采样器的这些轮次用于定位热点，原报告中的诊断成本来自 12 月 2 日的独立对照。

| 对照 | 火焰图 |
| --- | --- |
| 三种记录配置 | [基础输出，836 个样本](recording-base-cpu.html) · [默认记录，5983 个样本](recording-default-cpu.html) · [分析记录，5923 个样本](recording-profile-cpu.html) |
| 第 34、35 章原始记录 | [请求监视器等待累计 206.317 毫秒](diagnostics-monitor-wait.html) · [计算窗口处理器时间，498 个样本](diagnostics-cpu-time.html) |
| 第 36.3 节微基准 | [微基准两个进程，30,363 个样本](jmh-work-cpu.html) |

第 35 章的 498 个处理器时间样本中，496 个以 `BoundedSymptoms.cpu` 为栈顶。原 JDK 飞行记录器（JDK Flight Recorder，JFR）另记丢失 1 个样本。微基准采样轮使用 Java 微基准工具（Java Microbenchmark Harness，JMH）1.37，两个独立进程各完成三项测量。整个基准的墙钟用时为 61.71 秒。采样包含预热和测量，29,919 个样本经过计算的基准桩。

## 采样来源与复核

服务器为 `linux-aliyun`，Linux 5.10.134、x86-64、两个逻辑处理器。使用工作树 `52f713c` 已编译的入口。进程内采样及本地离线火焰图用 async-profiler 4.6，短故障和缓存装配另用 Linux `perf`。所有页面都是可独立打开的超文本标记语言（Hypertext Markup Language，HTML）文件。[采样器选项](https://github.com/async-profiler/async-profiler/blob/v4.6/docs/ProfilerOptions.md) · [版本及发行包](https://github.com/async-profiler/async-profiler/releases/expanded_assets/v4.6) · [FlameGraph 栈合并工具](https://github.com/brendangregg/FlameGraph/blob/a8d807a/stackcollapse-perf.pl) · [查看器许可](LICENSE-async-profiler.txt)

每张图都登记了输入和权重。多轮图先合并同一场景的飞行记录数据块，再验证所有事件均进入转换。外置采样生成的图按用户态 `cpu-clock` 样本计数，控制组图剔除了同进程号执行 Java 前的启动器样本。详细命令、正常和异常退出、原始记录与折叠栈在归档中。[采样清单](采样清单.tsv) · [原始证据索引](../../../../执行记录/evidence/逐章复核-20261202/火焰图原始证据.md)
