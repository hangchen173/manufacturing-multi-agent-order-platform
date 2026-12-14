# 系统分支运行手册

## 启动前检查

```bash
git switch system
git status --short
test -f .env || cp .env.example .env
docker compose config
```

`.env` 中至少需要设置 `POSTGRES_PASSWORD` 和 `QWEN_API_KEY`。密钥只放在本地 `.env`，不提交到 Git。

## 启动系统

```bash
docker compose up -d --build
docker compose ps
```

访问 `http://localhost:8080`，后端就绪检查使用 `/api/ready`。

## 迭代代码

后端代码变化后运行以下命令。

```bash
docker compose up -d --build api
docker compose logs --tail=100 api
```

前端代码变化后运行以下命令。

```bash
docker compose up -d --build web
docker compose logs --tail=100 web
```

只修改环境变量时重启服务即可。

```bash
docker compose up -d
```

## 发布检查

```bash
.venv/bin/python -m unittest discover -s tests -v
docker compose build api web
docker compose up -d
docker compose ps
curl --fail http://localhost:8080/api/health
```

检查通过后提交代码并创建 `system-vX.Y.Z` 标签。补丁版本用于修复，次版本用于向后兼容的功能增加，主版本用于架构或接口不兼容变更。

## 停止与清理

```bash
docker compose down
```

这条命令保留 PostgreSQL 命名卷。只有确认需要清空本地订单数据时才执行 `docker compose down -v`。

