# <img src="./icon.svg" width="32" height="32" alt=""> DSH Explore

[English](./README.md) · **简体中文** · [下载 v0.5.3](https://github.com/beacon-ai-labs/dsh-apps/releases/tag/v0.5.3)

在 **DeepSeek Harness** 侧栏里试玩小游戏、转动 3D 模型，或换个维度看一张数据看板。遇到感兴趣的作品，点 **做个同款**，写下你的改法，就能从一份带有原作者署名的草稿开始创作。

## 安装

在 **插件 → 添加插件** 中粘贴下面的地址，核对后安装并启用 **DSH Explore**。

```text
git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3
```

如果使用命令行安装，先打开一次桌面客户端以初始化配置，再完全退出。执行以下命令后重新打开客户端。使用 DSH Web 时，把 `desktop` 换成 `web`。

```sh
dsh plugin --profile desktop add -w "git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3"
```

插件声明的运行环境为 Node.js 22+ 和 DSH `>=0.2.2-rc.5 <0.3.0 || 0.3.0-rc.1 || 0.3.0-rc.2`。[版本发布页](https://github.com/beacon-ai-labs/dsh-apps/releases)提供原始安装包、SHA-256 校验文件和本地安装命令。

## 从作品开始

1. 在侧栏打开 **DSH Explore**，按频道、标题或创作者搜索。也可以在对话里说「帮我找几个可以交互的地图作品」。
2. 打开感兴趣的作品，试一试交互效果，或复制公开链接分享给朋友。部分作品提供静态预览和原作链接。
3. 如果有 **做个同款** 按钮，试着输入「把旅行地图改成我的骑行路线，按坡度着色」。插件会根据公开介绍和你的要求生成草稿，保留原作者和作品链接。你可以编辑后再发送。

## 添加插件索引

进入 **插件 → 发现 → 添加索引源**，粘贴下面的地址。若看不到「发现」，先在实验性插件里启用自定义插件索引。

```text
https://raw.githubusercontent.com/beacon-ai-labs/dsh-apps/main/index.json
```

索引采用 [DSH 格式 1](https://deepseek-harness.github.io/deepseek-harness/guide/plugin-market)，安装时锁定到具体的 Git 提交。插件市场维护者也可以直接导入[仓库地址](https://github.com/beacon-ai-labs/dsh-apps)，在根目录读取插件清单。

## 联网与更新

本版本使用只读作品市场，无需登录。浏览、搜索会访问在线服务，互动预览会从独立的内容域名加载作品。本版本未开放发布、点赞和私有作品库。插件自动更新默认关闭，主动开启后会在加载更新前验证代码签名。

如需卸载，完全退出 Harness，使用安装时的配置执行 `dsh plugin --profile desktop remove -w dsh-apps`。

Beacon AI Labs 在这里分发已打包的 `dsh-apps` 插件。[反馈问题](https://github.com/beacon-ai-labs/dsh-apps/issues)时请注明 DSH 版本、操作系统和复现步骤，避免附带凭据或私人项目数据。

## 使用许可

允许安装和使用官方版本，允许插件市场收录并链接到官方下载地址。重新打包、镜像托管和再分发需另行授权。其他权利保留，详见[插件使用许可](./LICENSE)。
