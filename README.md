# <img src="./icon.png" width="36" alt=""> DSH Explore for DeepSeek Harness

[Install](https://github.com/beacon-ai-labs/dsh-explore#install) · [中文使用指南](https://github.com/beacon-ai-labs/dsh-explore/blob/main/README.zh.md) · [npm](https://www.npmjs.com/package/@beacon-ai-labs/dsh-explore) · [Storefront icon](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/market-assets/icon.png) · [Screenshot manifest](https://github.com/beacon-ai-labs/dsh-explore/blob/main/screenshots.json)

**Find an interactive project in chat, try it in the sidebar, then put your own idea into words.** On supported projects, Remix drafts a prompt with a link to the original and credit to its creator. You decide what to edit and when to send it.

## Try two projects in a browser

| Play [Glass Armonica](https://dshapp.ai/w/5eed1215-2114-5fad-a614-c45e395232e0) | Fly through [Galaxy Dive](https://dshapp.ai/w/5eed1215-3deb-5200-abf9-8b7c1d5eda3f) |
| --- | --- |
| [![Glass Armonica in the Harness sidebar](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/glass-en.jpg)](https://dshapp.ai/w/5eed1215-2114-5fad-a614-c45e395232e0) | [![Galaxy Dive in the Harness sidebar](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/galaxy-en.jpg)](https://dshapp.ai/w/5eed1215-3deb-5200-abf9-8b7c1d5eda3f) |
| Play a tune on spinning glass bowls. By Katia Gil Guzman, OpenAI. | Follow a spiral arm to the center of a galaxy. By Marko Vineli. |

## Try it in Harness

In the desktop plugin list, add `@beacon-ai-labs/dsh-explore` with its full scope. For the Web profile, quit Harness and run

```sh
dsh plugin --profile web add @beacon-ai-labs/dsh-explore
```

1. Restart Harness and ask “Find a few instruments I can play in DSH Explore.”
2. Open a result and try it in the sidebar. Follow the link to the original work to check the credit.
3. If **Remix** is available, review the draft in chat. Try adding “Turn the glass bowls into raindrops on a window. The higher I tap, the higher the note.” Send it when ready.

[Search in chat](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/search-en.jpg) · [中文搜索示例](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/search-zh.jpg) · [中文试玩示例](https://raw.githubusercontent.com/beacon-ai-labs/dsh-explore/main/.github/screenshots/glass-zh.jpg)

## For reviewers

- The [public repository](https://github.com/beacon-ai-labs/dsh-explore/tree/main) distributes compiled JavaScript. The [manifest](https://github.com/beacon-ai-labs/dsh-explore/blob/main/package.json) and [Cordis patch](https://github.com/beacon-ai-labs/dsh-explore/blob/main/cordis.patch.yml) identify the package. The entry ID remains `dsh-apps` for existing profiles.
- Public browsing and search need a network connection and work without sign-in. Previews load from a separate content host. Usage reporting and automatic updates are off by default. [Access and updates](https://github.com/beacon-ai-labs/dsh-explore#access-and-updates)
- The [plugin license](https://github.com/beacon-ai-labs/dsh-explore/blob/main/LICENSE) allows catalogs to display the plugin name, icon and metadata and link to the official downloads. Rights to the projects shown in the gallery remain with their respective holders.
