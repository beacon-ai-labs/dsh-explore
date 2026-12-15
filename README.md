# <img src="./icon.svg" width="32" height="32" alt=""> DSH Explore

**English** · [简体中文](./README.zh.md) · [Download v0.5.3](https://github.com/beacon-ai-labs/dsh-apps/releases/tag/v0.5.3)

Explore interactive projects in the **DeepSeek Harness** sidebar. Try a game, rotate a 3D model, or filter a dashboard. When a project offers **Remix**, describe a change and start a new chat with an editable draft that credits the creator.

在 DeepSeek Harness 侧栏里试玩互动作品，选一个喜欢的点子，写下你的改法，开始做同款。

## Install

In **Plugins → Add plugin**, paste the following address, review the package and enable **DSH Explore**.

```text
git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3
```

For command-line installation, open the desktop app once to initialize its profile, then quit it completely. Run the command below and reopen the app. For DSH Web, replace `desktop` with `web`.

```sh
dsh plugin --profile desktop add -w "git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3"
```

The package declares Node.js 22+ and DSH `>=0.2.2-rc.5 <0.3.0 || 0.3.0-rc.1 || 0.3.0-rc.2`. See [Releases](https://github.com/beacon-ai-labs/dsh-apps/releases) for the original `.tgz`, its SHA-256 checksum and local install instructions.

## Try it

1. Open **DSH Explore** and search by topic, title or creator. You can also ask in chat, “Find interactive maps I can explore.”
2. Open a project to try it or share its public link. Some entries offer a still preview and a link to the original.
3. Choose **Remix** where available. Try “Turn this travel map into a cycling map with routes colored by slope.” Review the draft before sending. Remix uses the public description and your instructions, and keeps a link to the original.

## Add the plugin index

In **Plugins → Discover**, add this URL as an index source. If Discover is hidden, enable the experimental custom plugin index in Plugins first.

```text
https://raw.githubusercontent.com/beacon-ai-labs/dsh-apps/main/index.json
```

This [format 1 index](https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market) pins the installation to a specific Git commit. Catalog maintainers can also import the [repository](https://github.com/beacon-ai-labs/dsh-apps) directly. The bundle manifest is at the root.

## Access and updates

The public gallery is read-only and requires no sign-in. Browsing and search contact the online service. Opening a live project loads content from its separate preview host. This build keeps publishing, likes and private libraries disabled. Automatic plugin updates are opt-in and verify signed code before loading it.

To uninstall, quit Harness and run `dsh plugin --profile desktop remove -w dsh-apps` with the profile you used for installation.

Beacon AI Labs distributes the prebuilt `dsh-apps` plugin here. [Report a problem](https://github.com/beacon-ai-labs/dsh-apps/issues) with your DSH version, operating system and steps to reproduce. Leave out credentials and private project data.

## License

You may install and use the official build. Plugin catalogs may list DSH Explore and link to official downloads. Repackaging, mirroring and redistribution require separate permission. All other rights are reserved. See the [plugin license](./LICENSE).
