// Shared by Studio and both storage adapters. Keys are literal allowlisted YAML paths.
const group = (title, fields, note) => ({ title, fields, note })
const field = (key, label, type = 'text', options = {}) => ({ key, label, type, ...options })
const toggle = (key, label, fallback = true) => field(key, label, 'toggle', { fallback })
const number = (key, label, min, max, step = 1) => field(key, label, 'number', { min, max, step })
const select = (key, label, choices) => field(key, label, 'select', { choices })
const lines = (key, label) => field(key, label, 'lines')
const image = (key, label) => field(key, label, 'image')
const rows = (key, label, columns) => field(key, label, 'rows', { columns })

export const languages = {
  zh_CN:'简体中文', zh_TW:'繁體中文', en:'English', ja:'日本語', ko:'한국어',
  es:'Español', th:'ไทย', vi:'Tiếng Việt', tr:'Türkçe', id:'Bahasa Indonesia',
}

const site = [
  group('站点路径与分享', [
    field('base','站点子路径','base'), field('timeZone','时区','zone'), image('ogImage','分享预览图'),
    select('topAppBar.contentAlign','桌面顶栏对齐',{left:'靠左',center:'居中'}),
    select('progressIndicator.style','加载进度条',{dual:'双向扫描',single:'单向扫描'}),
  ],'子路径通常为 /。分享预览图留空时，主题使用第一张桌面横幅。'),
  group('主题色与背景', [
    number('themeColor.hue','主题色相',0,360),
    toggle('themeColor.fixed','固定主题色',false),
    select('themeColor.style','配色风格',{
      tonalSpot:'柔和 · Tonal Spot',vibrant:'鲜艳 · Vibrant',content:'内容 · Content',
      expressive:'表现力 · Expressive',rainbow:'彩虹 · Rainbow',fruitSalad:'缤纷 · Fruit Salad',
      monochrome:'单色 · Monochrome',neutral:'中性 · Neutral',fidelity:'保真 · Fidelity',
    }),
    select('themeColor.spec','配色规范',{'2021':'2021','2025':'2025'}),
    select('wallpaperMode.defaultMode','默认背景',{banner:'横幅壁纸',none:'纯色背景'}),
    toggle('texture.enable','背景纹理'),
    select('texture.defaultPreset','默认纹理',{
      none:'无',starlight:'星光', 'cyber-dots':'点阵',topography:'等高线',geometric:'平行波浪线',sakura:'樱花',
    }),
    number('texture.defaultOpacity','纹理浓度',0,1,0.01), toggle('texture.allowMotion','纹理微动效'),
  ]),
  group('首页横幅', [
    field('banner.src.desktop','桌面横幅','banners'), field('banner.src.mobile','手机横幅','banners'),
    select('banner.position','裁切位置',{top:'顶部',center:'居中',bottom:'底部'}),
    toggle('banner.dim.enable','开启遮罩'), number('banner.dim.opacity','遮罩浓度',0,1,0.01),
    toggle('banner.waves.enable','底部波浪'),
  ],'可以从媒体库选图，也可以输入相对路径或网址。第一张图片优先展示。'),
  group('横幅文字与打字机', [
    toggle('banner.homeText.enable','显示横幅文字'),field('banner.homeText.title','横幅标题'),
    lines('banner.homeText.subtitle','轮播副标题'),toggle('banner.homeText.typewriter.enable','打字机动效'),
    toggle('banner.homeText.typewriter.loop','循环播放'),
    number('banner.homeText.typewriter.speed','打字间隔（毫秒）',0,60000),
    number('banner.homeText.typewriter.deleteSpeed','删除间隔（毫秒）',0,60000),
    number('banner.homeText.typewriter.pauseTime','停留时长（毫秒）',0,3600000),
  ]),
  group('横幅轮播', [
    toggle('banner.carousel.enable','自动轮播'),
    select('banner.carousel.animation','运镜动效',{
      'ken-burns':'平移缩放','zoom-in':'放大','zoom-out':'缩小','pan-left':'向左平移','pan-right':'向右平移',none:'无',
    }),
    number('banner.carousel.interval','轮播间隔（毫秒）',3000,86400000),
    number('banner.carousel.fadeDuration','淡入淡出（毫秒）',0,60000),
  ]),
  group('访客显示选项', [
    toggle('displaySettings.colorStyle','配色风格'), toggle('displaySettings.colorSpec','配色规范'),
    toggle('displaySettings.wallpaperMode','壁纸背景'), toggle('displaySettings.layoutMode','文章布局'),
    toggle('displaySettings.reduceMotion','减弱动效'), toggle('displaySettings.texture','背景纹理切换'),
  ],'选择访客可以在博客显示设置中调整的项目。'),
  group('文章目录与图片', [
    toggle('toc.enable','显示文章目录'), number('toc.depth','目录深度',1,3),
    lines('imageOptimization.noReferrerDomains','不发送来源信息的图片域名'),
  ]),
]

