# 历史时空博物馆接入

首页「游戏空间」后的卡片进入 `/history`。Next.js 将其重写到
`public/history/index.html`，页面的 `<base href="/history/">` 保证数据与图片
在无尾斜杠的地址下也能正确加载。卡片使用完整页面导航，避免将独立 HTML
当作 React 页面加载。博物馆页头可返回官网。

`public/history` 只包含页面运行所需的 HTML、CSS、JavaScript、数据及素材。
原始图片 `source/`、内部协作记录、设计稿与本地脚本未纳入部署。
来源署名与许可数据保留在对应 JSON 内。

## 阿里云同步

GitHub 上传不会自动改变服务器。仓库没有 GitHub Actions 自动部署工作流。
请先确认现有运行目录与 PM2 进程名，再在服务器执行：

```sh
cd /var/www/cc-mom-website
git status --short
```

若有本地修改，先备份并核对，不能直接重置或覆盖。工作区干净后执行：

```sh
git pull --ff-only origin main
npm ci --no-audit --no-fund
npm run build
pm2 restart cc-mom-website
```

只有构建成功后才能重启上述官网进程，不应重启其他 PM2 服务。
保留服务器现有环境变量、买家访问数据和进程配置。

## 验证

- 首页「游戏空间」旁出现「历史时空博物馆」，点击可进入。
- `/history` 与 `/history/` 均可访问；刷新后数据能加载。
- 朝代穿越与历史闯关能够显示内容，图片与地图无路径错误。
- 「返回CC妈官网」回到首页。
- 手机端卡片按顺序排列，博物馆导航可操作。

若 Nginx 自行处理静态资源，需要确认 `/history/` 下的文件请求能转发到
当前 Next.js 服务或对应 `public/history` 目录，不能落到其他静态根目录。
