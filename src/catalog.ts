import { App, stem } from "./scan";

export const categories: Record<string, string> = {
  proxy: "开发工具/网络调试",
  api: "开发工具/接口测试",
  code: "开发工具/编程开发",
  db: "开发工具/数据库",
  git: "开发工具/版本管理",
  ops: "开发工具/终端与运维",
  web: "开发工具/网页工具",
  doc: "办公学习/文档与表格",
  note: "办公学习/笔记写作",
  plan: "办公学习/日程与待办",
  read: "办公学习/阅读与翻译",
  draw: "办公学习/白板与图表",
  chat: "社交通讯/即时通讯",
  meet: "社交通讯/会议与通话",
  mail: "社交通讯/邮件与联系人",
  browse: "网络服务/浏览器",
  cloud: "网络服务/网盘与下载",
  net: "网络服务/网络连接",
  shot: "创意设计/截图与录屏",
  image: "创意设计/图像设计",
  av: "创意设计/音视频制作",
  music: "影音娱乐/音乐与播客",
  video: "影音娱乐/视频播放",
  game: "影音娱乐/游戏",
  files: "系统工具/文件管理",
  zip: "系统工具/压缩解压",
  system: "系统工具/系统管理",
  device: "系统工具/设备管理",
  safe: "系统工具/安全与密码",
  auto: "效率工具/自动化",
  launch: "效率工具/启动与窗口",
  clip: "效率工具/剪贴板",
  ai: "人工智能/智能助手",
  gen: "人工智能/模型工具",
  life: "生活服务/日常工具",
  money: "生活服务/金融理财",
  other: "其他应用/未分类",
};
export type Info = { zh: string; desc: string; tags: string[]; cat: string };
const entries = new Map<string, Info>();
// Hand-written examples grouped by task. Never generate this file from a scan.
const data = `
proxy Reqable|接口调试工具|HTTP/HTTPS 网络抓包、接口调试、请求分析|抓包 代理 接口调试 流量分析 请求分析
proxy Charles|网络代理工具|网络代理、HTTPS 解密、请求重写|抓包 代理 接口调试 流量分析 请求分析
proxy Proxyman|网络流量分析工具|macOS 网络流量分析、接口调试|抓包 代理 接口调试 流量分析 请求分析
proxy Fiddler;Fiddler Everywhere;mitmproxy;HTTP Toolkit|网络调试工具|检查 HTTP 和 HTTPS 请求与响应，分析网络流量|抓包 代理 接口调试 流量分析 请求分析
proxy Wireshark|网络协议分析器|捕获网络数据包并检查协议细节|抓包 协议 报文
api Postman;Insomnia;Bruno;Apifox|接口测试工具|构建请求、调试 API 并查看响应|接口调试 REST HTTP 测试
db DataGrip;DBeaver;TablePlus;Sequel Ace;Postico;Navicat Premium|数据库客户端|管理连接、浏览数据表和运行 SQL 查询|数据库 数据表 SQL MySQL 查询
code Visual Studio Code;VSCodium;Cursor;Zed;Sublime Text|代码编辑器|编辑源代码和文本文件|代码 编程 编辑器 开发
code Xcode;Android Studio;IntelliJ IDEA;PyCharm;Eclipse|集成开发环境|编写、调试和构建应用程序|编程 IDE 开发 调试
ops Terminal;iTerm;iTerm2;Warp;Ghostty;Alacritty|终端|执行命令行程序与脚本|命令行 shell 终端
git GitHub Desktop;GitKraken;Sourcetree;Tower|版本管理工具|查看提交、管理分支和同步代码|git 仓库 版本控制
shot CleanShot X;Shottr;Snagit|长截图工具|滚动截图、截长图并标注屏幕内容|截图 截屏 截长图 标注
shot Screenshot;Snipaste;Flameshot|屏幕截图|截取屏幕中的图像|截图 截屏
zip Keka;The Unarchiver;Archive Utility;PeaZip;BetterZip|归档工具|解压缩文件和浏览归档内容|解压 压缩包 zip
browse Safari;Firefox;Google Chrome;Chromium;Brave Browser;Microsoft Edge;Opera;Vivaldi|网页浏览器|浏览网页和管理书签|浏览器 网页 上网
chat WeChat;Weixin|微信|发送消息、语音通话和传输文件|聊天 微信 文件传输
chat Telegram;WhatsApp;Signal;Discord;Slack|即时通讯|发送消息和进行群组交流|聊天 通讯 群聊
meet Zoom;zoom.us;Microsoft Teams;FaceTime|音视频通话|发起在线通话或加入会议|视频 通话 会议
mail Mail;Thunderbird;Microsoft Outlook;Spark|邮件客户端|管理邮箱和收发邮件|邮件 邮箱 email
note Notes;Joplin;Obsidian;Notion;Bear;Evernote;Logseq|笔记工具|撰写笔记、组织资料和检索内容|笔记 备忘录 知识库
doc Microsoft Excel;Numbers;LibreOffice Calc|电子表格|使用公式分析数据并生成图表|表格 excel xlsx
doc Microsoft Word;Pages;LibreOffice Writer|文稿编辑器|撰写文档、排版和打印|文档 word 排版
doc Keynote;Microsoft PowerPoint;LibreOffice Impress|演示工具|制作与放映幻灯片|演示文稿 幻灯片 ppt
doc Preview;Adobe Acrobat Reader;Skim|文档预览|查看 PDF 文档|预览 阅读 pdf
image GIMP;Krita;Pixelmator Pro;Adobe Photoshop;Affinity Photo|图像编辑器|绘制或调整图像和色彩|修图 绘画 图片
draw Inkscape;Figma;Sketch;Affinity Designer|图形设计|设计图形、图标和界面|矢量 设计 图标
av DaVinci Resolve;Final Cut Pro;iMovie;Shotcut;OpenShot Video Editor|视频编辑器|剪辑素材并导出影片|剪辑 视频剪辑 电影
video VLC;IINA;mpv;QuickTime Player|视频播放器|播放本地视频和音频|播放器 视频 电影
music Music;Spotify;Vox|音乐播放器|听歌和管理播放列表|音乐 听歌
plan Calendar;Fantastical;BusyCal|日历|查看日期和规划日程|日历 日程
files Finder|访达|浏览和整理本地文件|文件 文件夹 文件管理
life Calculator|计算器|进行数学计算与单位换算|计算器 计算 数学
system App Store|应用商店|浏览、安装和更新应用|商店 下载 应用更新
system System Settings;System Preferences|系统设置|更改系统偏好和设备配置|设置 偏好
system Activity Monitor|活动监视器|查看进程、内存和处理器使用情况|进程 性能 内存 CPU
launch Raycast;Alfred;LaunchBar|快捷启动器|查找应用、文件并执行快捷操作|搜索 启动器
`;
for (const row of data.trim().split("\n")) {
  const [head, zh, desc, tags] = row.split("|");
  const cat = head.split(" ")[0];
  if (!categories[cat] || !tags) throw Error("无效词条 " + head);
  for (const alias of head.slice(cat.length + 1).split(";")) {
    entries.set(alias.toLowerCase(), {
      zh,
      desc,
      tags:
        alias === "Visual Studio Code"
          ? [...tags.split(" "), "vscode"]
          : tags.split(" "),
      cat,
    });
  }
}
export function defaultInfo(app: App): Info {
  return (
    entries.get(stem(app.path).toLowerCase()) ??
    entries.get(app.name.toLowerCase()) ?? {
      zh: app.localizedName || app.name,
      desc: "未分类 · 可在操作菜单中单独识别",
      tags: [],
      cat: "other",
    }
  );
}
