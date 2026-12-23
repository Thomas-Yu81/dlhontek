# 大连宏泰仪器（HOGT）产品展示网站

仪器仪表类工业产品（浓度、水质分析、流量、液位测量仪表）静态产品展示网站，中英双语，部署于阿里云 OSS + CDN。

技术栈：Astro 5（纯静态输出）· Tailwind CSS 4 · Pagefind（站内搜索）· @astrojs/sitemap

## 本地开发

```bash
nvm use            # Node 22（见 .nvmrc）
npm ci
npm run dev        # http://localhost:4321
npm run check      # 类型检查
npm test           # 回归测试：导入脚本、CMS 配置与代码是否一致
npm run images     # 产品图生成 WebP（build 时会自动执行，一般不用单独跑）
npm run build      # 输出 dist/ 并生成搜索索引
npm run preview    # 预览构建结果（站内搜索仅在 build 后可用）
```

## 目录结构

```
src/
  content/products/*.yaml   产品数据（每个产品一个文件，中英字段）
  content/pages/*.yaml      页面文案（首页/关于/解决方案/服务支持，中英字段）
  content.config.ts         内容字段定义（schema）
  data/categories.ts        产品分类
  data/site.ts              公司名称、电话、邮箱、地址、备案号等全站信息（地址只在这里写一处）
  data/schema.ts            结构化数据（JSON-LD：Organization / Product / 面包屑）
  i18n/index.ts             界面文案（中/英）
  views/                    页面模板（中英共用）
  pages/  pages/en/         路由：中文在根路径，英文在 /en/
  components/               页头、页脚、产品卡片、筛选、询价表单、悬浮客服
public/images/              图片（产品图放在 public/images/products/<slug>/）
public/images/hero-1.*      首页首屏轮播图 1（jpg + webp 两版，换图时两版一起换）
public/images/hero-2.*      首页首屏轮播图 2（同上）
public/robots.txt           爬虫规则（含 sitemap 地址）
scripts/import-docx.mjs     Word 产品资料导入脚本
scripts/yaml-blocks.mjs     YAML 块级编辑（导入脚本用，有回归测试）
scripts/optimize-images.mjs 产品图转 WebP（sharp，build 前自动执行）
scripts/*.test.mjs          回归测试（npm test）
```

## 产品维护

新增产品：在 `src/content/products/` 下新建 `<slug>.yaml`（可复制已有文件），文件名即 URL：
`/products/<slug>/`。`category` 只用于分类页归类和筛选，不进入 URL——产品改分类时地址不变，不会产生死链。
文件名**不能与分类名相同**（`concentration`、`water-quality`、`flow`、`level`、`gas`），否则会和分类页 `/products/<分类>/` 抢同一个网址，构建时会直接报错。
`featured`（常用产品）字段保留，但首页目前不展示「常用产品」区块。

### 分类

分类定义在 `src/data/categories.ts`。**没有产品的分类自动隐藏**（导航、首页、页脚、筛选、解决方案标签都不显示，也不生成分类页），给它补上产品后自动出现。
新增分类时要同时改两处：`src/data/categories.ts` 和 `.pages.yml` 里的分类选项；`npm test` 会检查两边是否一致。

### 图片

产品图放在 `public/images/products/<slug>/`，第一张是主图。`npm run build` 会先自动把新图转成同尺寸 WebP（体积通常省 60–70%），
所以 CMS 上传的图片在 GitHub Actions 部署时也会自动转码；本地想单独转码可运行 `npm run images`。转码用 npm 依赖 sharp，无需另装 ImageMagick。

组件只在 `.webp` 存在时才输出 `<picture>`，没转码的图会自动退回原图，不会出现死链。
注意现有产品图最大只有 650px 宽、多数 200–300px，在高分屏上偏糊，建议重导出到 600px 以上。

从 Word 导入（文字转成详情正文，图片提取到 `public/images/products/<slug>/`）：

```bash
npm run import:docx -- ./资料/DH-LDE电磁流量计.docx --category flow
npm run import:docx -- ./资料/流量/ --category flow          # 整个目录
npm run import:docx -- ./en/DH-LDE.docx --category flow --lang en   # 英文版正文
```

导入后需人工补充英文名称、参数表（specs）、特点和标签。

### 在线后台（Pages CMS）

