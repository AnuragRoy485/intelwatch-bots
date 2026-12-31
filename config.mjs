// Per-region sources for the three intel bots.
// The regional lists are taken from Anurag's own OSINT Tracker config
// (server/src/config/states.ts, read from his signed-in GitHub on 2026-12-31),
// plus the official-source domains from server/src/config/officialSources.ts
// expressed as Google News site queries, plus validated additions.
// Every feed below was fetched live before being listed; dead ones were dropped.

const gn = (q) => `https://news.google.com/rss/search?q=${q}`;

export const REGIONS = {
  bangladesh: {
    label: 'Bangladesh',
    must: /\b(bangladesh|dhaka|benapole|petrapole|bgb|rohingya|hasina|awami|bnp|tarique|chittagong|chattogram|sundarban|padma|teesta|rangpur|sylhet|cox's bazar|myanmar border|bangladeshi)\b/i,
    keywords: /\b(army|military|defence|defense|security|border|bgb|bsf|rifles|navy|air force|missile|drone|uav|radar|submarine|frigate|warship|exercise|drill|procure|procurement|tender|arms|ammunition|weapon|artillery|tank|helicopter|aircraft|jet|surveillance|intel|intelligence|osint|militant|terror|insurg|extremist|blast|ied|bomb|ambush|attack|killed|casualt|ceasefire|truce|smuggl|infiltrat|narcotics|drug|threat|alert|deploy|troop|garrison|sector|incursion|violation|unrest|strike|coup|sanction|treaty|agreement|foreign minister|ministry of foreign affairs|ISPR|general|brigadier|colonel|major|lieutenant|arrest)\b/i,
    exclude: /\b(cricket|ipl|bpl|football|fifa|olympic|bollywood|dhallywood|horoscope|recipe|fashion|beauty pageant|movie review|box office|song|album|concert|lottery|zodiac|year.ender|year in review|top 10|lookback|preview|look ahead)\b/i,
    mustBn: /(বাংলাদেশ|ঢাকা|বেনাপোল|পেট্রাপোল|হাসিনা|সীমান্ত|বিজিবি|বর্ডার গার্ড|আওয়ামী|বিএনপি|রোহিঙ্গা|চট্টগ্রাম|রংপুর|সিলেট|কক্সবাজার)/,
    keywordsBn: /(সেনা|সেনাবাহিনী|প্রতিরক্ষা|সীমান্ত|বিমান বাহিনী|নৌবাহিনী|বিজিবি|বর্ডার গার্ড|অস্ত্র|গোলাবারুদ|ক্ষেপণাস্ত্র|ড্রোন|রাডার|সাবমেরিন|যুদ্ধ|হামলা|নিহত|আহত|সন্ত্রাস|জঙ্গি|গোয়েন্দা|মহড়া|চুক্তি|সমঝোতা|অপারেশন|সংঘর্ষ|পুলিশ|র্যাব|ক্যাম্প|ইউনিট|কমান্ড|প্রকিউরমেন্ট|ক্রয়|রক্ষা|নিরাপত্তা|সামরিক|গ্রেপ্তার)/,
    sources: [
      // direct, validated live
      { id: 'ispr', type: 'rss', url: 'https://ispr.gov.bd/feed/' },
      { id: 'pa-bn', type: 'rss', url: 'https://www.prothomalo.com/feed' },
      { id: 'pa-en', type: 'rss', url: 'https://en.prothomalo.com/feed' },
      { id: 'jago-bn', type: 'rss', url: 'https://www.jagonews24.com/rss/rss.xml' },
      { id: 'sylhetmirror', type: 'rss', url: 'https://sylhetmirror.com/feed' },
      { id: 'ctgnews', type: 'rss', url: 'https://www.ctgnews.com/feed' },
      { id: 'bbc-bangla', type: 'rss', url: 'https://feeds.bbci.co.uk/bengali/rss.xml' },
      // tracker outlets with no reachable feed: site queries, as the tracker itself does
      { id: 'gn-bdnews24', type: 'gnews', url: gn('site:bdnews24.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-bdpratidin', type: 'gnews', url: gn('site:bd-pratidin.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-newage', type: 'gnews', url: gn('site:newagebd.net%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-jugantor', type: 'gnews', url: gn('site:jugantor.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-ittefaq', type: 'gnews', url: gn('site:ittefaq.com.bd%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-samakal', type: 'gnews', url: gn('site:samakal.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-financialexpress', type: 'gnews', url: gn('site:thefinancialexpress.com.bd%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-dailysun', type: 'gnews', url: gn('site:daily-sun.com%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-banglanews24', type: 'gnews', url: gn('site:banglanews24.com%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-observer', type: 'gnews', url: gn('site:observerbd.com%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-newnation', type: 'gnews', url: gn('site:dailynewnation.com%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-bss', type: 'gnews', url: gn('site:bssnews.net%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-unb', type: 'gnews', url: gn('site:unb.com.bd%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      { id: 'gn-tbs', type: 'gnews', url: gn('site:tbsnews.net%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-dailystar', type: 'gnews', url: gn('site:thedailystar.net%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-dhakatribune', type: 'gnews', url: gn('site:dhakatribune.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-banglatribune', type: 'gnews', url: gn('site:banglatribune.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-kalerkantho', type: 'gnews', url: gn('site:kalerkantho.com%20when:7d&hl=en-BD&gl=BD&ceid=BD:en') },
      // official domains from the tracker's officialSources.ts
      { id: 'of-mofa-bd', type: 'gnews', url: gn('site:mofa.gov.bd%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-moha-bd', type: 'gnews', url: gn('site:moha.gov.bd%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-police-bd', type: 'gnews', url: gn('site:police.gov.bd%20when:7d&hl=en&gl=US&ceid=US:en') },
      // thematic sweeps
      { id: 'gn-bd-def', type: 'gnews', url: gn('bangladesh+(army+OR+military+OR+border+OR+security+OR+defence)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-bd-bgb', type: 'gnews', url: gn('(BGB+OR+%22Border+Guard+Bangladesh%22+OR+Benapole+OR+Petrapole+OR+%22Bangladesh+border%22)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-bd-mil', type: 'gnews', url: gn('(%22Bangladesh+Army%22+OR+%22Bangladesh+Navy%22+OR+%22Bangladesh+Air+Force%22+OR+ISPR)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') }
    ]
  },

  china: {
    label: 'China',
    must: /\b(china|chinese|beijing|pla|xi jinping|lac|taiwan|tibet|xinjiang|uyghur|south china sea|scarborough|spratly|paracel|cpec|pakistan|north korea|russia|iran|japan|india.china|sino|himalaya|arunachal|doklam|galwan|aksai chin|hong kong|huawei|tsmc|semiconductor|rare earth|chip)\b/i,
    keywords: /\b(army|military|defence|defense|security|border|missile|drone|uav|radar|submarine|fleet|naval|navy|air force|warplane|fighter|bomber|hypersonic|nuclear|warhead|exercise|drill|patrol|incursion|intrusion|standoff|clash|troops|deploy|deployment|brigade|division|corps|command|procure|procurement|arms|weapon|artillery|cyber|espionage|intel|intelligence|osint|sanction|export control|tariff|treaty|agreement|summit|talks|strategic|geopolit|blockade|mobilis|mobiliz|escalat|threat)\b/i,
    exclude: /\b(cricket|ipl|football|fifa|olympic|horoscope|recipe|fashion|beauty pageant|movie review|box office|song|album|concert|lottery|zodiac|panda|cute|year.ender|year in review|top 10|lookback|preview|look ahead)\b/i,
    mustZh: /(中国|北京|解放军|台海|台湾|西藏|新疆|南海|中印|边境|军事|国防|外交|导弹|军舰|军演)/,
    keywordsZh: /(军事|国防|军队|解放军|陆军|海军|空军|火箭军|导弹|军舰|航母|战机|演习|军演|边境|边界|台海|台湾|南海|武器|装备|军售|部署|部队|士兵|冲突|战争|核|安全|情报|侦察|无人机|雷达|潜艇|外交|制裁|封锁)/,
    sources: [
      { id: 'gt', type: 'rss', url: 'https://www.globaltimes.cn/rss/outbrain.xml' },
      { id: 'scmp-asia', type: 'rss', url: 'https://www.scmp.com/rss/4/feed' },
      { id: 'diplomat', type: 'rss', url: 'https://thediplomat.com/feed/' },
      { id: 'diplomat-cp', type: 'rss', url: 'https://thediplomat.com/category/china-power/feed/' },
      { id: 'asiatimes', type: 'rss', url: 'https://asiatimes.com/feed/' },
      { id: 'taipeitimes', type: 'rss', url: 'https://www.taipeitimes.com/xml/index.rss' },
      { id: 'ltn', type: 'rss', url: 'https://news.ltn.com.tw/rss/all.xml' },
      { id: 'udn', type: 'rss', url: 'https://udn.com/rssfeed/news/2/6638?ch=news' },
      { id: 'tibetnet', type: 'rss', url: 'https://tibet.net/feed/' },
      { id: 'phayul', type: 'rss', url: 'https://www.phayul.com/feed/' },
      { id: 'brdef', type: 'rss', url: 'https://breakingdefense.com/feed/' },
      { id: 'defnews-ap', type: 'rss', url: 'https://www.defensenews.com/arc/outboundfeeds/rss/category/asia-pacific/' },
      { id: 'bbc-chinese', type: 'rss', url: 'https://feeds.bbci.co.uk/zhongwen/simp/rss.xml' },
      { id: 'hindu-intl', type: 'rss', url: 'https://www.thehindu.com/news/international/feeder/default.rss' },
      // tracker outlets without a reachable feed
      { id: 'gn-chinadaily', type: 'gnews', url: gn('site:chinadaily.com.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-xinhua', type: 'gnews', url: gn('site:news.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-cgtn', type: 'gnews', url: gn('site:cgtn.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-peoplesdaily', type: 'gnews', url: gn('site:en.people.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-caixin', type: 'gnews', url: gn('site:caixinglobal.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'gn-ecns', type: 'gnews', url: gn('site:ecns.cn%20when:7d&hl=en-US&gl=US&ceid=US:en') },
      { id: 'gn-chinaorg', type: 'gnews', url: gn('site:china.org.cn%20when:7d&hl=en-US&gl=US&ceid=US:en') },
      { id: 'gn-shine', type: 'gnews', url: gn('site:citynewsservice.cn%20when:7d&hl=en-US&gl=US&ceid=US:en') },
      { id: 'gn-sixthtone', type: 'gnews', url: gn('site:sixthtone.com%20when:7d&hl=en&gl=US&ceid=US:en') },
      // official domains from the tracker
      { id: 'of-mfa-cn', type: 'gnews', url: gn('site:mfa.gov.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-mod-cn', type: 'gnews', url: gn('site:mod.gov.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-gov-cn', type: 'gnews', url: gn('site:english.www.gov.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-scio-cn', type: 'gnews', url: gn('site:scio.gov.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      { id: 'of-xizang', type: 'gnews', url: gn('site:xizang.gov.cn%20when:7d&hl=en&gl=US&ceid=US:en') },
      // thematic sweeps
      { id: 'gn-cn-mil', type: 'gnews', url: gn('(%22People%27s+Liberation+Army%22+OR+PLA+OR+%22China+military%22+OR+%22PLA+Daily%22)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-cn-lac', type: 'gnews', url: gn('(LAC+OR+%22India+China+border%22+OR+Arunachal+OR+Doklam+OR+%22South+China+Sea%22)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-cn-tw', type: 'gnews', url: gn('(%22Taiwan+strait%22+OR+%22Taiwan+defence%22+OR+%22Chinese+coast+guard%22)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') }
    ]
  },

  manipur: {
    label: 'Manipur',
    must: /\b(manipur|imphal|ukhrul|churachandpur|kangpokpi|senapati|tengnoupal|kamjong|chandel|bishnupur|thoubal|jiribam|naga|kuki|meitei|zo|hnahthar|assam rifles|soo|hill|valley|moreh|noney|tamenglong|poumai|tangkhul|mao|maram|mizo|northeast|north.east|seven sisters|nagaland|assam)\b/i,
    keywords: /\b(army|military|defence|defense|security|border|assam rifles|ar|bsf|crpf|police|commando|militant|insurg|underground|ug|ambush|attack|firing|killed|casualt|injured|blast|ied|bomb|grenade|arms|ammunition|weapon|smuggl|infiltrat|narcotics|drugs|poppy|opium|heroin|soo|suspension of operations|ceasefire|truce|agreement|memorandum|demand|blockade|bandh|curfew|protest|unrest|clash|violence|condemn|abduct|extortion|shutdown|intel|intelligence|osint|surveillance|drone|deploy|deployment|troop|operation|combing|rescue|hadr|relief|compensation|tribunal|nhrc|human rights|threat|alert|arrest)\b/i,
    exclude: /\b(cricket|ipl|football|fifa|olympic|horoscope|recipe|fashion|beauty pageant|movie review|box office|song|album|concert|lottery|zodiac|miss universe|reality show|year.ender|year in review|top 10|lookback|preview|look ahead)\b/i,
    sources: [
      { id: 'morung', type: 'rss', url: 'https://morungexpress.com/feed' },
      { id: 'nagalandnews', type: 'rss', url: 'https://nagaland.news/feed/' },
      { id: 'ukhrul', type: 'rss', url: 'https://ukhrultimes.com/feed/' },
      { id: 'nenow', type: 'rss', url: 'https://nenow.in/feed' },
      { id: 'imphaltimes', type: 'rss', url: 'https://www.imphaltimes.com/feed/' },
      { id: 'eastmojo', type: 'rss', url: 'https://eastmojo.com/feed/' },
      { id: 'assamtribune', type: 'rss', url: 'https://assamtribune.com/rss/assam' },
      { id: 'nagalandpost', type: 'rss', url: 'https://www.nagalandpost.com/feed/' },
      { id: 'hindu-nat-mn', type: 'rss', url: 'https://www.thehindu.com/news/national/feeder/default.rss' },
      // tracker outlets without a reachable feed
      { id: 'gn-sangai', type: 'gnews', url: gn('site:thesangaiexpress.com%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-indiatodayne', type: 'gnews', url: gn('site:indiatodayne.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-poknapham', type: 'gnews', url: gn('site:poknapham.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-hueiyen', type: 'gnews', url: gn('site:hueiyenlanpao.com%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-epao', type: 'gnews', url: gn('site:e-pao.net%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-ifp', type: 'gnews', url: gn('site:ifp.co.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-easternmirror', type: 'gnews', url: gn('site:easternmirrornagaland.com%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-northeasttoday', type: 'gnews', url: gn('site:northeasttoday.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      // official domains from the tracker
      { id: 'of-manipur', type: 'gnews', url: gn('site:manipur.gov.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'of-manipurpolice', type: 'gnews', url: gn('site:manipurpolice.gov.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'of-pib-manipur', type: 'gnews', url: gn('site:pib.gov.in%20Manipur%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
      // thematic sweeps
      { id: 'gn-mn', type: 'gnews', url: gn('(Manipur+OR+Ukhrul+OR+Churachandpur+OR+Kangpokpi)+(army+OR+security+OR+militant+OR+ambush+OR+police)+when:2d&hl=en-IN&gl=IN&ceid=IN:en') },
      { id: 'gn-ar', type: 'gnews', url: gn('(%22Assam+Rifles%22+OR+SoO+OR+%22Suspension+of+Operations%22+OR+Tangkhul+OR+Kuki+OR+Naga)+Manipur+when:2d&hl=en-IN&gl=IN&ceid=IN:en') }
    ]
  }
};

// Shared across all three, routed to the region whose `must` pattern matches.
export const SHARED_SOURCES = [
  { id: 'pib', type: 'rss', url: 'https://pib.gov.in/RssMain.aspx?ModId=6&Lang=1&Regid=3' },
  { id: 'army', type: 'gnews', url: gn('site:indianarmy.nic.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
  { id: 'mod-in', type: 'gnews', url: gn('site:mod.gov.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
  { id: 'mea', type: 'gnews', url: gn('site:mea.gov.in%20when:7d&hl=en-IN&gl=IN&ceid=IN:en') },
  { id: 'toi-world', type: 'rss', url: 'https://timesofindia.indiatimes.com/rssfeeds/296589292.cms' },
  { id: 'resonant', type: 'rss', url: 'https://resonantnews.com/feed/' },
  { id: 'resonant-yt', type: 'rss', url: 'https://www.youtube.com/feeds/videos.xml?channel_id=UCQm_NxkKMyddj848tvd4A6Q' },
  { id: 'lwj', type: 'rss', url: 'https://www.longwarjournal.org/feed' },
  { id: 'navalnews', type: 'rss', url: 'https://www.navalnews.com/feed/' },
  { id: 'defenceblog', type: 'rss', url: 'https://defence-blog.com/feed/' },
  { id: 'oryx', type: 'rss', url: 'https://www.oryxspioenkop.com/feeds/posts/default' },
  { id: 'stimson', type: 'rss', url: 'https://www.stimson.org/feed/' },
  { id: 'aljazeera', type: 'rss', url: 'https://www.aljazeera.com/xml/rss/all.xml' },
  { id: 'dw', type: 'rss', url: 'https://rss.dw.com/rdf/rss-en-all' },
  { id: 'france24', type: 'rss', url: 'https://www.france24.com/en/rss' },
  { id: 'bbc-india', type: 'rss', url: 'https://feeds.bbci.co.uk/news/world/asia/india/rss.xml' },
  // think tanks that publish no reachable feed, reached through the news index
  { id: 'gn-thinktanks', type: 'gnews', url: gn('(CSIS+OR+RUSI+OR+%22Institute+for+the+Study+of+War%22+OR+Janes+OR+IDSA+OR+ORF+OR+CLAWS+OR+VIF)+(China+OR+India+OR+Bangladesh+OR+Manipur)+when:7d&hl=en-IN&gl=IN&ceid=IN:en') }
];
