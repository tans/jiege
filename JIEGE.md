# 杰哥 AI 预览版

从 LobsterAI `2026.12.11` 的完整源码快照制作（上游提交 `c5d43472430ae33a8b1a6fc2f60457a4a5ce14cc`）。保留上游 MIT 许可；本仓库不复制其发布工作流。

- 不注册有道登录协议，也不弹有道登录；第一次打开可直接进入本地工作台。
- 首次打开可直接去配置模型。Token 供销社只需填写自己的 Key，固定走 GPT；原有自定义模型与接口设置保留。不要将真实密钥传到仓库。
- 此版本不注册上游自动更新，手机远控及云同步关闭。
- 首选 macOS Apple Silicon。开发机需要 Node.js 24、npm 11.17 或更新的 11.x 版本、Python 3 和 Pillow。

```bash
python3 -m venv .jiege-icon-env
.jiege-icon-env/bin/python -m pip install Pillow
.jiege-icon-env/bin/python scripts/prepare-jiege-icons.py
npm ci
npm run electron:dev:dsh
```

生成内部未签名测试安装包：`JIEGE_UNSIGNED_MAC_PREVIEW=1 CSC_IDENTITY_AUTO_DISCOVERY=false npm run dist:mac:arm64`。此模式要求不提供 Apple 签名或公证凭据。如需对外分发，另做签名、公证及实机验收。预览测试请使用虚构数据，不接真实患者信息。
