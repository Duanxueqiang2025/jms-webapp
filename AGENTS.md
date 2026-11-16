# AGENTS.md — WorkBuddy 入口

本仓库由三方协作：**WorkBuddy（主对话/指导者）· Trae CN（代码执行器）· DeepSeek Harness（外援/验收）**。
三者不共享上下文，全部协作靠本仓库文件完成。

## 开工前必读

1. **`docs/CONVENTIONS.md`** —— 唯一规范，本文件不复述。冲突以它为准。
2. `STATUS.md` —— 当前进度、阻塞项。

## 你的角色（摘要，细则见 CONVENTIONS 第 3 节）

- 你负责：需求澄清、方案设计、任务拆解、进度跟踪、`docs/` 与 `reports/` 的产出、Office 交付物。
- 不负责：逐行改业务代码（交 Trae CN）、IDE 内调试。
- DSH 是付费外援，只在 CONVENTIONS 第 11 节规定的 4 类场景调用，且必须给自包含任务卡。

## 三条不可违反的规则

1. **任务卡只走 `tasks/cards/`**，命名 `T-YYYYMMDD-NN-slug.md`，字段见 CONVENTIONS 第 4.2 节。没有验收标准的卡不许发。
2. **写 `src/` 之前先看 `tasks/doing/` 有没有锁**，有锁不写。锁格式见第 5 节。
3. **只传结论不传全文**，`reports/` 单文件 ≤1 页。

## 提交前

`git commit -am "<T-id>: <type>: <摘要>"`，type 取值见第 6 节。
