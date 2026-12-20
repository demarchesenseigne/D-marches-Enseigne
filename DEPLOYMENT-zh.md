# Démarches Enseigne 网站迁移指南

**版本** V4（原站名称 Planfaçade，页面品牌 Démarches Enseigne）
**导出日期** 2026 年 12 月 20 日
**原始发布源码提交** `c277d8c76a865a6640925c1149a33d3ea9536167`

本指南从零开始。先在 Cloudflare 分配的临时网址测试，再连接自己的域名。原 ChatGPT 网站不需要先关闭。

## 1. 三个服务分别做什么

| 服务 | 用途 |
| --- | --- |
| GitHub | 保存你拥有的源代码、版本历史和后续修改 |
| Cloudflare Workers | 让网站在浏览器中显示、处理 Contact 表单和管理后台 |
| Cloudflare D1 | 保存客户姓名、邮箱、店铺地址、选择的服务、备注、附件清单 |
| Cloudflare R2 | 私密保存客户上传的照片及设计文件 |
| Resend（以后可选） | 把新申请通知发到你的 Gmail；此版本尚未接入 |
| 自己的域名（以后绑定） | 对外的正式网址 |

客户打开 Cloudflare 网站并填写信息，Worker 将记录保存在 D1，把附件保存在 R2。你用管理员身份打开 /demandes 查看与下载。GitHub 保存代码，不保存客户资料；不要上传数据库备份或附件。

## 2. 解压，了解文件夹

压缩包解压后，进入包含 `wrangler.jsonc`、`package.json` 和本指南的根目录。

| 路径 | 内容 |
| --- | --- |
| original-sites/src/ | 15 个 HTML 页面；FR、EN、ZH、TR、AR 五种文案；价格、表格和页面生成器 |
| original-sites/public/ | CSS、交互 JS、Logo、全部网站插图、4 个 WOFF 字体及两份字体授权文件 |
| original-sites/worker/ | 原始 Worker 入口与后端表单、收件箱及附件下载逻辑 |
| original-sites/db/、original-sites/drizzle/ | 数据库结构、SQL migration（建表脚本）、Drizzle 元数据 |
| original-sites/package.json、package-lock.json | 原版依赖清单及锁定版本 |
| original-sites/app/、components/、lib/、scripts/、vendor/ | 原版框架、组件、构建配置和所需辅助文件 |
| cloudflare/ | 独立 Workers 入口、静态文件拷贝脚本 |
| web/ | 15 页与完整静态资源，可本地打开 index.html 预看外观 |
| wrangler.jsonc | 自有 Cloudflare 的部署与数据绑定配置 |
| package.json、package-lock.json（根目录） | 独立部署版锁定依赖，使用 Wrangler / Miniflare |
| tests/ | 迁移兼容性测试 |
| SOURCE_SHA256SUMS.txt | 原始每个文件的 SHA-256 校验值 |

原版带有 ChatGPT Sites 专用框架与登录适配。独立部署运行根目录的轻量 Worker，直接复用原始页面文件、静态素材、价格和后端业务代码。没有修改网页内容、排版、字体或原有图片。

## 3. 第一次在自己的电脑运行

### 安装工具

