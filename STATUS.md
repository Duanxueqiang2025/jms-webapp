# STATUS — 项目状态看板

> 谁都能改这一页，但只改事实行，不写评论。最后更新：2026-11-16

## 当前阶段

**W1 建骨架**（进度 100%）→ 下一步进入 W2 跑通代码闭环

## 已完成

- [x] 目录骨架：`docs/ src/ tasks/{cards,inbox,doing,done} reports/ .trae/rules/`
- [x] `git init` + `.gitignore`
- [x] `docs/CONVENTIONS.md` v1.0（规范单一真源）
- [x] `AGENTS.md`（WorkBuddy 入口，仅引用）
- [x] `.trae/rules/project_rules.md`（Trae CN 入口，仅引用）
- [x] 任务卡模板 `tasks/cards/_TEMPLATE.md`
- [x] 三方协作工作方案 `work/三方协作工作方案.md`

## 进行中

- 无

## 阻塞

| 项 | 阻塞原因 | 需要谁处理 |
|---|---|---|
| DSH 无法写 F 盘 | 沙箱限制在 `C:\Users\Admin\Documents\deepseek-harness\default-workspace` | 用户：启动 DSH 时把工作区指到 `F:\deepseek`，否则 DSH 只读 |

## 下一步（W2）

1. 选一个真实小需求（建议来自 `assetsys/资产管理系统V2.0建设方案`）开第一张卡 `T-20261116-01`
2. 走完：拆解 → inbox → 加锁 → 执行 → 验收 → done
3. 记录卡壳点，为 W4 复盘留素材

## 成本状态

| 项 | 今日用量 | 上限 |
|---|---|---|
| DSH 任务卡 | 0 | 2 |
| 积分侧 | — | 注意 <20% 时降级 |

## 端口占用

| 端口 | 服务 | 状态 |
|---|---|---|
| 3000 | Trae dev server | 空闲 |
| 3001 | WorkBuddy 预览 | 空闲 |
