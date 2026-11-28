// Ages are completed years at the named event. Dates retain the precision of the source.
window.archiveRecords = [
  {
    id: "austen", name: "简·奥斯汀", en: "Jane Austen", field: "文学", age: 35, year: 1811,
    title: "出版第一部长篇小说《理智与情感》",
    story: "35 岁那年，奥斯汀终于看见自己的小说印成了书。她与哥哥亨利找到伦敦出版商，由自己承担出版的财务风险。初版扉页上，作者一栏只写着「一位女士」。",
    birth: "1775年12月16日", date: "1811年10月",
    sources: [
      {label: "简·奥斯汀故居 · 小说出版史", url: "https://janeaustens.house/jane-austen/novels/sense-and-sensibility/"},
      {label: "英国简·奥斯汀学会 · 生平", url: "https://janeaustensociety.org.uk/jane-austen/biography/"}
    ]
  },
  {
    id: "berners-lee", name: "蒂姆·伯纳斯-李", en: "Tim Berners-Lee", field: "科技", age: 35, year: 1990,
    title: "写出世界上第一个网页浏览器",
    story: "在欧洲核子研究中心，他把一年前提出的超文本构想做成了可以使用的软件。到圣诞节，他已经能在一台 NeXT 电脑上用 WorldWideWeb 打开、编辑网页，沿着链接读到另一份文档。",
    birth: "1955年6月8日", date: "1990年12月",
    sources: [
      {label: "欧洲核子研究中心 · 万维网的诞生", url: "https://home.cern/world-wide-web-35/"},
      {label: "伊丽莎白女王工程奖 · 人物档案", url: "https://qeprize.org/winners/sir-tim-berners-lee"}
    ]
  },
  {
    id: "armstrong", name: "尼尔·阿姆斯特朗", en: "Neil Armstrong", field: "科学", age: 35, year: 1966,
    title: "首次飞入太空，完成航天器在轨对接",
    story: "第一次太空飞行中，他担任双子星 8 号指令长，与大卫·斯科特一起把飞船对准阿金纳目标飞行器。两者在地球轨道上接合，这是人类第一次完成航天器在轨对接。",
    birth: "1930年8月5日", date: "1966年3月16日",
    sources: [
      {label: "美国国家航空航天局 · 双子星 8 号", url: "https://www.nasa.gov/mission/gemini-viii/"},
      {label: "美国国家航空航天局 · 宇航员生平", url: "https://www.nasa.gov/people/neil-a-armstrong/"}
    ]
  },
  {
    id: "roy", name: "阿兰达蒂·洛伊", en: "Arundhati Roy", field: "文学", age: 35, year: 1997,
    title: "出版第一部小说《微物之神》",
    story: "她以印度喀拉拉邦为背景，从一对双胞胎的视角写一个家庭的故事。《微物之神》是她出版的第一部小说，也在同一年获得布克奖。",
    birth: "1961年11月24日", date: "1997年",
    sources: [
      {label: "布克奖 · 《微物之神》", url: "https://thebookerprizes.com/the-booker-library/books/the-god-of-small-things"},
      {label: "布克奖 · 作家生平", url: "https://thebookerprizes.com/the-booker-library/authors/arundhati-roy"}
    ]
  },
  {
    id: "jackson", name: "迈克尔·杰克逊", en: "Michael Jackson", field: "娱乐", age: 13, year: 1972,
    title: "发行首张个人专辑《Got to Be There》",
    story: "这时他仍是杰克逊五兄弟的一员。摩城唱片先推出他的个人单曲，随后在次年一月发行同名专辑，唱片封套上单独印着迈克尔的名字。",
    birth: "1958年8月29日", date: "1972年1月24日",
    sources: [
      {label: "摩城唱片 · 迈克尔·杰克逊", url: "https://classic.motown.com/artist/michael-jackson/"},
      {label: "The MJDb · 专辑发行记录", url: "https://www.themjdb.com/timeline/got-to-be-there-released-1972/"}
    ]
  },
  {
    id: "shelley", name: "玛丽·雪莱", en: "Mary Shelley", field: "文学", age: 20, year: 1818,
    title: "匿名出版《弗兰肯斯坦》初版",
    story: "1816 年夏天，她开始构思一个年轻科学家创造生命的故事。成书后，《弗兰肯斯坦》以三卷本面世，第一版没有署上作者的姓名。",
    birth: "1797年8月30日", date: "1818年1月1日",
    sources: [{label: "美国国家医学图书馆 · 《弗兰肯斯坦》展览年表", url: "https://www.nlm.nih.gov/hmd/about/exhibition/travelingexhibitions/pdf/frankenstein-outreach.pdf"}]
  },
  {
    id: "jobs", name: "史蒂夫·乔布斯", en: "Steve Jobs", field: "科技", age: 21, year: 1976,
    title: "与两位伙伴共同创办苹果",
    story: "乔布斯、史蒂夫·沃兹尼亚克和罗纳德·韦恩签下合伙协议。他们要把沃兹尼亚克设计的 Apple I 卖给个人电脑爱好者。此时苹果刚起步，产品是一块可以连接键盘和显示器的电路板。",
    birth: "1955年2月24日", date: "1976年4月1日",
    sources: [
      {label: "计算机历史博物馆 · 苹果年表", url: "https://computerhistory.org/apple-timeline/"},
      {label: "英国计算机历史中心 · 乔布斯生平", url: "https://www.computinghistory.org.uk/det/6140/Apple-Co-Founder-Steve-Jobs-is-Born/"}
    ]
  },
  {
    id: "torvalds", name: "林纳斯·托瓦兹", en: "Linus Torvalds", field: "科技", age: 21, year: 1991,
    title: "发布 Linux 内核的第一个版本",
    story: "在赫尔辛基读大学时，他用自己的电脑编写操作系统内核。1991 年 9 月，版本 0.01 开放下载，其他程序员也可以阅读这份源代码。",
    birth: "1969年12月28日", date: "1991年9月",
    sources: [
      {label: "托瓦兹自述 · Linux 的早期历史", url: "https://www.cs.cmu.edu/~awb/linux.history.html"},
      {label: "赫尔辛基大学 · Linux 系统史", url: "https://www.cs.helsinki.fi/u/kerola/kj2/OS3e_20.pdf"}
    ]
  },
  {
    id: "saint-laurent", name: "伊夫·圣洛朗", en: "Yves Saint Laurent", field: "潮流", age: 25, year: 1962,
    title: "以自己的品牌首次发布高级定制系列",
    story: "离开迪奥之后，他与皮埃尔·贝尔热共同创办时装屋。1962 年 1 月，巴黎斯蓬蒂尼街的沙龙迎来观众，模特第一次展示了以圣洛朗本人名字命名的品牌系列。",
    birth: "1936年8月1日", date: "1962年1月29日",
    sources: [{label: "圣洛朗博物馆 · 设计师生平", url: "https://www.museeyslmarrakech.com/en/yves-saint-laurent/"}]
  },
  {
    id: "kahlo", name: "弗里达·卡洛", en: "Frida Kahlo", field: "艺术", age: 31, year: 1938,
    title: "在纽约举办首次个人画展",
    story: "纽约画商朱利安·利维邀请卡洛带着画作来美国办展。展览在十一月开幕，这是墨西哥画家卡洛的第一次个展。她在展览期间售出了多幅作品。",
    birth: "1907年7月6日", date: "1938年11月",
    sources: [{label: "弗里达·卡洛博物馆 · 生平年表", url: "https://www.museofridakahlo.org.mx/frida/?lang=en"}]
  },
  {
    id: "ray", name: "萨蒂亚吉特·雷伊", en: "Satyajit Ray", field: "娱乐", age: 34, year: 1955,
    title: "首部电影《大地之歌》在纽约首映",
    story: "雷伊在广告公司工作时开始拍摄这部孟加拉语电影。34 岁生日的第二天，纽约现代艺术博物馆第一次向观众放映了他镜头下的乡村与少年阿普。",
    birth: "1921年5月2日", date: "1955年5月3日",
    sources: [
      {label: "纽约现代艺术博物馆 · 首映记录", url: "https://www.moma.org/calendar/film/726"},
      {label: "萨蒂亚吉特·雷伊档案 · 生平", url: "https://satyajitray.org/biography/"}
    ]
  },
  {
    id: "lu-xun", name: "鲁迅", en: "Lu Xun", field: "文学", age: 36, year: 1918,
    title: "首次署名「鲁迅」，发表《狂人日记》",
    story: "周树人把这篇以日记写成的白话小说交给《新青年》，第一次用上「鲁迅」这个笔名。小说刊在第四卷第五号，后来收入短篇小说集《呐喊》。",
    birth: "1881年9月25日", date: "1918年5月15日",
    sources: [
      {label: "中国作家网 · 《狂人日记》发表百年", url: "https://www.chinawriter.com.cn/n1/2018/0518/c404019-29997845.html"},
      {label: "中国国家博物馆 · 鲁迅", url: "https://www.chnmuseum.cn/zl/zlhg/201812/t20181220_32442.shtml"}
    ]
  },
  {
    id: "curie", name: "玛丽·居里", en: "Marie Curie", field: "科学", age: 36, year: 1903,
    title: "首次获诺贝尔奖，成为首位女性得主",
    story: "她与皮埃尔·居里对放射现象的研究获得诺贝尔物理学奖，两人与亨利·贝克勒尔分享这一年的奖项。八年后，她又获得诺贝尔化学奖。",
    birth: "1867年11月7日", date: "1903年11月12日",
    sources: [{label: "诺贝尔奖 · 玛丽·居里", url: "https://www.nobelprize.org/prizes/physics/1903/marie-curie/facts/"}]
  },
  {
    id: "lee", name: "李安", en: "Ang Lee", field: "娱乐", age: 37, year: 1991,
    title: "首部剧情长片《推手》在台湾上映",
    story: "他先写成剧本，再在纽约开机，把一位太极拳师与儿子一家同住的生活拍成电影。这是李安第一次执导剧情长片，也是后来「父亲三部曲」的开篇。",
    birth: "1954年10月23日", date: "1991年12月7日",
    sources: [
      {label: "国家文艺奖 · 李安创作年表", url: "https://www.ncafroc.org.tw/artsaward/winnerDetail@1283"},
      {label: "IMDb · 《推手》上映记录", url: "https://www.imdb.com/title/tt0105652/releaseinfo/"}
    ]
  },
  {
    id: "maathai", name: "旺加里·马塔伊", en: "Wangari Maathai", field: "科学", age: 37, year: 1977,
    title: "在肯尼亚发起绿带运动",
    story: "她听到农村妇女谈起取水和寻找柴火越来越困难，便与她们一起种树。1977 年世界环境日，参与者在内罗毕种下第一批树苗，这项社区行动逐渐扩展到肯尼亚的许多地方。",
    birth: "1940年4月1日", date: "1977年6月5日",
    sources: [
      {label: "绿带运动 · 创办人档案", url: "https://www.greenbeltmovement.org/wangari-maathai/"},
      {label: "《社会问题》期刊 · 首次植树活动", url: "https://bpb-us-e1.wpmucdn.com/blogs.uoregon.edu/dist/a/14262/files/2013/06/3096988-1pts4w0.pdf"}
    ]
  },
  {
    id: "miyazaki", name: "宫崎骏", en: "Hayao Miyazaki", field: "娱乐", age: 38, year: 1979,
    title: "首部执导的动画长片《卡里奥斯特罗城》上映",
    story: "在动画工作室做过原画、场景设计和分镜，也执导过电视动画后，他首次坐上院线动画长片的导演席。这部电影给鲁邦三世的冒险故事加上了城堡、钟楼和一场汽车追逐。",
    birth: "1941年1月5日", date: "1979年12月15日",
    sources: [
      {label: "美国电影艺术与科学学院 · 宫崎骏", url: "https://www.oscars.org/governors-awards/2014/hayao-miyazaki"},
      {label: "TMS Entertainment · 影片档案", url: "https://www.tms-e.co.jp/alltitles/lupin/010302.html"}
    ]
  },
  {
    id: "morrison", name: "托妮·莫里森", en: "Toni Morrison", field: "文学", age: 39, year: 1970,
    title: "出版第一部小说《最蓝的眼睛》",
    story: "她在出版社做编辑，也抚养着两个儿子。一篇在写作小组里写下的短篇，经过多年修改成为长篇，讲述了一个渴望拥有蓝眼睛的黑人女孩的故事。",
    birth: "1931年2月18日", date: "1970年",
    sources: [
      {label: "普林斯顿大学图书馆 · 莫里森档案", url: "https://dpul.princeton.edu/tonimorrison/feature/part-1-beginnings"},
      {label: "诺贝尔奖 · 托妮·莫里森生平", url: "https://www.nobelprize.org/prizes/literature/1993/morrison/biographical/"}
    ]
  },
  {
    id: "tu", name: "屠呦呦", en: "Tu Youyou", field: "科学", age: 40, year: 1971,
    title: "与团队首次找到高效抗疟的青蒿提取物",
    story: "在一系列效果不稳定的尝试之后，研究小组发现第 191 号样品在鼠疟实验中取得了突破。次年，团队继续从提取物中分离有效成分，逐步确认了青蒿素。",
    birth: "1930年12月30日", date: "1971年10月4日",
    sources: [{label: "诺贝尔奖 · 屠呦呦自传", url: "https://www.nobelprize.org/prizes/medicine/2015/tu/biographical/"}]
  },
  {
    id: "dior", name: "克里斯汀·迪奥", en: "Christian Dior", field: "潮流", age: 42, year: 1947,
    title: "发布迪奥时装屋的首个高级定制系列",
    story: "二月的巴黎，模特在蒙田大道的沙龙里展示了迪奥同名时装屋的第一批作品。收紧的腰部与宽大的裙摆成为这个系列最醒目的轮廓，随后被称为 New Look。",
    birth: "1905年1月21日", date: "1947年2月12日",
    sources: [{label: "迪奥博物馆 · 时装屋历史", url: "https://www.galeriedior.com/en/history"}]
  },
  {
    id: "fleming", name: "亚历山大·弗莱明", en: "Alexander Fleming", field: "科学", age: 47, year: 1928,
    title: "发现青霉素的抑菌作用",
    story: "在伦敦圣玛丽医院，他注意到一只培养皿里的霉菌周围出现了没有细菌生长的区域。他进一步研究这种现象，并在次年发表论文，给抑菌物质取名为青霉素。",
    birth: "1881年8月6日", date: "1928年9月",
    sources: [
      {label: "诺贝尔奖 · 亚历山大·弗莱明", url: "https://www.nobelprize.org/prizes/medicine/1945/fleming/facts/"},
      {label: "弗莱明的诺贝尔奖演讲 · 青霉素", url: "https://www.nobelprize.org/uploads/2018/06/fleming-lecture.pdf"}
    ]
  },
  {
    id: "roentgen", name: "威廉·伦琴", en: "Wilhelm Röntgen", field: "科学", age: 50, year: 1895,
    title: "首次发现 X 射线",
    story: "在维尔茨堡的实验室里，他发现即使把放电管遮住，附近的荧光屏仍然会发亮。他反复检验这种能穿透物体的射线，并以代表未知数的字母 X 为它命名。",
    birth: "1845年3月27日", date: "1895年11月8日",
    sources: [
      {label: "维尔茨堡大学档案馆 · 伦琴", url: "https://www.uni-wuerzburg.de/en/uniarchiv/personalities/plaques-in-honour-of-eminent-scholars/wilhelm-conrad-roentgen/"},
      {label: "国际晶体学联合会 · 发现经过", url: "https://www.iucr.org/what-we-do/awards-and-prizes/nobel-prize/roentgen"}
    ]
  },
  {
    id: "wilder", name: "劳拉·英格尔斯·怀德", en: "Laura Ingalls Wilder", field: "文学", age: 65, year: 1932,
    title: "出版「小木屋」系列第一本书",
    story: "她把威斯康星州森林里度过的童年写进《大森林里的小木屋》。从这本书开始，她继续以童年时的劳拉为主角，把一家人搬迁、耕作和过冬的日子写成系列故事。",
    birth: "1867年2月7日", date: "1932年",
    sources: [{label: "美国国会图书馆 · 小木屋系列", url: "https://www.loc.gov/nls/new-materials/book-lists/little-house-series-laura-ingalls-wilder/"}]
  },
  {
    id: "mccourt", name: "弗兰克·麦考特", en: "Frank McCourt", field: "文学", age: 66, year: 1996,
    title: "出版首部回忆录《安琪拉的灰烬》",
    story: "他在纽约公立学校教了三十年书。退休后，麦考特动笔写下自己在爱尔兰利默里克长大的经历。这本回忆录在他 66 岁时出版，次年获得普利策奖。",
    birth: "1930年8月19日", date: "1996年9月",
    sources: [{label: "《洛杉矶时报》· 麦考特生平与出版经历", url: "https://www.latimes.com/archives/la-xpm-2009-jul-20-me-frank-mccourt20-story.html"}]
  },
  {
    id: "moses", name: "摩西奶奶", en: "Grandma Moses", field: "艺术", age: 80, year: 1940,
    title: "在纽约举办人生第一次个展",
    story: "安娜·玛丽·罗伯逊·摩西在七十多岁时开始专心作画。她把农场里的劳作、过节和雪景画下来。80 岁那年，画商奥托·卡利尔为她在纽约办了第一场个人展览。",
    birth: "1860年9月7日", date: "1940年10月",
    sources: [{label: "史密森尼美国艺术博物馆 · 摩西奶奶回顾展", url: "https://americanart.si.edu/exhibitions/grandma-moses"}]
  }
];