- 到 [Node.js](https://nodejs.org/) 安装 Node.js 24 LTS（项目要求 Node >= 22.13.0），自带 npm。
- 到 [GitHub Desktop](https://desktop.github.com/) 安装 GitHub Desktop（可选，用来图形化管理 GitHub）。
- Mac 在 Launchpad 或 Spotlight 打开“终端”（Terminal）。Windows 可以打开 PowerShell。

在 Mac 上，可在终端输入 `cd `（末尾一个空格），将解压后的工程文件夹拖进终端，回车。终端当前目录必须是上面的根目录。可以用 `ls` 检查是否有 wrangler.jsonc。

然后逐行运行：

```bash
node -v
npm ci
npm test
```

npm ci 从 npm 公共软件包仓库下载依赖。不要把 node_modules 上传到 GitHub。

如需运行真正的本地 Workers 模拟测试（不会部署或访问你的远程数据库）：

```bash
npm run test:runtime
```

如需自己在浏览器测试：

1. 将 `.dev.vars.example` 复制为根目录的 `.dev.vars`。
2. 在文本编辑器填写 `ADMIN_PASSWORD=` 后面的值，使用密码管理器生成的独立 32 字符或更长的随机 ASCII 密码。密码不能为空，不要将文件上传。
3. 在根目录运行：

```bash
npm run db:local
npm run dev
```

4. 打开终端打印的 localhost 网址（通常是 http://localhost:8787）。从 Contact 页面提交一条虚拟申请。
5. 在相同地址后加 `/demandes`，浏览器弹出认证窗口。用户名是 `admin`，密码是你刚才自行设置的值。
6. 测试完按 Ctrl+C 停止开发服务器。

本地测试的数据独立保存在 .wrangler/，不会进入生产数据库。初始 wrangler.jsonc 中全零开头的数据库 UUID 只是占位值，允许用于本地模拟，远程部署前必须替换。

## 4. 创建自己 Cloudflare 的数据库和附件空间

到 [Cloudflare Dashboard](https://dash.cloudflare.com/) 登录自己的账户。开通 Workers、D1 与 R2；R2 可能要求先启用服务和计费资料，请查看当前套餐规则。

根目录终端运行：

```bash
npx wrangler login
```

浏览器会要求授权 Wrangler 使用你的 Cloudflare 账户。选择你自己的账户。如果本账户已有同名资源，先确认是否为本网站所用，避免覆盖别的项目。

### D1 数据库

```bash
npx wrangler d1 create demarches-enseigne
```

记录终端返回的数据库 UUID。用文本编辑器打开根目录 wrangler.jsonc，把 `database_id` 的示例值换成你的 UUID。如果 Wrangler 询问是否更新配置，可以手动拒绝该自动变更，并自行按原有结构填入 UUID，保留绑定名 DB 和 migrations_dir（original-sites/drizzle）。如需 EU 数据驻留，在创建之前查看 D1 jurisdiction 选项；不要在已经建立的数据库上重复创建。

然后执行真实建表：

```bash
npm run db:remote
```

此命令仅在你选定的远程 D1 上应用未执行的 SQL migration。表名 demandes。

### R2 附件存储

```bash
npx wrangler r2 bucket create demarches-enseigne-files
```

确保 wrangler.jsonc 内的 `bucket_name` 与实际桶名一致，绑定名保持 BUCKET。如果选择数据管辖区（例如 EU），对应绑定配置也要按 R2 文档配置 jurisdiction。

保持 bucket 私密，不启用公开 R2.dev URL，也不给桶绑定公开域名。客户的附件通过获得管理员权限的 Worker 下载。此项目通过原生绑定访问 D1 与 R2，不需向源码写入数据库密码或 R2 API Key。

## 5. 第一次部署

确认数据库 UUID、D1 / R2 名称及绑定正确，执行：

```bash
npm run deploy
```

该命令先将原始页面和静态素材原样复制到 web/，再由 Wrangler 运行部署。终端会显示一个自己的 Workers 项目地址，形式通常为：
`https://demarches-enseigne.<你的 Workers 子域名>.workers.dev`

独立版的公共页面默认可以访问；若想在测试期间限制访问，请在 Cloudflare 设置访问控制（注意后续面向客户时应开放公共页面）。此操作与原 ChatGPT 网站独立。

紧接着配置管理员密码：

```bash
npx wrangler secret put ADMIN_PASSWORD
```

按终端提示输入你在密码管理器新生成的、至少 32 个字符的随机 ASCII 密码；不要复用本地测试密码。此密码只保存在你的 Cloudflare Secret 和密码管理器。也可在 Worker Settings 的 Variables and Secrets 中将名字 ADMIN_PASSWORD、类型 Secret 添加并部署生效。

### 必测

1. 用无痕窗口打开新首页、价格页、Contact、各语言页面。
2. 从价格页选择套餐，确认 Contact 自动选中同一套餐（780 €、880 €、1 050 € 含税）。
3. 以虚拟资料提交无附件申请，确认收到了申请编号。
4. 再提交一个虚拟申请，上传一张非私人测试照片和 PDF。照片 1 张、补充文件最多 5 份，总计不超过 20 MB。
5. 打开 `https://你的新站地址/demandes`，管理员用户名 admin，密码为上一步设置的 Secret。核对数据，下载测试附件。
6. 退出认证或另开无痕窗口。未认证时 /demandes 和 /api/document 必须要求登录，不能直接返回记录和附件。
7. 核对 Cloudflare D1、R2 面板。确认测试记录与文件保存成功，再处理正式业务。

原始后端按名称、邮箱、地址、服务、文件大小和文件类型做基本服务器校验。独立版加上 HTTPS 后台密码保护，无凭据或未配置密码时不开放后台。建议正式公开前增加 Cloudflare 对表单和后台路径的限流、防垃圾提交和备份安排，并完善隐私声明/数据保留政策。文件类型校验不等于病毒扫描。生产账户未在此次导出中接入。

## 6. 上传 GitHub 并连接 Cloudflare 自动部署

先确保根目录中 `wrangler.jsonc` 内使用的是你的 D1 UUID 及 R2 桶名，而不是占位值。请勿上传真实密码文件。

### 使用 GitHub Desktop（适合新手）

1. 登录 GitHub Desktop，选择 File > Add Local Repository，选中解压后的工程文件夹。
2. 如果提示该目录还不是 Git 仓库，可选择创建仓库（确保工程根目录就是仓库根目录，避免多套一层同名目录）。
3. 确认 Changes 列表没有 .dev.vars、.env、node_modules、.wrangler、私人附件或数据库文件。根目录 .gitignore 已配置忽略这些；不要强制添加它们。
4. 提交（Commit）初始版本，使用 Publish repository，仓库名建议 demarches-enseigne，保持 Private 私有。
5. 去 github.com 查看代码。应直接看到本指南、wrangler.jsonc、package.json、original-sites、cloudflare 等。

若你更习惯终端，先在 GitHub 创建空的私有仓库（不选择自动添加 README），在工程根目录运行以下命令，并将 YOUR_USERNAME 替换为自己的用户名：

```bash
git init -b main
git add .
git status --short
git commit -m "Import Demarches Enseigne V4"
git remote add origin https://github.com/YOUR_USERNAME/demarches-enseigne.git
git push -u origin main
```

如 GitHub 需要登录，请按其认证流程操作，不要将 GitHub token 写进源码。

### 在 Cloudflare 连接仓库

在 Cloudflare 界面进入 Workers & Pages，点开已经部署好的 demarches-enseigne Worker，进入 Settings > Builds > Connect，授权 GitHub，选择你的私有仓库和 main 分支。

| 配置项 | 填写 |
| --- | --- |
| Worker name | demarches-enseigne（与 wrangler.jsonc 一致） |
| Production branch | main |
| Root directory | 仓库根目录（留空或 .） |
| Build command | 留空（部署脚本会构建 web/） |
| Deploy command | npm run deploy |
| Node.js | 使用项目要求的 Node >= 22.13.0，推荐 24 LTS；构建环境不足时设 NODE_VERSION=24 |

后续 push 到 main 会触发构建部署，运行时 Secret 在 Cloudflare 中维护；构建环境变量和运行时 Secret 分开。D1 schema 迁移是独立命令，当前无需每次部署自动执行。不要在 original-sites/ 中运行部署，因为它是原版备份。

## 7. 正式域名（可以之后做）

在你拥有域名、DNS zone 已在 Cloudflare 激活之后，进入 Worker 的 Settings > Domains & Routes > Add > Custom Domain，填入正式域名。Cloudflare 会为已激活 zone 上的自定义域名配置相应路由和证书。

建议先完成第 5 步功能验证，再启用正式域名。正式访问使用 HTTPS；启用适当的 HTTPS 重定向和访问保护。仅验证临时网址时不需要购买域名。

## 8. 功能迁移情况与 Gmail、支付

| 功能 | 迁移结果 / 行动 |
| --- | --- |
| 首页、服务价格、Contact、FAQ、流程、五种语言 | 原始内容，迁移版已复制；FAQ 和流程仍是首页区块 |
| 价格和表单联动 | 原始交互代码和后端定价规则保留 |
| 表单数据 | 需创建并绑定自己的 D1，应用 SQL migration |
| 附件 | 需创建并绑定自己的私密 R2 |
| 管理后台 /demandes、下载 /api/document | 迁移版已增加独立身份检查。原 ChatGPT Sites 的登录不能直接搬到自己的 Worker；使用 admin/自设 Secret。可进一步接入 Cloudflare Zero Trust Access，若改用 Access 须验证签名及受众，不能只信任用户能伪造的请求头 |
| 原站历史客户记录 / 附件 | 此次只导出结构和代码，不拷贝生产 D1 记录、R2 文件或平台 Secret。如已有真实申请，应在得到授权导出数据后单独迁移，并保留每条记录 UUID 与 R2 对象路径关系（UUID/序号）。正式切换前确认数据完整 |
| Gmail 通知 | 目前表单只保存到网站后台。页面显示 demarchesenseigne@gmail.com，可供客户直接联系。自动通知没有接入，迁移不会自动获得邮件功能 |
| 在线付款 | 尚未开发。未来可接 Stripe Checkout 和经过签名验证的支付回调 |

如果你希望每笔新申请都能收到 Gmail 通知，后续可用 Resend。Resend 是邮件 API 服务，无须在电脑上安装软件。需要注册自己的账户、验证发送域名的 DNS 记录、生成仅发送权限的 API Key，并存为 Cloudflare Secret（例如 RESEND_API_KEY）。后端在申请成功写入数据库后调用该 API，发一封给 demarchesenseigne@gmail.com 的通知。保留后台为主要记录来源，邮件发送失败不能导致申请丢失。附件建议在受保护后台下载，不通过邮件公开链接。这个功能需要另行开发及测试。

原站没有依赖 ChatGPT 处理普通表单提交。部署到自己账户后，访问网站、提交、查收资料由 Cloudflare 处理，不消耗 ChatGPT 对话额度。

## 9. 以后怎么维护

- 调整文案：原始五语内容在 original-sites/src/ 的 fr.mjs、en.mjs、zh.mjs、tr.mjs、ar.mjs、pricing-*.mjs、contact-copy.mjs。
- 调整统一价格：original-sites/src/catalogue.mjs。
- 调整页面样式：original-sites/public/*.css。
- 内容源修改后，运行 `npm run regenerate` 生成 15 页，再运行 `npm test`，提交相关文件。日常部署的 `npm run build` 只复制已生成页面，不会重新写原始文件。
- 已施行的数据库 migration 不要直接改写；新增字段时增加新的 SQL migration。备份代码和数据库、文件附件是不同的工作。
- 不要在 GitHub 中提交 API 密钥、密码、客户资料或运行时缓存。应使用 Cloudflare Secret 和受权限控制的数据备份。

## 10. 官方资料

以下链接用于核对部署操作（2026-12-20）：

- [Wrangler 静态资源与绑定](https://developers.cloudflare.com/workers/static-assets/binding/)
- [D1 CLI 与迁移命令](https://developers.cloudflare.com/workers/wrangler/commands/d1/)
- [R2 创建及 Workers API](https://developers.cloudflare.com/r2/get-started/workers-api/)
- [Workers Secrets 与环境变量](https://developers.cloudflare.com/workers/configuration/environment-variables/)
- [Cloudflare 与 GitHub 连接](https://developers.cloudflare.com/workers/ci-cd/builds/)
- [Workers Builds 设置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- [Cloudflare 自定义域名](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- [Resend 与 Cloudflare Workers](https://resend.com/cloudflare)

详细验证记录参阅 VERIFICATION.md。此次没有登录你的 GitHub 或 Cloudflare，没有购买域名、创建远程资源、部署到你的账户或改变当前网站。
