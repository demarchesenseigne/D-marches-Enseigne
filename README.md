# Démarches Enseigne — V4 migration package

完整源码导出自当前 Planfaçade / Démarches Enseigne 正式发布版本 **V4**（2026-12-20 巴黎时间）。

- 部署指南（中文）：[DEPLOYMENT-zh.md](DEPLOYMENT-zh.md)
- 迁移兼容性与验证记录：[VERIFICATION.md](VERIFICATION.md)
- 原始版本文件校验：[SOURCE_SHA256SUMS.txt](SOURCE_SHA256SUMS.txt)

`original-sites/` 中保留完整原始 Git 文件树、HTML、CSS、JavaScript、插图、字体和授权文本、五种语言文案、后端 Worker、D1 SQL 与项目依赖配置。它是未改动的备份。
`cloudflare/` 和根目录的配置为独立部署准备。使用根目录运行命令。
`web/` 是原 HTML 与公开资源的原样副本，可打开其中 `index.html` 查看静态外观；表单和后台需要 Worker。

不要将 ZIP 文件本身上传到 GitHub，先解压，把本目录的文件作为仓库内容。不要运行 original-sites 目录里的托管平台专用部署脚本。

该包没有真实密码、API 密钥、原站客户数据、R2 客户附件或 Git 历史。原站未被修改、公开或停用。
