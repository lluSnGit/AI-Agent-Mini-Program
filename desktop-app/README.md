# 小程序运营后台桌面版

## 功能

- 内置本地后端（SQLite + local trust）
- 打开现有运营后台页面
- 绑定小程序项目目录
- 一键把当前配置应用到小程序文件
- 每次应用前自动备份，并支持一键回滚

## 开发运行

```bash
cd desktop-app
npm install
npm run dev
```

## 打包 Windows 安装包

```bash
cd desktop-app
npm install
npm run dist:win
```

中国网络环境建议先设置镜像：

```powershell
$env:ELECTRON_MIRROR='https://npmmirror.com/mirrors/electron/'
$env:ELECTRON_BUILDER_BINARIES_MIRROR='https://npmmirror.com/mirrors/electron-builder-binaries/'
```

产物位置：`desktop-app/dist/`

## 说明

- 后端运行在 `http://127.0.0.1:3100`
- SQLite 与备份文件默认写入系统 `AppData`（由 Electron `userData` 决定）
- 桌面工具条会注入到后台页面顶部
