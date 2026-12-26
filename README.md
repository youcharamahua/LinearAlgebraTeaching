<p align="center">
  <a href="https://youcharamahua.github.io/LinearAlgebraTeaching/"><img src="assets/mark.svg" width="62" alt="线代手记"></a>
</p>

<h1 align="center">线代手记</h1>

<p align="center">配合同济大学数学科学学院编《工程数学 线性代数》第七版使用的中文交互式自学教程</p>

<p align="center">
 <strong><a href="https://youcharamahua.github.io/LinearAlgebraTeaching/">在线学习 ↗</a></strong>　·　
 <a href="https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/spaces">空间图册</a>　·　
 <a href="https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/3.1">矩阵工作台</a>　·　
 <a href="https://youcharamahua.github.io/LinearAlgebraTeaching/#work">同步练习</a>　·　
 <a href="https://youcharamahua.github.io/LinearAlgebraTeaching/practice.html">无限练习</a>　·　
 <a href="https://github.com/youcharamahua/LinearAlgebraTeaching/archive/refs/heads/main.zip">离线下载</a>
</p>

[![打开线代手记，进入六章导览](docs/home.png)](https://youcharamahua.github.io/LinearAlgebraTeaching/)

<p align="center"><strong>6 章 30 节　·　30 个分节实验　·　4 个三维专题　·　167 道原创分步题　·　162 条术语释义　·　60 张公式卡</strong></p>

## 第一次学，从方格纸开始

[打开零基础第一课](https://youcharamahua.github.io/LinearAlgebraTeaching/#start)。只需会加减乘法。先从原点数到箭头尖，再把两根箭头写成两列，最后算出斜着的平行四边形面积。交换左右两列，看看为什么行列式从 5 变成 −5，面积还是 5。第一课单独保存进度，不占教材的 30 节。

1. 进入 [1.1 二阶与三阶行列式](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/1.1)。前面的例子沿用第一课的数据。点“让两列共线”再点“初始值”，对照两幅图读出高度变化。28 个滑块实验都提供这样一组对照。
2. 每节先看小例子。碰到不熟的符号，可以用例子下方的链接补先修知识。手机上有“动手试”“看例题”“做自测”“练习”四个快捷入口。第一遍可以先做到自测，之后再回看“再推一步”。
3. 自测选错时，提示针对刚选的选项，可以直接改选或展开完整解释。[收藏与笔记](https://youcharamahua.github.io/LinearAlgebraTeaching/#saved)里的待复习项会直达原题。答对后可选本节首题，或点“学完并进入”记录进度。前五章为主线，第六章选学。

## 从一个问题开始

| 你想知道什么 | 可以动手试试 |
| --- | --- |
| 两根箭头交换顺序后，有向面积为什么会变号？ | [拖动两列](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/1.1)，让橙色箭头穿过绿色箭头所在直线。 |
| 同一个方程组能有多少个解？ | [转动三个平面](https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/planes)，比较公共点、公共直线和矛盾约束。 |
| 一道消元题算到一半，怎么找到出错的那个数？ | [输入自己的增广矩阵](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/3.1)，每次只改一行，逐项比对分数。 |
| 向量没动，为什么坐标变了？ | [移动基向量](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/6.3)，看固定蓝色箭头的新坐标。 |
| 什么样的方向只伸缩、不偏离直线？ | [拖动单位向量](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/5.2)，找到特征方向，再[转动一对正交基](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/5.4)。 |
| 二次型什么时候从碗面变成鞍面？ | [改变平方项和交叉项](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/5.7)，对照顺序主子式和曲面形状。 |

> **教材范围**　以[高等教育出版社公开目录](https://xuanshu.hep.com.cn/front/book/findBookDetails?bookId=630508ea938b7cc2960ef14b)为章节依据，ISBN 978-7-04-059293-1。六章 30 节的标题与顺序已逐项对照。站内讲义、图示、练习和编号独立编写，未逐页核对原书正文、原题或书后答案。选学内容及拓展题请结合课程要求取舍。[查看核对范围与测试记录](docs/verification.md)

## 用两幅图理解四个基本子空间

[![在输入与输出空间同时旋转平面和直线，观察核与像](docs/atlas.png)](https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/spaces)

打开[四个基本子空间](https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/spaces)，拖动任一幅图，两边会同步旋转。

1. **只改变第三个输入系数。** 在初始的秩 2 情形下，输入箭头移动，输出却保持不变。移动的方向属于零空间。
2. **把目标推离列空间。** 调整“目标偏移”，观察紫色虚线。它沿左零空间的方向伸出。只要这段距离不为零，线性方程就无解。
3. **改成满秩。** 这个三阶矩阵会把三根独立的输入方向映到三根独立的输出方向。此时任意右端都能到达，且只能由一个输入到达。

一般地，对于实矩阵 $A\in\mathbb R^{m\times n}$，行空间和核位于输入空间，列空间和左零空间位于输出空间。

$$
\mathbb R^n=\operatorname{Im}(A^T)\oplus\ker A,
\qquad
\mathbb R^m=\operatorname{Im}(A)\oplus\ker(A^T).
$$

| [从二维面积到三维体积](https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/volume) | [从齐次解到非齐次解](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/4.5) |
| --- | --- |
| [![二维平行四边形及有向面积](docs/area.png)](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/1.1) | [![特解把整个核平移](docs/space.png)](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/4.5) |
| 先把二维图中的两列拖到共线，再去三维图中把高度变为零。 | 先拖动两个自由参数，再调右端。观察蓝色箭头怎样在平行的解平面间移动。 |

还可以尝试[点到平面的正交投影](https://youcharamahua.github.io/LinearAlgebraTeaching/#atlas/projection)。图中紫色虚线给出最短距离，图下可以看到垂足公式。

## 跟着矩阵工作台算一步

初次使用可在[矩阵工作台](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/3.1)选“两行入门”。点“填入下一步建议”，先预览新的一行，再点“执行”。把 $2x+5y=8$ 减去 $x+2y=3$ 的两倍，得到 $y=2$。再做一步可读出 $x=-1$。点“撤回”能回到上一步试另一种做法。

[![高斯消元的变换前后矩阵及逐项计算](docs/matrix.png)](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/3.1)

[默认方程组](https://youcharamahua.github.io/LinearAlgebraTeaching/#lab/3.1)的第一步是 $R_2\gets R_2-2R_1$。把第一行每个元素乘 2，从第二行对应位置减去，最后一列也要跟着改。

$$
\left[\begin{array}{ccc|c}1&2&-1&2\\2&5&1&9\\-1&-1&2&1\end{array}\right]
\longrightarrow
\left[\begin{array}{ccc|c}1&2&-1&2\\0&1&3&5\\-1&-1&2&1\end{array}\right].
$$

- 可以选择单步消元、连续演示，或手动执行交换、非零倍乘和倍加。每步都展示操作公式、变动的行或列、各元素怎么算出来。撤回可回到上一步。
- 选择“普通矩阵”可以手动操作行或列。选择“末列为常数列”或“右半为单位阵”时，工作台只允许整行操作，以便保持原方程的变量含义或同步求逆。
- 输入时空格分列、换行分行。支持整数、有限小数和以斜杠输入的分数，展示时分子分母上下排列。每次最多 5 行、8 列，分数化简使用整数运算。
- 在[无限练习](https://youcharamahua.github.io/LinearAlgebraTeaching/practice.html)中可以随机生成解方程、求秩、求逆与正交投影四类问题，练习手动变换、提示和完整推导。

## 章节与题量

讲义按每节一个例题、一次互动、一个即时反馈自测组织，并配有“再推一步”的证明或应用。下表只统计独立编号的同步练习，例题、自测和随机题不重复计入。

| 章 | 从讲义开始 | 小节 | 同步练习 | 代表题型 |
| --- | --- | ---: | ---: | --- |
| 一 | [行列式](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/1.1) | 5 | [23](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/1) | 逆序数、展开项、范德蒙德行列式、递推 |
| 二 | [矩阵及其运算](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/2.1) | 5 | [25](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/2) | 矩阵幂、伴随阵、矩阵方程、克拉默法则、分块 |
| 三 | [矩阵的初等变换与线性方程组](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/3.1) | 3 | [23](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/3) | 高斯消元、秩不等式、含参方程与相容条件 |
| 四 | [向量组的线性相关性](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/4.1) | 5 | [28](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/4) | 表示与无关性、极大无关组、和与交、基础解系 |
| 五 | [相似矩阵及二次型](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/5.1) | 7 | [40](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/5) | 投影、施密特正交化、重根、配方、惯性、正定性 |
| 六 | [线性空间与线性变换（选学）](https://youcharamahua.github.io/LinearAlgebraTeaching/#learn/6.1) | 5 | [28](https://youcharamahua.github.io/LinearAlgebraTeaching/#work/6) | 函数空间、换基、核与像、线性变换的矩阵表示 |
| 合计 | [所有章节](https://youcharamahua.github.io/LinearAlgebraTeaching/) | 30 | [167](https://youcharamahua.github.io/LinearAlgebraTeaching/#work) | 每节至少 4 道独立编号的题 |

## 搜索、复习与笔记

- 按 `Ctrl K`、`⌘ K` 或 `/` 打开搜索。输入 `3.2` 进入矩阵的秩，输入 `3-2` 找第三章本站第 2 题。搜索也覆盖术语、公式、讲义、图册与实验。
- [题库](https://youcharamahua.github.io/LinearAlgebraTeaching/#work)可以按章节、题型标签、掌握状态筛选。选“每节首题”得到 30 道入门题。逐次点击“给我提示”，先看入手点和公式，再看计算、答案及核对。每道题都能返回相关讲义与实验。
- [术语词典](https://youcharamahua.github.io/LinearAlgebraTeaching/#terms)可以切换到记忆卡模式。[公式速览](https://youcharamahua.github.io/LinearAlgebraTeaching/#formula)在每条公式下都给出适用条件。组合数可在 $\binom nk$ 和 $C_n^k$ 之间切换。
- [收藏与笔记](https://youcharamahua.github.io/LinearAlgebraTeaching/#saved)会保留标记的讲义、题目和需要复习的自测。笔记支持 Markdown 与 `$公式$`。记录保存在当前浏览器，清理网站数据、切换设备或从在线版改用本地版后不会自动同步。
- 手机端可用左上角打开侧栏。长公式能横向滑动，图表可放大，二维实验可拖端点，三维场景可拖动旋转。右上角可切换深色模式。

<details>
<summary>手机上的矩阵工作台</summary>
<p align="center"><img src="docs/phone.png" width="320" alt="手机纵向显示消元前后和逐项计算"></p>
</details>

## 离线使用与项目结构

下载完整仓库并解压，保留原有目录结构，使用现代浏览器打开 `index.html`。随机出题页也可以单独打开 `practice.html`。数学排版、图标、字体、绘图和全部内容都在本地，无需服务器、账户或网络连接。右上角“章节对照”可以选择你有权使用的本地 PDF，并按你输入的实际页序打开。阅读器是否支持跳页取决于浏览器，文件不会上传。

| 文件 | 用途 |
| --- | --- |
| `assets/start.js`、`data/coaching.js` | 零基础第一课、30 节入门算例、先修链接和 60 条自测错选提示 |
| `data/course.js`、`data/insights.js` | 讲义、证明、术语、公式和随堂自测 |
| `data/work.js` | 原创同步练习与双向知识关联 |
| `assets/labs.js`、`assets/geometry.js`、`assets/atlas.js` | 分节实验、二维与三维绘图、空间专题 |
| `assets/matrix.js`、`assets/practice.js` | 矩阵工作台与随机练习 |
| `tests/` | 可重复运行的内容、运算和浏览器检查 |

站点代码以 [MIT](LICENSE) 许可提供，导航和阅读界面沿用[概率手记](https://github.com/youcharamahua/ProbabilityTheoryTeaching)的开源代码。KaTeX、Markdown-it 和图标的许可见 [vendor](vendor)。教材及出版社相关资源的权利归各自权利人，仓库中不含教材扫描件或配套答案。

[报告问题](https://github.com/youcharamahua/LinearAlgebraTeaching/issues)时，请附上小节或本站题号及出错的步骤，便于定位和复核。
