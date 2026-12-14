# 分支与文件边界

仓库长期只维护两条主分支。

## `system`

`system` 是可运行系统的交付分支。切换到该分支后，仓库应能直接通过 Docker Compose 启动完整系统。

系统代码、前端、Docker 配置、回归测试、部署文档和运行所需数据结构都归入这里。

日常迭代流程如下。

```bash
git switch system
git pull --ff-only
docker compose up -d --build api web
docker compose ps
```

修改后只重建发生变化的服务。

```bash
docker compose up -d --build api
docker compose up -d --build web
```

完成一轮可展示版本后创建版本标签。

```bash
git add .
git commit -m "feat: ..."
git tag -a system-v0.1.0 -m "System release v0.1.0"
git push origin system --follow-tags
```

版本标签对应一个可复现的系统状态。数据库数据和运行时上传文件保存在 Docker 挂载目录或命名卷中，不随代码提交。

## `paper`

`paper` 是本科毕业论文和后续研究分支。论文配置、研究问题、文献矩阵、实验脚本、评测结果说明和论文草稿归入这里。

论文实验必须记录以下信息。

- 使用的代码提交或 Git tag
- 数据集版本和数据指纹
- 模型、推理参数和随机种子
- 实验命令、输出目录和指标口径
- 与系统分支的差异及其对系统行为的影响

论文分支的实验代码可以验证系统设计，但不会把论文草稿和大批量实验产物带回 `system`。

## 两条分支之间的同步

系统分支修复了影响论文实验的行为后，在 `paper` 分支中显式合并对应提交，并更新论文配置表。

论文分支产生的新实验工具只有在确实改善系统运行能力时才回到 `system`。回移时必须补充系统测试和 Docker 验证。

GitHub 默认分支设为 `system`。旧开发分支 `main`、`develop`、`develop_excel` 和历史准备分支已退出开发流程，不再作为入口。新的工作只提交到 `system` 或 `paper`，每次提交说明对应的目标。`paper` 目前作为本地研究分支维护，论文材料推送到远端前须确认其可见范围。

## 文件归属

| 内容 | 归属 |
| --- | --- |
| `application/`、`domain/`、`infrastructure/`、`interfaces/` | 两条分支共享的系统实现 |
| `frontend/`、`Dockerfile`、`compose.yaml` | `system` 的可运行交付面 |
| `tests/` | 系统回归测试，论文实验相关测试可在 `paper` 扩展 |
| `docs/` | 系统运行和研究管理文档 |
| `paper/` | 论文写作、研究问题、实验设计和投稿材料 |
| `evaluation/`、`scripts/` | 可复现评测和研究实验工具 |
| `data/`、Docker 命名卷 | 本地运行数据，不提交密钥和运行产物 |

