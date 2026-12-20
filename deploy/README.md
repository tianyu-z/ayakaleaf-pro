# Ayakaleaf Pro — Full TeX Live 2026 & Revision Comparison Local Deployment

This directory provides an out-of-the-box self-hosted Docker Compose deployment of **Ayakaleaf Pro 6.3.4** with full TeX Live 2026 (`scheme-full`), TeX Live 2026 package compatibility fixes, and the built-in `/revision-comparison` AI Assistant skill.

---

## Included Fixes & Enhancements / 本版本修复与增强内容

1. **Full TeX Live 2026 (`scheme-full`) In-Container Compilation / 内置完整版 TeX Live 2026**
   - Imports the complete `texlive-full:2026.1` distribution (including CJK/XeLaTeX fonts, `tgpagella`, `xifthen`, `extarticle`, `authblk`, `fancyhdr`, `microtype`, `inconsolata`, `fontawesome5`, `tcolorbox`, `natbib`, `mathpazo`, etc.) while preserving Overleaf's hardened `texmf.cnf` security settings.
   - Enables full-package LaTeX compilation directly inside the container without requiring Docker-in-Docker sibling compile containers (`SANDBOXED_COMPILES=false`).

2. **TeX Live 2026 Package Compatibility Fixes / TeX Live 2026 宏包兼容性补丁** ([`texlive-compat/README.md`](texlive-compat/README.md))
   - **`thmtools 0.76` + LaTeX 2026 `amsthm` counter alias conflict**: Fixes `Command \c@theorem already defined` when declaring theorems with shared counters under LaTeX 2026's kernel `newcounteralias` `firstaid` patch, while retaining `autoref` names.
   - **`arydshln 1.76` + modern `array` table terminator conflict**: Fixes `Extra }, or forgotten $` at the end of `tabular*` / text tables caused by `arydshln`'s legacy `$` math-mode exit when modern `array` no longer enters math mode for text tables.
   - Both patches verify upstream SHA-256 digests at build time and preserve original `.sty.upstream` files alongside patched files.

3. **AI Assistant `/revision-comparison` Skill Integration / AI 助手修订对比集成**
   - Integrates [revision-comparison-skill](https://github.com/Raiden-Zhu/revision-comparison-skill) (MIT License) into the Workbench AI Assistant (`services/web/modules/workbench/app/src/`).
   - Provides `/revision-comparison` (or `$revision-comparison`) in chat along with server-side `revision_comparison_resource` and `revision_comparison_identity` (UTF-8 SHA-256) tools.
   - Supports any OpenAI-compatible Chat Completions endpoint (`POST /chat/completions` with streaming & tool calling, such as DeepSeek or OpenAI).

4. **Zero-Config Replica-Set MongoDB & Persistent Volumes / 一键副本集数据库与持久化卷**
   - Configures MongoDB 8.0 single-node replica set (`rs.initiate` healthcheck), Redis 7 AOF persistence, and isolated named Docker volumes (`overleaf-data`, `mongo-data`, `redis-data`), bound to `127.0.0.1:18322` by default.

---

## Quick Start / 快速启动

1. **Configure `.env` / 配置环境变量**

   ```bash
   cd deploy
   cp .env.example .env
   ```

   Edit `deploy/.env` to set:
   - `OVERLEAF_INVITE_TOKEN_SECRET`: generate a random secret (e.g. `openssl rand -base64 32`).
   - `AI_BASE_URL`, `AI_MODEL`, `AI_API_KEY`: your OpenAI-compatible API endpoint and key (e.g. DeepSeek `https://api.deepseek.com/v1`).

2. **Build and Start / 构建并启动**

   - **Windows (PowerShell)**:
     ```powershell
     .\deploy\Start.ps1
     ```
   - **Linux / macOS**:
     ```bash
     ./deploy/start.sh
     ```
   - **Or directly via Docker Compose**:
     ```bash
     cd deploy
     docker compose up -d --build
     ```

3. **Create Initial Admin Account / 创建初始管理员账号**

   Open `http://127.0.0.1:18322/launchpad` in your browser on first launch to register the administrator account, then access the workspace at `http://127.0.0.1:18322`.

---

## Using `/revision-comparison` / 使用修订对比功能

Open the AI Assistant panel in any project and enter:

```text
/revision-comparison
比较 before.tex 和 after.tex，解释使用中文。
保留两个原文件，不作改写。给出修改编号、逐字 Before/After、
相关上下文和修改的影响，指出是否改变结论、数字、公式或适用条件。
先只在聊天中给出完整报告。
```

---

## Maintenance Notes / 维护说明

- **Stop services / 停止服务**: `./deploy/stop.sh` or `.\deploy\Stop.ps1` (`docker compose stop`).
- **Rebuild after local changes / 修改后重建**: `docker compose -f deploy/compose.yaml up -d --build`.
- **Custom base image / 使用自编译基础镜像**: if you build the monorepo image locally (`cd server-ce && make all`), pass `--build-arg APP_BASE_IMAGE=sharelatex/sharelatex:server-pro` when building `deploy/Dockerfile`.
- **Data safety / 数据安全**: Projects and database state live in named Docker volumes. **Never** run `docker compose down -v` unless you intend to permanently delete all projects and user data.
