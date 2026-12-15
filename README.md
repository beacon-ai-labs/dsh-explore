# <img src="./icon.svg" width="32" height="32" alt=""> DSH Explore

[Read in Chinese](./README.zh.md) · [Install](#install) · [Download v0.5.3](https://github.com/beacon-ai-labs/dsh-apps/releases/tag/v0.5.3)

**Find inspiration in what people are building with AI.**

DSH Explore brings a curated collection of AI projects from across the web into **DeepSeek Harness**. Ask for ideas in chat, explore the original work, and build on the detail that caught your eye.

> I want to turn a web page into a musical instrument. Search DSH Explore for unusual ways to make sound with a touch.

## What if you could play a window like a piano?

In [Glass Armonica](https://developers.openai.com/showcase/glass-armonica), Katia Gil Guzman of OpenAI turns spinning glass bowls into an instrument. You can play a melody and loop it.

Keep the loop, swap the bowls for raindrops, and try this in DeepSeek Harness.

> Build a window I can play like an instrument. Each tap leaves a raindrop and plays a note. The higher I tap, the higher the pitch. Loop the last four seconds so I can layer a second melody over the first.

Some projects also offer **Remix**. Describe your twist and DSH Explore opens a new chat with a draft based on the public description. It credits the creator and links to the original. Edit it before you send it.

## Install

In DeepSeek Harness, open **Plugins → Add plugin**, paste this address and enable **DSH Explore**.

```text
git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3
```

<details>
<summary>Command line and local installation</summary>

Open the desktop app once to initialize its profile, then quit it completely. Run one of the installation commands below and reopen the app. For DSH Web, replace `desktop` with `web`.

```sh
dsh plugin --profile desktop add -w "git+https://github.com/beacon-ai-labs/dsh-apps.git#v0.5.3"
```

For a local install, save the `.tgz` and `.sha256` files from [Releases](https://github.com/beacon-ai-labs/dsh-apps/releases) in the same folder. In that folder, verify the checksum before installing.

```sh
shasum -a 256 -c dsh-apps-0.5.3.tgz.sha256 && dsh plugin --profile desktop add -w ./dsh-apps-0.5.3.tgz
```

Requires Node.js 22+ and DSH `>=0.2.2-rc.5 <0.3.0 || 0.3.0-rc.1 || 0.3.0-rc.2`. To uninstall, quit Harness and run `dsh plugin --profile desktop remove -w dsh-apps` with the profile you used for installation.

</details>

<details>
<summary>Add DSH Explore to a plugin catalog</summary>

In **Plugins → Discover**, add this URL as an index source. If Discover is hidden, enable the experimental custom plugin index in Plugins first.

```text
https://raw.githubusercontent.com/beacon-ai-labs/dsh-apps/main/index.json
```

The [DSH format 1 index](https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market) pins installation to a specific Git commit. Catalog maintainers can also import the [repository](https://github.com/beacon-ai-labs/dsh-apps) directly. The bundle manifest is at the root.

</details>

## Access and updates

Explore the public collection without signing in. Browsing and search use the online service. Live previews load from a separate content host. This read-only build keeps publishing, likes and private libraries disabled. Automatic updates are off by default. If enabled, the plugin checks the signature of each update before loading it.

[Report a problem](https://github.com/beacon-ai-labs/dsh-apps/issues) with your DSH version, operating system and steps to reproduce. Leave out credentials and private project data.

## License

Beacon AI Labs distributes the official build. You may install and use it. Plugin catalogs may list DSH Explore and link to official downloads. Repackaging, mirroring and redistribution require separate permission. All other rights are reserved. See the [plugin license](./LICENSE).
