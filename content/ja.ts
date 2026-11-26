// The Japanese version of the site.
//
// Each line pairs the English text exactly as it appears in the code or the content files
// with its Japanese. If you change an English sentence elsewhere, change its key here too,
// or that sentence will show in English on the Japanese site.
// {name} is filled in by the code (a number, a date, a command).
//
// These translations are a first draft: have a fluent speaker read them before relying on them.

export const ja: Record<string, string> = {
  // ---------- shared ----------
  'Skip to content': '本文へスキップ',
  Close: '閉じる',
  Home: 'ホーム',
  Projects: 'プロジェクト',
  Experience: '経歴',
  About: '自己紹介',
  Writing: '記事',
  Pages: 'ページ',
  Email: 'メール',
  'Back to top': 'トップへ戻る',
  Previous: '前へ',
  Next: '次へ',
  Now: '現在',
  '{n} of 10': '{n} / 10',
  'Finance student · NUCB, Japan': 'ファイナンス専攻の学生 · NUCB（日本）',

  // ---------- header ----------
  'Mute sound effects': '効果音をミュート',
  'Turn on sound effects': '効果音をオンにする',
  'Sound on': '効果音オン',
  'Sound off': '効果音オフ',
  'Switch to light theme': 'ライトテーマに切り替え',
  'Switch to dark theme': 'ダークテーマに切り替え',
  'Light theme': 'ライトテーマ',
  'Dark theme': 'ダークテーマ',
  'Open terminal': 'ターミナルを開く',
  'Terminal ( / )': 'ターミナル（ / ）',

  // ---------- footer ----------
  Footer: 'フッター',
  'Built in Nagoya, fuelled by ramen.': '名古屋で制作。燃料はラーメン。',
  'Your best launch: {ms}ms': 'あなたのベストスタート：{ms}ms',
  'Made it to the end? Say hi here.': '最後まで見てくれてありがとう。ここから気軽に連絡してください。',

  // ---------- socials ----------
  'Find me elsewhere': 'SNS とリンク',
  ', link coming soon': '、リンクは準備中',

  // ---------- start lights ----------
  'Start lights. Tap when they go out.': 'スタートライト。消えた瞬間にタップ。',
  'Jump start': 'フライング',
  Best: 'ベスト',
  'Skip intro': 'イントロをスキップ',

  // ---------- terminal ----------
  'Command line': 'コマンドライン',
  Command: 'コマンド',
  Run: '実行',
  Suggestions: '候補',
  'Type a command': 'コマンドを入力',
  'Type a command, or try help. Esc closes.': 'コマンドを入力するか、help を試してください。Esc で閉じます。',
  "what I'm working on": '取り組んでいること',
  'where I have been so far': 'これまでの経歴',
  'who I am': '自己紹介',
  'my posts': '書いた記事',
  'get in touch': '連絡する',
  'a 30 second trading game': '30秒のトレーディングゲーム',
  'replay the start lights': 'スタートライトをもう一度',
  'light or dark': 'ライトかダーク',
  'sound effects on or off': '効果音のオン / オフ',
  'English or 日本語': '日本語 / English',
  'clear the screen': '画面をクリア',
  'close this': '閉じる',
  'Taking you to the cards.': 'カードへ移動します。',
  'Opening my writing.': '記事を開きます。',
  'Opening the about page.': '自己紹介ページを開きます。',
  'Opening my experience.': '経歴を開きます。',
  'Smart move. Here is how to reach me.': 'いい判断です。連絡先はこちら。',
  'Here is how to reach me.': '連絡先はこちらです。',
  'This is my contact page. Click here to reach me.': 'ここが連絡先です。クリックして連絡してください。',
  'Switched to light.': 'ライトに切り替えました。',
  'Switched to dark.': 'ダークに切り替えました。',
  'Sound off.': '効果音をオフにしました。',
  'Sound on.': '効果音をオンにしました。',
  'Opening the trading game. 30 seconds. Buy low, sell high.':
    'トレーディングゲームを開きます。制限時間は30秒。安く買って、高く売る。',
  'Back to the start lights.': 'スタートライトに戻ります。',
  'A guest. Probably a recruiter. Hi, welcome.': 'ゲストです。たぶん採用担当の方。ようこそ。',
  'Nice try.': '残念でした。',
  'Permission denied.': '権限がありません。',
  'No command called "{cmd}". Try help.': '「{cmd}」というコマンドはありません。help を試してください。',

  // ---------- trading game ----------
  'Hidden level unlocked': '隠しレベル解放',
  'Buy low, sell high': '安く買って、高く売る',
  'Close game': 'ゲームを閉じる',
  Time: '残り時間',
  Trades: '取引数',
  'Live price chart': 'リアルタイムの価格チャート',
  '30 seconds. One position at a time.': '制限時間は30秒。ポジションは一度にひとつ。',
  'Buy when it’s cheap, sell when it’s not. Open positions close at the bell.':
    '安いときに買い、高いときに売る。終了のベルで、残ったポジションは自動で決済されます。',
  buy: '買い',
  sell: '売り',
  toggle: '切り替え',
  'New personal best, saved.': '自己ベスト更新。保存しました。',
  'Ring the bell': 'ベルを鳴らす',
  'Run it back': 'もう一度',
  Buy: '買う',
  Sell: '売る',
  'Hedge fund called. They want you on the desk.': 'ヘッジファンドから電話です。ぜひうちのデスクに、と。',
  'Clean trading. Very green. Much wow.': '見事なトレード。真っ緑です。',
  'Green is green. Take the W.': 'プラスはプラス。勝ちは勝ち。',
  'Flat. Very zen. Possibly asleep.': 'プラマイゼロ。悟りの境地か、寝ていたか。',
  'Small L. The market humbles everyone.': '小さな負け。市場は誰にでも厳しい。',
  'Down bad. Classic retail move. Run it back?': '大負け。よくある個人投資家の動きです。もう一回？',

  // ---------- cards ----------
  'Previous card': '前のカード',
  'Next card': '次のカード',
  'Read the full story': '詳しく読む',
  'Open it': '開く',
  'Like this one? Click here to know more.': '気になりますか？クリックすると詳しく見られます。',
  'Use these or ← → to flip through.': 'ここか ← → キーで、カードをめくれます。',
  'Use these arrows to flip through.': 'この矢印で、カードをめくれます。',
  Difficulty: '難易度',
  Impact: 'インパクト',
  Progress: '進捗',
  '{title}. {rarity} card, {num}. Open details': '{title}。{rarity}カード、{num}。詳細を開く',
  Common: 'コモン',
  Uncommon: 'アンコモン',
  Rare: 'レア',
  Legendary: 'レジェンダリー',
  Research: '研究',
  Build: '開発',
  Initiative: '企画',

  // ---------- home ----------
  'Global BBA in Finance. Heading for consulting and data, building small tools along the way.':
    'Global BBA でファイナンスを専攻。コンサルティングとデータの道を目指しながら、小さなツールを作っています。',
  'See my work': '作品を見る',
  'Start here. My projects are just below.': 'まずはここから。すぐ下にプロジェクトがあります。',
  'See all': 'すべて見る',

  // ---------- project pages ----------
  'All projects': 'すべてのプロジェクト',
  '{rarity} card': '{rarity}カード',
  "What I'm doing": '取り組んでいること',
  'See it on my experience': '経歴で見る',
  'On the card': 'カードの内容',
  'More projects': '他のプロジェクト',
  "Everything I'm building, researching or running, one card each.":
    '開発、研究、運営しているものを、1枚ずつカードにしました。',
  '{title}. Open project': '{title}。プロジェクトを開く',

  // projects: titles, status, moves, blurbs and tags
  'AI Capex vs Consumer Demand': 'AI設備投資と消費者需要',
  'In progress': '進行中',
  'Data Crunch': 'データクランチ',
  'Turns big tech spending numbers into a demand story.': '大手テックの投資額を、需要のストーリーに変える。',
  'How big tech AI spending affects consumer demand. Co-authored with my brothers in the US. I run the finance and data side.':
    '大手テック企業のAI投資が、消費者需要にどう影響するのか。アメリカにいる兄弟との共著で、私はファイナンスとデータを担当しています。',
  Macro: 'マクロ',
  Data: 'データ',
  'Co-authored': '共著',

  'Self-Certified Conflicts of Interest in Consulting': 'コンサルティングにおける自己認定の利益相反',
  'Early stage': '初期段階',
  'Cross Examine': '反対尋問',
  'Asks who checks the firm that checks itself.': '自分で自分をチェックする会社を、誰がチェックするのか。',
  'When consulting firms decide for themselves whether they have a conflict. McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.':
    'コンサルティング会社が、利益相反の有無を自ら判断するとき。マッキンゼーを主なケースに、電通と東京2020を比較対象にしています。',
  Governance: 'ガバナンス',
  'Case study': 'ケーススタディ',
  Solo: '単独',

  'Finance Thesis + Analytics Product': 'ファイナンス論文 + 分析プロダクト',
  'In development': '開発中',
  'Ship It': 'シップ・イット',
  'A personal analytics tool that feels like a real product.': '本物のプロダクトのように使える、個人向け分析ツール。',
  'A low-cost, personalised financial analytics tool that should look and feel like a real SaaS product. Deliberately not another Bloomberg clone or API summariser.':
    '低コストで、一人ひとりに合わせた金融分析ツール。見た目も使い心地も、本物の SaaS プロダクトを目指しています。Bloomberg のコピーや API の要約ツールには、あえてしません。',
  Product: 'プロダクト',
  Fintech: 'フィンテック',

  'Case Sim Competition @ NUCB': 'NUCB ケースシミュレーション大会',
  'Proposal stage': '提案段階',
  'Bracket Night': 'ブラケット・ナイト',
  'Three days, one bracket, one winning recommendation.': '3日間、ひとつのトーナメント、ひとつの勝てる提言。',
  'A HackHarvard-style weekend for case simulations: warm-up sims Friday, group stages Saturday, bracket finals Sunday. Bringing student-run, inter-school competition culture to Japan.':
    'ケースシミュレーション版の HackHarvard のような週末です。金曜はウォームアップ、土曜はグループステージ、日曜はトーナメント決勝。学生が運営する、学校の垣根を越えた大会文化を日本に。',
  Events: 'イベント',
  Community: 'コミュニティ',
  'Apr to May 2027': '2027年4〜5月',

  'Financial Literacy Content': '金融リテラシーのコンテンツ',
  Ongoing: '継続中',
  'True Cost': '本当のコスト',
  'Shows what that EMI actually costs you.': 'その分割払い（EMI）に、実際いくらかかっているのかを見せる。',
  'Blog posts and a planned survey and content series on credit cards, EMIs and loan culture, and why people ignore the true cost of borrowing.':
    'クレジットカード、分割払い（EMI）、ローン文化についてのブログ記事と、計画中のアンケートやコンテンツシリーズ。人はなぜ、借金の本当のコストを見落とすのか。',
  'Consumer finance': 'パーソナルファイナンス',

  'NPSC STEAM Conference Paper': 'NPSC STEAM カンファレンス論文',
  'Submitted / in review': '提出済み / 査読中',
  'Lesson Remix': 'レッスン・リミックス',
  'Rebuilds three English lessons as one STEAM framework.': '3つの英語の授業を、ひとつのSTEAMフレームワークに組み直す。',
  'Research paper and presentation turning three Class VIII English lesson plans into a STEAM teaching framework.':
    '8年生（Class VIII）の英語の授業案3つを、STEAM教育のフレームワークに作り変えた研究論文と発表。',
  Education: '教育',
  Conference: 'カンファレンス',

  // ---------- experience ----------
  'Finance student at NUCB in Japan. Everything I have done so far, newest first.':
    'NUCB（日本）でファイナンスを学ぶ学生です。これまでの取り組みを、新しい順に並べました。',
  'Download CV': 'CVをダウンロード',
  Japan: '日本',
  'The move': '移住',
  India: 'インド',
  '2026 to now': '2026年〜現在',
  'Fall 2026': '2026年秋',
  'Up to 2026': '〜2026年',
  'Nov 2026 to now': '2026年11月〜現在',
  'Oct 2026 to now': '2026年10月〜現在',
  'Fall 2026 to now': '2026年秋〜現在',
  'Nov 2026': '2026年11月',
  '2026': '2026年',
  'Proposal, aiming for Apr to May 2027': '提案段階。2027年4〜5月の開催を目指しています',

  'Research: self-certified conflicts in consulting': '研究：コンサルティングにおける自己認定の利益相反',
  'Independent project': '個人プロジェクト',
  'What happens when consulting firms decide for themselves whether they have a conflict.':
    'コンサルティング会社が利益相反の有無を自ら判断すると、何が起きるのか。',
  'McKinsey as the main case, Dentsu and Tokyo 2020 as the contrast.': 'マッキンゼーを主なケースに、電通と東京2020を比較対象に。',
  'My own project, start to finish.': '最初から最後まで、自分ひとりのプロジェクトです。',

  'NPSC STEAM conference paper': 'NPSC STEAM カンファレンス論文',
  'Research paper and presentation.': '研究論文と発表。',
  'Built a STEAM teaching framework out of three Class VIII English lesson plans.':
    '8年生（Class VIII）の英語の授業案3つから、STEAM教育のフレームワークを作りました。',

  'Pitched a case simulation competition': 'ケースシミュレーション大会を企画・提案',
  'A HackHarvard-style weekend, but for case simulations.': 'HackHarvard のような週末イベントを、ケースシミュレーションで。',
  'Warm-up sims Friday, group stages Saturday, bracket finals Sunday.':
    '金曜はウォームアップ、土曜はグループステージ、日曜はトーナメント決勝。',
  'Goal: student-run, inter-school competition culture in Japan.':
    '目標は、学生が運営する、学校の垣根を越えた大会文化を日本に根づかせること。',

  'Research: AI capex vs consumer demand': '研究：AI設備投資と消費者需要',
  'Co-authored with my brothers in the US': 'アメリカにいる兄弟との共著',
  'How big tech AI spending affects consumer demand.': '大手テック企業のAI投資が、消費者需要にどう影響するのか。',
  'I run the finance and data side.': '私はファイナンスとデータを担当しています。',
  'About halfway done.': '現在、半分ほど完成しています。',

  'Global BBA, Finance major': 'Global BBA（ファイナンス専攻）',
  'NUCB (Nagoya University of Commerce and Business)': 'NUCB（名古屋商科大学）',
  'Global BBA, majoring in Finance.': 'Global BBA で、ファイナンスを専攻しています。',
  'Case method classes: Harvard-style discussions where you defend a call in front of everyone.':
    'ケースメソッドの授業：自分の判断を全員の前で説明し、守り抜く、ハーバード式のディスカッションです。',

  'Moved from India to Japan': 'インドから日本へ移住',
  'Nisshin, Aichi': '愛知県日進市',
  'Packed up and relocated to Nisshin for university.': '大学進学のため、荷物をまとめて日進市へ。',
  'New country, new language, new everything.': '新しい国、新しい言語。何もかもが新しい毎日です。',

  'Started writing about money': 'お金について書き始める',
  'Personal blog': '個人ブログ',
  'Blog posts on financial literacy and practical economics tips.': '金融リテラシーや、実生活に役立つ経済のヒントについてのブログ記事。',
  'Writing makes me actually understand something before I explain it.':
    '書くことで、人に説明する前に、本当に理解できるようになります。',

  'Joined Youth Economic Lab': 'Youth Economic Lab に参加',
  'General member.': '一般メンバー。',
  'A room full of people who also think economics is fun.': '経済を面白いと思う仲間が集まる場所です。',

  'Finished high school': '高校を卒業',
  'Wrapped up school in India.': 'インドで高校生活を終えました。',
  'A lot of those years were spent on a tennis court, competing seriously.':
    'その多くの時間を、テニスコートで本気で競い合って過ごしました。',

  // ---------- about ----------
  "I'm Namish. I grew up in India, played competitive tennis for years, and now study Finance on the Global BBA at NUCB in Japan.":
    'ナミシュです。インドで育ち、何年も競技テニスに打ち込んできました。今は日本の NUCB で、Global BBA のファイナンスを学んでいます。',
  'Most of my week is case discussions: what should a company do with half the information? I like that question. I want to work in consulting and data, and I learn by building things, this site included.':
    '1週間のほとんどはケースディスカッションです。情報が半分しかないとき、会社はどうすべきか。私はこの問いが好きです。将来はコンサルティングとデータの分野で働きたいと考えていて、このサイトも含め、作りながら学んでいます。',
  'Ex-competitive tennis player and full-time F1 nerd. I like figuring out how people make decisions, then building stuff to test my theories.':
    '元競技テニス選手で、筋金入りのF1好き。人がどう意思決定するのかを考え、その仮説を確かめるためにものを作るのが好きです。',
  'Namish standing on a mountain summit in a down jacket and ski goggles': 'ダウンジャケットとスキーゴーグル姿で山頂に立つナミシュ',
  Studying: '学んでいること',
  'Global BBA, Finance at NUCB': 'NUCB の Global BBA（ファイナンス）',
  'Based in': '拠点',
  'Nisshin, Japan': '日本・日進市',
  From: '出身',
  'Heading for': '目指す道',
  'Consulting and data': 'コンサルティングとデータ',
  'My story': '私のストーリー',
  'My experience': '経歴を見る',
  'My projects': 'プロジェクトを見る',
  'Right now': 'いまの私',
  '{place} · updated {date}': '{place} · {date} 更新',
  'Working on': '取り組み中',
  'Settling in': '慣れてきたこと',
  Building: '制作中',
  'Listening to': 'よく聴く音楽',
  Eating: 'よく食べるもの',
  Watching: 'よく観るもの',
  'The AI capex paper and the consulting conflicts paper.': 'AI設備投資の論文と、コンサルティングの利益相反の論文。',
  "Life in Nagoya and NUCB's case-method classes.": '名古屋での生活と、NUCB のケースメソッドの授業。',
  'This portfolio, and the finance analytics project.': 'このポートフォリオと、金融分析のプロジェクト。',
  'Way too much ramen. Missing dal makhani.': 'ラーメンを食べすぎ。ダール・マッカニが恋しいです。',
  'F1, obviously.': 'もちろん F1。',
  'Say hi': '気軽にどうぞ',
  "Peers, founders, recruiters. If you want to collaborate, talk about a case or just compare ramen spots, I'm in.":
    '学生仲間、起業家、採用担当の方。一緒に何かやりたい、ケースについて話したい、おすすめのラーメン屋を教え合いたい。どれも大歓迎です。',
  'Email me': 'メールする',

  // ---------- writing ----------
  'Short notes on money, markets and what I learn from cases.': 'お金、マーケット、そしてケースから学んだことについての短いメモ。',
  'The first post is on its way.': '最初の記事を準備中です。',
  '{n} min read': '{n}分で読めます',
  'All writing': 'すべての記事',
};
