# 素材来源与使用授权

项目为《齿轮踏板》，对应 ClawHunt #15562 / B2 #06550。

## 项目创作内容

在交付方有权许可的范围内，允许客户及其指定的数据处理与评测服务方复制、保存、运行、分析、修改、改写、加工、组合本项目原创内容，制作衍生成果，并用于数据集制作、AI 模型训练、验证、评测及相关成果使用。上述许可覆盖源代码、可编辑素材和对应的运行结果。第三方部分按其随附许可使用。

| 路径 | 内容与制作方式 |
| --- | --- |
| starter/、reference/、assets/stage.mjs、assets/game.css | 为本题编写的起始工程、游戏规则、控制器、渲染和界面代码，采用 AI 辅助开发 |
| assets/atelier.mjs、assets/machines.mjs | 由几何路径、渐变和固定种子构造的钟楼、天空、角色、机械、道具等美术源文件，未使用外部图片或角色素材 |
| assets/sound.mjs | 原创音高组合与程序合成音效，无外部录音、采样或曲库 |
| tests/、README、docs/ 中的项目说明 | 为本题制作的测试、操作序列、评分规则、说明、实测数据和运行截图 |
| docs/brief.md | 本单委托需求和验收条款原文，作为题目依据保留，权利归原权利人 |

界面调用浏览器本地可用字体，未分发字体文件。无需账号、外部素材库、云项目或远程 API。工程不附带真实生产数据、个人资料、登录凭证或私有服务配置。

## 第三方引擎

唯一随包的第三方运行库为 PlayCanvas Engine 2.6.0，版权归 PlayCanvas Ltd.。使用 npm 官方包中未经修改的 build/playcanvas.min.js，仅重命名为 vendor/playcanvas-2.6.0.min.js。MIT 许可允许使用、复制、修改、合并和分发等，复制或分发实质性部分时须一并保留版权和许可声明。许可全文见 [PlayCanvas-LICENSE.txt](../vendor/PlayCanvas-LICENSE.txt)。

- [上游仓库](https://github.com/playcanvas/engine)
- [版本归档](https://registry.npmjs.org/playcanvas/-/playcanvas-2.6.0.tgz)
- 引擎文件 SHA-256 为 2f54013eb7e16145669d04aee6d7e83508edb9e3e9c5160586640e81c3d28c9e。

Python 和 Chrome 由运行者本地提供。开发工具不随工程分发。浏览器内验收不依赖 Node.js 或 Playwright。可选的命令行验证脚本由项目编写，调用本地 Node.js 和 Playwright 驱动已安装的 Chrome。
