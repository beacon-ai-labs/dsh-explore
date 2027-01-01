# <img src="./icon.png" width="36" alt=""> DSH Explore

**[DSH Explore](https://dshapp.ai/) is an interactive AI project gallery by Beacon AI Labs.** Play games and explore 3D models in your browser. The optional [DeepSeek Harness plugin](https://dshapp.ai/plugin) lets you search for projects and try them in the **Explore** sidebar.

**[DSH Explore 官网](https://dshapp.ai/?lang=zh)** 是 Beacon AI Labs 的 AI 互动作品库。打开网页就能试玩。在 DeepSeek Harness 中，安装[可选插件](https://dshapp.ai/plugin?lang=zh)后，就能在「探索」侧栏搜索和试玩作品。

[Install](https://github.com/beacon-ai-labs/dsh-explore#install) · [中文使用指南](https://github.com/beacon-ai-labs/dsh-explore/blob/main/README.zh.md) · [npm](https://www.npmjs.com/package/@beacon-ai-labs/dsh-explore) · [Storefront icon](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/market-assets/icon.png) · [Screenshot manifest](https://github.com/beacon-ai-labs/dsh-explore/blob/main/screenshots.json)

## Try two projects in a browser

No sign-in or plugin is needed for these demos. Both use desktop controls.

- **[Fly over Istanbul](https://dshapp.ai/w/5eed1215-a507-55e1-a5f2-06319286ca4a?play=1&utm_source=github&utm_medium=referral&utm_campaign=market_guide&utm_content=marti_en)** · Martı by Ozgun Genc · [MIT](https://github.com/ozgung/marti-benchmark/blob/743db172bb2ef8b59536b3a2e59a1527ea22f0fc/LICENSE). Steer with the arrow keys and hold Space to catch a bread ring thrown from a ferry.
- **[Wind a 3D watch](https://dshapp.ai/w/5eed1215-7367-5bcb-ada3-9a4fb832df0b?play=1&utm_source=github&utm_medium=referral&utm_campaign=market_guide&utm_content=watch_en)** · GPT Watch by ctcrst · [MIT](https://github.com/ctcrst/GPT_Watch/blob/a0ef7e3926c15704860158db106a3b71f3c64372/LICENSE). The controls are in Chinese. Choose **局部放大** (close-up), then **立轮与冠轮** (winding gears). Click **上弦一圈** to see which way the two gears turn.

在电脑浏览器里直接打开，无需登录或安装插件。

- **[海鸥飞越伊斯坦布尔](https://dshapp.ai/w/5eed1215-a507-55e1-a5f2-06319286ca4a?lang=zh&play=1&utm_source=github&utm_medium=referral&utm_campaign=market_guide&utm_content=marti_zh)** · Ozgun Genc。用方向键控制海鸥，按住空格加速，接住渡轮乘客抛出的面包圈。
- **[时计实验室](https://dshapp.ai/w/5eed1215-7367-5bcb-ada3-9a4fb832df0b?lang=zh&play=1&utm_source=github&utm_medium=referral&utm_campaign=market_guide&utm_content=watch_zh)** · ctcrst。在「局部放大」里选「立轮与冠轮」，点「上弦一圈」，看看两只齿轮各往哪个方向转。

## Try it in Harness

[Desktop installation](https://github.com/beacon-ai-labs/dsh-explore#install) · [中文安装指南](https://github.com/beacon-ai-labs/dsh-explore/blob/main/README.zh.md#安装)

For DeepSeek Harness Web 0.4.0-rc.2, quit Harness and use this tested version. An unversioned install can resolve to 0.6.21, which this host rejects.

使用 DSH Web 0.4.0-rc.2 时，先退出 Harness。请指定下方版本，避免装到不兼容的 0.6.21。

```sh
dsh plugin --profile web add -w @beacon-ai-labs/dsh-explore@0.6.22 --save-exact
```

1. Restart Harness and open **Explore** in the left sidebar.
2. Search for `3D` and select a cover to try a project.
3. If **Remix** is available, select it to open a draft in a new chat. Check the creator credit and source link before sending.

重启 Harness，在左侧栏打开「探索」。搜索 `3D`，点一张封面试玩。若作品提供「做个同款」，点击后会在新对话中打开草稿。发送前请核对作者和原作链接。

To remove the plugin from the Web profile, quit Harness and run the following command.

```sh
dsh plugin --profile web remove -w @beacon-ai-labs/dsh-explore
```

[Gallery homepage](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/search-en.jpg) · [中文官网首页](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/search-zh.jpg) · [中文试玩示例](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/glass-zh.jpg)

## For reviewers

- The [public repository](https://github.com/beacon-ai-labs/dsh-explore/tree/main) distributes compiled JavaScript. The [manifest](https://github.com/beacon-ai-labs/dsh-explore/blob/main/package.json) and [Cordis patch](https://github.com/beacon-ai-labs/dsh-explore/blob/main/cordis.patch.yml) identify the package. The entry ID remains `dsh-apps` for existing profiles.
- Public browsing and search need a network connection and work without sign-in. Previews load from a separate content host. Basic statistics are on by default in the public market, including when signed out. Detailed analytics requires separate consent. Select **All off** in the shield menu to stop plugin reporting. New installations enable automatic updates by default. You can turn them off in the menu beside **Explore**. [Access and updates](https://github.com/beacon-ai-labs/dsh-explore#access-and-updates)
- The [plugin license](https://github.com/beacon-ai-labs/dsh-explore/blob/main/LICENSE) allows catalogs to display the plugin name, icon and metadata and link to the official downloads. Rights to the projects shown in the gallery remain with their respective holders.
