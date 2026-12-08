# 2027 考研 408 & 数学一 冲刺分步急救 · 全考点增量追踪清单

> **使用说明（供后续定时任务 / 云端 Agent 增量扩充）**
> 1. 每次任务按顺序认领 1～2 个未完成专题（`- [ ]`），生成 15 条高质量真题级卡片**追加**到对应 `data/*.json` 数组末尾（切勿覆盖已有卡片）。
> 2. 每条卡片须同时包含 `scaffold`（大题脚手架 4 层）与 `trap`（细微坑点对比 3 字段），数学公式使用 LaTeX（`$...$` / `$$...$$`），易错点使用 `==高亮内容==`，代码使用标准围栏代码块（```` ```c ```` 等）。
> 3. 写入完成后校验所有 `data/*.json` 为合法 JSON，将对应条目勾选为 `- [x]`，并 `git commit && git push`。

---

## 一、首批启动专题（核心大题高频卡点双示范）

- [x] 操作系统：PV信号量同步互斥与死锁边界 -> data/ds_os.json
- [x] 高数：第二类曲面积分投影定号与高斯公式挖洞补面 -> data/math_calculus.json

## 二、408 · 数据结构与操作系统（`data/ds_os.json`）

- [x] 数据结构：链表原地逆置/快慢指针与栈队列循环判空满边界 -> data/ds_os.json
- [x] 数据结构：二叉树非递归遍历、线索二叉树前后继与哈夫曼WPL/树森林转换 -> data/ds_os.json
- [ ] 数据结构：图的最短路径(Dijkstra/Floyd)、拓扑排序与AOE关键路径活动余量 -> data/ds_os.json
- [ ] 数据结构：KMP算法next与nextval手算及模式匹配比较次数边界 -> data/ds_os.json
- [ ] 数据结构：平衡二叉树(AVL)旋转、红黑树插入染色与B/B+树分裂合并冷门细节 -> data/ds_os.json
- [ ] 数据结构：散列表开放定址/拉链法ASL成功失败计算与装填因子陷阱 -> data/ds_os.json
- [ ] 数据结构：快排划分变体、堆排序建堆调整、归并稳定性与外部排序败者树/置换选择 -> data/ds_os.json
- [x] 数据结构：408历年高频算法代码大题母题（双指针合并/循环移位/中位数/主元素/Partition/最小正整数/三元组/表达式树/顺序BST/图邻接矩阵） -> data/ds_os.json
- [x] 操作系统：CPU调度周转/带权周转计算、多级反馈队列与内核/用户级线程切换 -> data/ds_os.json
- [x] 操作系统：请求分页多级页表地址变换、TLB/Cache/缺页中断联合时延与页面置换抖动 -> data/ds_os.json
- [x] 操作系统：文件系统混合索引(i-node)最大文件计算、硬软链接与磁盘调度/FAT空闲管理 -> data/ds_os.json

## 三、408 · 计算机组成原理与计算机网络（`data/coa_net.json`）

- [ ] 计组：IEEE 754浮点数规格化/非规格化/舍入与定点加减溢出标志位(OF/CF/SF/ZF) -> data/coa_net.json
- [ ] 计组：Cache直接/全相联/组相联地址拆分、脏位写回、LRU替换与总容量位宽计算 -> data/coa_net.json
- [ ] 计组：指令系统寻址方式(变址/基址/相对转移PC偏移)与RISC/CISC定长变长编码 -> data/coa_net.json
- [ ] 计组：五段流水线数据旁路/load-use阻塞、控制冒险与硬布线/微程序控制字段长度 -> data/coa_net.json
- [ ] 计组：总线突发传输带宽、多重中断屏蔽字/响应时序与DMA周期窃取计算 -> data/coa_net.json
- [ ] 计网：物理层奈奎斯特/香农定理、曼彻斯特编码与CSMA/CD争用期最短帧长/退避算法 -> data/coa_net.json
- [ ] 计网：滑动窗口(GBN/SR)序号空间与窗口上限、交换机自学习表与VLAN/STP冷门细节 -> data/coa_net.json
- [ ] 计网：CIDR路由聚合/最长前缀匹配、IP分片MF/片偏移、ARP跨网段封装与NAT映射表 -> data/coa_net.json
- [ ] 计网：TCP拥塞控制(慢开始/拥塞避免/快恢复ssthresh)、流量控制与三次握手/TIME_WAIT状态机 -> data/coa_net.json

## 四、数学一 · 高等数学（`data/math_calculus.json`）

- [x] 高数：泰勒展开阶数精准匹配、1的无穷次方型与变限积分/递推数列单调有界极限 -> data/math_calculus.json
- [x] 高数：微分中值定理辅助函数构造(拉格朗日/柯西/双中值)与泰勒公式高阶导数证明 -> data/math_calculus.json
- [x] 高数：多元隐函数/复合函数二阶偏导、全微分判定、条件极值拉格朗日乘数与方向导数梯度 -> data/math_calculus.json
- [x] 高数：二重与三重积分极柱球坐标定限、奇偶轮换对称性与先二后一截面法 -> data/math_calculus.json
- [x] 高数：第二类曲线积分格林公式挖洞补线、斯托克斯公式与旋度/散度场论冷门考点 -> data/math_calculus.json
- [x] 高数：常数项级数敛散判别、幂级数收敛域端点/逐项求导积分求和与傅里叶级数狄利克雷收敛 -> data/math_calculus.json
- [x] 高数：常微分方程(伯努利/欧拉方程/二阶常系数特解设法与解的结构反问题) -> data/math_calculus.json

## 五、数学一 · 线性代数（`data/math_linear.json`）

- [x] 线代：抽象行列式递推/加边法、伴随矩阵/分块矩阵求逆与矩阵秩的经典不等式 -> data/math_linear.json
- [x] 线代：含参线性方程组通解结构、同解与公共解判定及向量组等价/极大无关组证明 -> data/math_linear.json
- [x] 线代：特征值特征向量反推、矩阵相似对角化充要条件与实对称矩阵正交相似对角化 -> data/math_linear.json
- [x] 线代：二次型配方法/正交变换化标准形、正负惯性指数合同判定与正定矩阵判别 -> data/math_linear.json

## 六、数学一 · 概率论与数理统计（`data/math_prob.json`）

- [x] 概率论：二维混合/连续随机变量分布函数法、卷积公式与独立性/不相关辨析陷阱 -> data/math_prob.json
- [x] 概率论：三大抽样分布(卡方/t/F)构造、协方差相关系数计算与大数定律/中心极限定理 -> data/math_prob.json
- [x] 概率论：矩估计与最大似然估计(含无驻点单调边界值)、无偏有效性及置信区间/假设检验 -> data/math_prob.json

---

## 附录：标准 JSON 卡片 Schema 规范

```json
{
  "id": "唯一短ID，如 os-pv-01 / calc-surf-01",
  "subject": "数据结构 | 操作系统 | 计组 | 计网 | 高数 | 线代 | 概率论",
  "category": "408 | 数学一",
  "topic": "对应清单中的细分专题名（不含科目前缀）",
  "title": "精炼卡片标题（12-26字）",
  "difficulty": 3,
  "frequency": "高频大题 | 必考母题 | 冷门陷阱 | 高频压轴",
  "tags": ["标签1", "标签2"],
  "default_mode": "scaffold",
  "scaffold": {
    "trigger_features": "【第0步】题干典型特征（支持 $LaTeX$、**加粗**、`行内代码`）",
    "direction_and_fallback": "【第1步】破题方向与暴力保底思路",
    "first_line_and_bounds": "【第2步】规范起手第一行与边界条件",
    "stuck_steps_or_code": "【第3步】中间最易卡壳的计算变形步骤（用 ==易错高亮== 标出）或完整核心代码"
  },
  "trap": {
    "wrong_intuition": "【正面】考场常见错误直觉 / 陷阱题干",
    "accurate_conclusion": "【背面】准确结论与原理解析",
    "mnemonic": "【背面底栏】一句话防坑口诀"
  }
}
```