仓库根目录的 `.pages.yml` 定义了 [Pages CMS](https://pagescms.org) 的编辑表单（产品中英文字段、参数表、图片、样本 PDF）。

1. 打开 https://app.pagescms.org ，用 GitHub 账号登录，按提示给 `dlhontek` 仓库安装 Pages CMS GitHub App。
2. 选择仓库和 `main` 分支，左侧「产品」即可新增、编辑或删除产品；图片上传到 `public/images/products/`，PDF 上传到 `public/files/`。
   「首页文案」「关于我们文案」「解决方案文案」「服务支持文案」四项对应 `src/content/pages/*.yaml`，可直接改页面上的营销文案（中英各一栏，漏填英文会在构建期报错）。
   「关于我们文案」里的规模数字同时显示在首页和关于我们页。
3. 每次保存都会直接提交到 GitHub，`main` 上的提交会自动部署到 OSS（约 2 分钟）。
4. 不熟悉 GitHub 的同事可在 Pages CMS 的 Collaborators 里用邮箱邀请。

新建产品时「文件名」就是网址的一部分，请用英文小写加连字符（如 `electric-butterfly-valve`），且不能与分类名相同。

## 视觉规范（改样式先看这里）

全站视觉由 `src/styles/global.css` 顶部的 `@theme` 和 `@layer components` 控制，改风格基本只动这两个地方，不需要逐个组件改。

| 规则 | 说明 |
|---|---|
| 直角 | `--radius-*` 全部为 `0px`，按钮、卡片、输入框、图片一律直角。需要圆形（如列表圆点）时直接用 `rounded-full`，不要改这些变量 |
| 中性色 | 统一用 Tailwind 的 `slate` 冷灰，和深蓝主色、横幅色调一致，**不要混用 `stone` 暖灰** |
| 主色 | `brand-*` 为工业深蓝（`brand-600` = `#0057a8`），用于主按钮、链接、导航选中下划线、序号色块、焦点框。换主色只改 `@theme` 里的 `--color-brand-*` |
| 字体 | 全站统一黑体（苹方 / 微软雅黑），不用宋体。展示级标题（`.section-title`、`.display-title`）半粗 `font-semibold`；正文不小于 14px，12px 只用于面包屑、版权等辅助信息 |
| 按钮 | `.btn` + `.btn-primary`（深蓝底白字）/ `.btn-outline`（灰描边）/ `.btn-invert`（深底反白），均为直角、最小 44px 高 |
| 卡片 | `.card` = 1px `slate-300` 灰边 + 白底 + 柔和阴影 `shadow-card`；浮层（下拉菜单、悬浮客服）用 `shadow-pop` |
| 分区 | 底色挂在 `<section>` 上（满幅贯通），`container-x` 只负责内边距。相邻区块用「白 → `slate-100`」交替，不靠描边分割 |
| 焦点 | 全局 `:focus-visible` 有 2px 主色（深蓝）描边，Tab 键可见；鼠标点击不显示 |

## 可选功能（环境变量，见 .env.example）

| 变量 | 作用 |
|---|---|
| `PUBLIC_INQUIRY_ENDPOINT` | 询价表单提交地址（Formspree / Web3Forms / 阿里云函数计算）。为空时表单改为打开邮件客户端 |
| `PUBLIC_CHAT_SCRIPT` | 在线客服脚本地址（53KF、企业微信客服等） |
| `PUBLIC_BAIDU_TONGJI` | 百度统计站点 ID |

## 预览部署到 GitHub Pages

公开预览地址：<https://thomas-yu81.github.io/dlhontek/>（服务器在境外，正式上线仍用 OSS）。

1. 仓库 Settings → Pages → Build and deployment → Source 选 **GitHub Actions**（只需设置一次）。
2. 推送到 `main` 会自动运行 `.github/workflows/deploy-pages.yml`，用 `npm run build:pages` 构建并发布。

`build:pages` 在普通构建后运行 `scripts/rebase.mjs`，给页面里所有以 `/` 开头的站内链接加上 `/dlhontek/` 前缀。代码和 YAML 里照常写 `/images/...`、`/products/...`，不用改。

## 部署到阿里云 OSS

1. 创建 Bucket（标准存储、公共读），在「数据管理 → 静态页面」中设置默认首页 `index.html`、默认 404 页 `404.html`，并开启子目录首页。
2. 绑定已完成 ICP 备案的自定义域名，开启 CDN 与 HTTPS。
3. 在 GitHub 仓库 Settings → Secrets and variables → Actions 中配置：
   - Secrets：`OSS_ACCESS_KEY_ID`、`OSS_ACCESS_KEY_SECRET`（建议使用只授权该 Bucket 的 RAM 子账号）
   - Variables：`OSS_BUCKET`、`OSS_ENDPOINT`（如 `oss-cn-hangzhou.aliyuncs.com`），可选 `PUBLIC_*` 变量
4. 推送到 `main` 会自动构建并同步到 OSS（`.github/workflows/deploy-oss.yml`）。未配置 `OSS_BUCKET` 时部署任务会跳过。

发布前请修改 `astro.config.mjs` 中的 `site` 为正式域名，并替换 `src/data/site.ts` 中的公司信息、备案号和 `public/images/wechat-qr.svg` 微信二维码。
