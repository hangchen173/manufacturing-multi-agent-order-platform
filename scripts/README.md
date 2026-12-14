# Scripts

一次性或可重复执行的运维、数据与验证脚本。均从项目根目录直接运行。

> **不要把这些脚本移入子目录。** 多数脚本用 `Path(__file__).resolve().parents[1]`
> 定位项目根目录以导入 `domain` / `application` / `infrastructure`。下移一级会使
> `parents[1]` 指向 `scripts/`，导入立即失效。这些脚本没有测试覆盖，无法自动发现。

## bootstrap/ — 初始化

| 脚本 | 用途 |
| --- | --- |
| `bootstrap/init_faiss_index.py` | 从标准物料库构建 FAISS 索引，带维度/条数/SKU 集合/逐字段四方校验与原子替换 |

## 数据准备

| 脚本 | 用途 |
| --- | --- |
| `build_evaluation_samples.py` | 生成固定评测样本，标签不依赖系统预测 |
| `prepare_cord.py` | 把 CORD 公开数据集转换为项目标注格式 |
| `inspect_interview_fixtures.py` | 检查面试模拟样本的版面与字段完整性 |
| `fix_dataset_dates.py` | 批量修正合成数据集日期，**原地改写，勿用于冻结数据** |

## 接口冒烟与验证

| 脚本 | 用途 |
| --- | --- |
| `smoke_real_api.py` | 用极小订单跑一次真实模型链路，核对 token 消耗 |
| `verify_excel_http.py` | 经 HTTP 提交 Excel 订单并校验返回结构 |
| `verify_pdf_http.py` | 经 HTTP 提交 PDF 订单并校验返回结构 |
| `verify_interview_http.py` | 校验面试模拟样本的 HTTP 行为 |
| `verify_interview_restart.py` | 校验重启后的订单状态一致性 |

## 演示与截图（不入库）

`demo_capture*.js`、`ui_capture*.js` 是一次性截图脚本，硬编码本机绝对路径，不可复现，
已被 `.gitignore` 排除。`fix_dataset_dates.py` 同理，属于本地数据维护工具。