const page = group('页面信息',[field('title','页面标题'),field('description','页面描述','textarea')])
function categories(kind, disabled) {
  const columns = {key:'标识',label:'分类名称',icon:'图标'}
  if (['devices','games'].includes(kind)) columns.description='描述'
  return [
    group('分类管理',[rows('categories','分类',columns)],
      '条目通过标识关联分类。改名请只改分类名称，修改或删除标识不会同步修改已有条目。'),
    page,
    group('展示规则',[
      ...(kind==='timeline'?[select('order','时间顺序',{asc:'从早到晚',desc:'从晚到早'})]:[]),
      lines('disabledKeys','隐藏的条目标识'), ...(disabled?[lines(...disabled)]:[]),
    ]),
  ]
}

function provider(key, title, bilibili=false) {
  const prefix = `providers.${key}.`
  return group(title,[
    toggle(prefix+'enable','启用 '+title,false),
    field(prefix+(bilibili?'vmid':'userId'),bilibili?'哔哩哔哩 UID':'Bangumi 用户名或 UID',bilibili?'uid':'text'),
    select(prefix+'cover.mode','封面来源',{none:'不展示',local:'本地缓存',remote:'远程链接'}),
    field(prefix+'cover.mirror','封面镜像前缀','url'),
    ...(bilibili?[toggle(prefix+'cover.useWebp','使用 WebP'),field(prefix+'sessdataEnv','登录凭据的环境变量名','env')]:[]),
    number(prefix+'request.pageSize','每次请求条数',1,100),
    number(prefix+'request.maxItems','最多获取条数',1,100000),
    number(prefix+'request.minDelayMs','请求间隔（毫秒）',0,60000),
  ],bilibili?'只填写环境变量名（如 BILI_SESSDATA），不要填写 Cookie。':undefined)
}

export const settingGroups = {
  site,
  profile:[group('社交链接与插画',[
    rows('links','社交链接',{name:'名称',url:'链接地址',icon:'图标'}),image('drawerIllustration','侧栏插画'),
  ])],
  announcement:[group('公告链接',[
    toggle('link.enable','显示公告链接'),toggle('link.external','在新标签页打开'),
    field('link.text','链接文字'),field('link.url','链接地址','url'),
  ])],
  projects:categories('projects'),
  devices:categories('devices',['disabledIds','隐藏的设备 ID']),
  games:categories('games',['disabledIds','隐藏的游戏 ID']),
  skills:categories('skills',['disabledNames','隐藏的技能名称']),
  timeline:categories('timeline',['disabledTitles','隐藏的事件标题']),
  series:[group('系列页面',[
    ...page.fields,select('cardPosition','文章中的系列卡片位置',{top:'文章顶部',bottom:'文章底部'}),
  ])],
  anime:[
    group('番剧来源',[
      select('source.kind','数据来源',{local:'本地番剧列表',snapshot:'远程快照'}),
      select('source.provider','快照提供方',{bangumi:'Bangumi',bilibili:'哔哩哔哩'}),
      field('source.file','快照文件名','snapshot'),toggle('source.fetchOnDev','开发时获取快照',false),
      select('fallback.kind','快照不可用时',{local:'使用本地列表',empty:'显示空列表'}),
      number('pageSize','每页番剧数',1,500),
    ],'本地列表来自页面数据。选择快照后，由博客构建流程获取数据。'),
    page,provider('bangumi','Bangumi'),provider('bilibili','哔哩哔哩',true),
    group('快照管理',[
      field('snapshot.directory','快照目录','directory'),
      number('snapshot.staleAfterDays','过期天数',1,36500),toggle('snapshot.keepLastValid','保留最近可用快照'),
    ]),
  ],
  music:[
    group('音乐播放器',[
      select('provider','音乐来源',{local:'本地列表',meting:'Meting',mixed:'混合播放',custom:'自定义'}),
      select('defaultMode','播放顺序',{sequence:'顺序播放','repeat-one':'单曲循环',shuffle:'随机播放'}),
      number('defaultVolume','默认音量',0,1,0.01),
      select('coverEffect','封面效果',{'rotating-cookie':'旋转花瓣','swaying-square':'摆动方块',circle:'圆形','rounded-square':'圆角方形',disc:'唱片',slanted:'倾斜'}),
      toggle('fullPlayer','完整播放器'),toggle('showLyrics','显示歌词'),toggle('parseMetadata','读取音频元数据',false),
    ]),
    group('Meting 歌单',[
      select('meting.server','音乐平台',{netease:'网易云音乐',tencent:'QQ 音乐',kugou:'酷狗音乐',kuwo:'酷我音乐',xiami:'虾米音乐',baidu:'百度音乐'}),
      select('meting.type','资源类型',{playlist:'歌单',song:'单曲',album:'专辑',artist:'歌手'}),
      field('meting.id','资源 ID'),select('meting.preload','预加载',{none:'不预加载',metadata:'元数据'}),
      field('meting.api','自定义接口','url'),
    ]),
  ],
}
