import { Config } from '@remotion/cli/config';

// 项目路径过长（>260 字符）时，Windows 无法从 node_modules 启动 headless shell；
// 设置 REMOTION_BROWSER 指向一个短路径下的副本即可。
if (process.env.REMOTION_BROWSER) {
	Config.setBrowserExecutable(process.env.REMOTION_BROWSER);
}
