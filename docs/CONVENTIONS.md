# CONVENTIONS.md — 项目规范单一真源

> 本文件是 `F:\deepseek` 仓库的唯一规范。`AGENTS.md`（WorkBuddy）与 `.trae\rules\project_rules.md`（Trae CN）**只做引用，不得复制内容**。
> 任何工具发现规则冲突，以本文件为准；要改规则，只改这里。
> 版本：v1.0　生效日期：2026-11-16

---

## 1. 适用对象

三个协作方：**WorkBuddy**（主对话/指导者）、**Trae CN**（代码执行器）、**DeepSeek Harness**（下称 DSH，外援/验收）。

三者互不共享上下文。**所有跨工具约定必须落在本仓库文件里，口述内容不算数。**

---

## 2. 仓库结构（权威版）

```
F:\deepseek\
├─ docs\                      # 需求、方案、规范、交付文档（WorkBuddy 主写）
│   └─ CONVENTIONS.md         # 本文件
├─ src\                       # 全部代码（Trae CN 主写）
├─ tasks\
│   ├─ cards\                 # 任务卡唯一实体位置（不移动）
│   ├─ inbox\                 # 待接单（卡头状态 = inbox）
│   ├─ doing\                 # 执行中（含 <T-id>.lock）
│   └─ done\                  # 已完成（卡头状态 = done）
├─ reports\                   # 结论、评审、验收记录（一页以内，不放全文）
├─ assetsys\                  # 资产管理系统 V2.0 原始资料（只读，勿改）
├─ AGENTS.md                  # WorkBuddy 入口（引用本文件）
├─ STATUS.md                  # 状态看板
└─ .trae\rules\project_rules.md  # Trae CN 入口（引用本文件）
```

### 2.1 任务卡的实际存放（覆盖上图歧义）

**卡文件只有一份，物理位置固定在 `tasks/cards/`。** 状态通过卡头的 `状态:` 字段和 `doing\<T-id>.lock` 表达，不靠移动文件。理由：移动会让三个工具看到不同的路径，容易各写一份。

---

## 3. 角色与写入边界

| 角色 | 可写 | 禁止写 |
|---|---|---|
| WorkBuddy | `docs\`、`tasks\`、`reports\`、`STATUS.md`、`AGENTS.md` | `src\` 内的业务代码、`assetsys\` |
| Trae CN | `src\`、`reports\<T-id>.md` | `docs\`、`tasks\`（除更新自己卡的 `状态` 与写 `.lock`）、`assetsys\` |
| DSH | `reports\` | 其余全部（默认沙箱不可写 F 盘，需要写时由另两方代劳） |

**边界之外的写入必须先开一张卡，不许"顺手改"。**

---

## 4. 任务卡规范

### 4.1 命名

```
T-YYYYMMDD-NN-<kebab-slug>.md      例：T-20261116-01-fix-xlsx-header-garbled.md
```

### 4.2 必填字段（缺一不可发单）

| 字段 | 要求 |
|---|---|
| 目标 | 一句话，可验证。写结果，不写动作 |
| 涉及文件 | 列全路径；DSH 的卡必须精确到文件 |
| 约束 | 不改什么、不引入什么 |
| 验收标准 | 编号列表，可逐条判定通过/不通过 |
| 预算 | DSH 卡必须写轮次上限（默认 ≤2） |
| 禁止项 | 明确禁区 |
| 回报位置 | `reports\<T-id>.md` |

### 4.3 状态机

```
inbox（待接单） → doing（加锁执行中） → review（交付待验） → done（验收通过）
                                       ↘ rejected（不通过，退回重开新卡）
```

状态写在卡头的 `状态:` 字段，取值只能是上面五个词。

---

## 5. 单写者锁协议

**同一目录同一时刻只允许一个 holder。**

开工前在 `tasks\doing\<T-id>.lock` 写入：

```
holder: Trae CN
since: 2026-11-16 10:20
scope: src/export/**
task: T-20261116-01
```

规则：
1. 抢锁前先看 `tasks\doing\` 有没有同 scope 的锁，有就等，不许叠加。
2. 交卡时删除自己的 `.lock`，并更新卡头状态。
3. 锁超过 24 小时未释放，视为失效，任何人可在卡上追加 `[锁超时回收]` 后接手。
4. `*.lock` 不进 git。

---

## 6. Git 规范

- 分支：主分支 `main`；单卡可开 `t/<T-id>`，小改直接 `main`。
- **每张卡开始前**：`git commit -am "checkpoint: before <T-id>"`
- **每张卡完成后**：`git commit -am "<T-id>: <type>: <一句话>"`
- 提交信息格式：`<T-id 或 NO-TASK>: <type>: <摘要>`
  - type 取值：`feat` `fix` `docs` `refactor` `test` `chore`
- 只有释放锁之后才允许 commit，避免交叉污染。
- 禁止 `push --force`、禁止 `--no-verify`。

---

## 7. 命名与代码约定

- 文件：kebab-case（`export-xlsx.ts`），React 组件 PascalCase（`AssetTable.tsx`）。
- 目录：kebab-case，不用中文名。
- 标识符：`camelCase`（变量/函数）、`PascalCase`（类型/类）、`UPPER_SNAKE`（常量）。
- 禁止在代码里出现硬编码的绝对路径；配置走 `.env` 或常量文件。
- 新增依赖必须先在任务卡"约束"里声明，未声明不许装。
- 提交前必须跑通项目既有测试；没有测试的项目，先补一个最小冒烟测试。

---

## 8. 文档约定

- 面向人阅读的文档放 `docs\`，文件名用中文可读名（`资产管理系统-接口说明.md`）。
- 交付给外部的正式文档用 `.docx`，由 WorkBuddy 生成，源稿 `.md` 保留在 `docs\`。
- 每份文档首行写 `> 状态：草稿/评审中/定稿　最后更新：YYYY-MM-DD`。
- 不写"总结式长文"，结论优先。

---

## 9. 端口与本地服务

| 服务 | 端口 | 谁启动 |
|---|---|---|
| Trae CN dev server | 3000 | Trae |
| WorkBuddy 预览/本地服务 | 3001 | WorkBuddy |
| 备用 | 3002 | 任意，先占先得 |

**DSH 不启动常驻服务。** 启动前先确认端口未被占用。

---

## 10. 交接与信息传递

1. 跨工具交接**只走任务卡**，禁止在对话里"顺便交代"。
2. 只传**结论**，不传原始会话、整份代码、整份方案。
3. `reports\` 里的文件 ≤1 页，格式：

```
# <T-id> 结论
结论：通过 / 不通过 / 需要决策
依据：（3 条以内）
遗留：（没有就写"无"）
```

4. 任务卡与结论必须能脱离对话独立理解——DSH 看不到前文。

---

## 11. 成本红线

| 项 | 上限 |
|---|---|
| DSH 每日任务卡 | ≤2 张 |
| DSH 单卡轮次 | ≤2 轮 |
| DSH 介入场景 | 仅限：架构评审、跨 ≥5 文件重构、卡壳 >30 分钟、Office 终稿验收 |

积分侧（WorkBuddy / Trae）承载长对话与日常执行。**积分低于 20% 时，停掉非必要调研，只保留执行。**

---

## 12. 变更流程

改规范 = 改本文件 + 在 `docs\CHANGELOG.md` 追加一行（日期 / 改了什么 / 为什么）。
`AGENTS.md` 与 `project_rules.md` 不需要同步修改，除非引用章节号变了。
