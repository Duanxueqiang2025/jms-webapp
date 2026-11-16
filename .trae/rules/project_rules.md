# 项目规则（Trae CN）

本仓库由三方协作：**WorkBuddy（主对话/指导者）· Trae CN（代码执行器）· DeepSeek Harness（外援/验收）**。
三者不共享上下文，全部协作靠本仓库文件完成。

## 开工前必读

1. **`docs/CONVENTIONS.md`** —— 唯一规范，本文件不复述。冲突以它为准。
2. `STATUS.md` —— 当前进度、阻塞项。

## 你的角色（摘要，细则见 CONVENTIONS 第 3 节）

- 你负责：`src/` 内代码的编写、重构、测试、调试，本地起 dev server。
- 不负责：定义需求与验收标准、写对外文档（交 WorkBuddy）、改 `assetsys/`。
- 拿到的活必须来自 `tasks/cards/` 下的一张卡；卡里没写的改动不要做。

## 三条不可违反的规则

1. **单写者**：开工前在 `tasks/doing/<T-id>.lock` 声明占用，scope 写到目录级；交卡时删锁。格式见 CONVENTIONS 第 5 节。
2. **git 检查点**：开卡前 commit 一次，收卡后 commit 一次；提交信息 `<T-id>: <type>: <摘要>`（第 6 节）。锁未释放不许 commit。
3. **不擅自加依赖**，除非任务卡"约束"里已声明。

## dev server

固定端口 3000（WORKBUDDY 用 3001）。启动前先确认端口未被占用。

## 交付

收卡时在 `reports/<T-id>.md` 写结论（≤1 页，格式见第 10 节），并更新卡头 `状态:`。
