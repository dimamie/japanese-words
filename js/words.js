// Word list: one word per line as  kanji|hiragana|meaning
// Several accepted readings can be given as  よん/し  (the first one is shown).
// Words usually written only in kana use the kana in the kanji column; they are skipped in Kanji mode.

// Entry sets: every word is a single basic kanji.
const BASIC_RAW = [
['Nature', `
山|やま|mountain
川|かわ|river
木|き|tree
林|はやし|grove, woods
森|もり|forest
花|はな|flower
草|くさ|grass
竹|たけ|bamboo
石|いし|stone
水|みず|water
火|ひ|fire
雨|あめ|rain
雪|ゆき|snow
空|そら|sky
天|てん|heaven, sky
海|うみ|sea
池|いけ|pond
星|ほし|star
風|かぜ|wind
雲|くも|cloud
`],
['People & body', `
人|ひと|person
男|おとこ|man, male
女|おんな|woman, female
子|こ|child
父|ちち|(my) father
母|はは|(my) mother
兄|あに|(my) older brother
姉|あね|(my) older sister
弟|おとうと|younger brother
妹|いもうと|younger sister
友|とも|friend
目|め|eye
耳|みみ|ear
口|くち|mouth
手|て|hand
足|あし|foot, leg
顔|かお|face
頭|あたま|head
体|からだ|body
声|こえ|voice
`],
['Numbers & counting', `
一|いち|one
二|に|two
三|さん|three
四|よん/し|four
五|ご|five
六|ろく|six
七|なな/しち|seven
八|はち|eight
九|きゅう/く|nine
十|じゅう|ten
百|ひゃく|hundred
千|せん|thousand
万|まん|ten thousand
円|えん|yen; circle
半|はん|half (past)
何|なに/なん|what
日|ひ|sun; day
月|つき|moon; month
年|とし/ねん|year; age
今|いま|now
`],
['Places & directions', `
上|うえ|above, up
下|した|below, down
中|なか|inside, middle
外|そと|outside
右|みぎ|right
左|ひだり|left
前|まえ|before; front
後|あと|after, later
東|ひがし|east
西|にし|west
南|みなみ|south
北|きた|north
国|くに|country
町|まち|town
村|むら|village
道|みち|road, way
店|みせ|shop
駅|えき|station
家|いえ|house, home
門|もん|gate
`],
['Animals & food', `
犬|いぬ|dog
猫|ねこ|cat
鳥|とり|bird
魚|さかな|fish
牛|うし|cow
馬|うま|horse
虫|むし|insect, bug
貝|かい|shellfish
羊|ひつじ|sheep
豚|ぶた|pig
肉|にく|meat
米|こめ|rice (uncooked)
茶|ちゃ|tea
卵|たまご|egg
塩|しお|salt
味|あじ|taste, flavor
酒|さけ|alcohol, sake
油|あぶら|oil
氷|こおり|ice
湯|ゆ|hot water
`],
['Things & colors', `
本|ほん|book
車|くるま|car
紙|かみ|paper
糸|いと|thread
箱|はこ|box
机|つくえ|desk
窓|まど|window
金|かね/きん|money; gold
刀|かたな|sword
玉|たま|ball, bead
服|ふく|clothes
色|いろ|color
赤|あか|red
青|あお|blue
白|しろ|white
黒|くろ|black
音|おと|sound
字|じ|character, letter
絵|え|picture, painting
歌|うた|song
`],
['Time & everyday ideas', `
朝|あさ|morning
昼|ひる|noon, daytime
夜|よる|night
晩|ばん|evening
春|はる|spring
夏|なつ|summer
秋|あき|autumn
冬|ふゆ|winter
時|とき|time, when
週|しゅう|week
分|ふん/ぷん|minute
先|さき|ahead, tip; earlier
次|つぎ|next
昔|むかし|long ago
間|あいだ|between, interval
心|こころ|heart, mind
力|ちから|power, strength
気|き|spirit, mind
話|はなし|talk, story
物|もの|thing (physical)
`],
['People & family 2', `
私|わたし/わたくし|I, me
彼|かれ|he; boyfriend
皆|みんな/みな|everyone
客|きゃく|guest, customer
誰|だれ|who
娘|むすめ|daughter
夫|おっと|husband
妻|つま|wife
親|おや|parent
係|かかり|person in charge
`],
['Body & health', `
鼻|はな|nose
歯|は|tooth
指|ゆび|finger
首|くび|neck
肩|かた|shoulder
髪|かみ|hair
血|ち|blood
腕|うで|arm
腹|はら|belly, stomach
背|せ|height; back
骨|ほね|bone
汗|あせ|sweat
息|いき|breath
咳|せき|cough
熱|ねつ|fever; heat
薬|くすり|medicine
命|いのち|life
涙|なみだ|tears
`],
['Home & things', `
戸|と|door
鞄|かばん|bag
傘|かさ|umbrella
鍵|かぎ|key
庭|にわ|garden
壁|かべ|wall
床|ゆか|floor
枕|まくら|pillow
棚|たな|shelf
鏡|かがみ|mirror
畳|たたみ|tatami mat
箸|はし|chopsticks
靴|くつ|shoes
袋|ふくろ|bag, sack
皿|さら|plate, dish
布|ぬの|cloth
瓶|びん|bottle
筆|ふで|writing brush
階|かい|floor, story (of a building)
蔵|くら|storehouse
`],
['Nature & animals', `
島|しま|island
葉|は|leaf
桜|さくら|cherry blossom
種|たね|seed
根|ね|root
土|つち|soil, earth
砂|すな|sand
田|た|rice field
原|はら|field, plain
沢|さわ|swamp, marsh
猿|さる|monkey
熊|くま|bear
兎|うさぎ|rabbit
蛇|へび|snake
象|ぞう|elephant
狐|きつね|fox
鶏|にわとり|chicken (bird)
豆|まめ|beans
港|みなと|harbor, port
鉄|てつ|iron
`],
['Places & travel', `
橋|はし|bridge
所|ところ|place
市|し|city
世|よ|world; society
寺|てら|temple
神|かみ|god
祭|まつり|festival
宿|やど|lodging, inn
場|ば|place, spot
段|だん|step, stair; level
台|だい|stand, platform
地|ち|earth, ground
番|ばん|turn; number (in order)
船|ふね|ship, boat
旅|たび|journey
荷|に|load, cargo
便|びん|flight; mail
銀|ぎん|silver
野|の|field
会|かい|meeting, party
`],
['Ideas & feelings', `
愛|あい|love
夢|ゆめ|dream
恋|こい|romantic love
恥|はじ|shame
欲|よく|desire, greed
感|かん|feeling, sense
運|うん|luck, fortune
死|し|death
美|び|beauty
悪|あく|evil
楽|らく|comfort, ease
変|へん|strange, odd
元|もと|origin, source
事|こと|thing (abstract), matter
方|ほう/かた|direction, side; person (polite)
数|かず|number, amount
形|かたち|shape
光|ひかり|light
点|てん|point, dot; score
差|さ|difference
`],
['Everyday words', `
緑|みどり|green
隣|となり|next to, neighboring
暇|ひま|free (time)
文|ぶん|sentence
語|ご|word; language
学|がく|learning, study
質|しつ|quality
題|だい|title, topic
法|ほう|law; method
術|じゅつ|art, technique
技|わざ|technique, skill
的|まと|target
具|ぐ|ingredients, filling
品|しな|goods, article
用|よう|business, errand
束|たば|bundle
丸|まる|circle
輪|わ|ring, circle; wheel
額|がく|frame; amount (of money)
値|ね|price, value
`],
['More basics', `
生|なま|raw
飯|めし|meal, cooked rice
図|ず|figure, diagram
面|めん|face; mask; surface
末|すえ|end, tip
別|べつ|separate, different
機|き|occasion, chance
約|やく|approximately
和|わ|harmony; Japanese style
丈|たけ|length, height
並|なみ|average, ordinary
急|きゅう|sudden; urgent
曲|きょく|tune, piece of music
団|だん|group
`],
];

const RAW = [
['People', `
人|ひと|person
男|おとこ|man, male
女|おんな|woman, female
子供|こども|child
大人|おとな|adult
友達|ともだち|friend
先生|せんせい|teacher
学生|がくせい|student
私|わたし/わたくし|I, me
彼|かれ|he; boyfriend
彼女|かのじょ|she; girlfriend
名前|なまえ|name
男の子|おとこのこ|boy
女の子|おんなのこ|girl
皆|みんな/みな|everyone
自分|じぶん|oneself
客|きゃく|guest, customer
医者|いしゃ|doctor
会社員|かいしゃいん|company employee
赤ちゃん|あかちゃん|baby
`],
['Question & pointing words', `
何|なに/なん|what
誰|だれ|who
何時|なんじ|what time
何人|なんにん|how many people
幾つ|いくつ|how many; how old
幾ら|いくら|how much
何故|なぜ|why
これ|これ|this (one)
それ|それ|that (one)
あれ|あれ|that (one) over there
どれ|どれ|which (one)
ここ|ここ|here
そこ|そこ|there
あそこ|あそこ|over there
どこ|どこ|where
こちら|こちら|this way; this side
どちら|どちら|which way; which one
いつ|いつ|when
どう|どう|how
どうして|どうして|why
`],
['Numbers', `
一|いち|one
二|に|two
三|さん|three
四|よん/し|four
五|ご|five
六|ろく|six
七|なな/しち|seven
八|はち|eight
九|きゅう/く|nine
十|じゅう|ten
百|ひゃく|hundred
千|せん|thousand
万|まん|ten thousand
一つ|ひとつ|one (thing)
二つ|ふたつ|two (things)
三つ|みっつ|three (things)
四つ|よっつ|four (things)
五つ|いつつ|five (things)
一人|ひとり|one person; alone
二人|ふたり|two people
`],
['Verbs 1', `
行く|いく|to go
来る|くる|to come
帰る|かえる|to return home
食べる|たべる|to eat
飲む|のむ|to drink
見る|みる|to see, to watch
聞く|きく|to hear; to ask
話す|はなす|to speak
読む|よむ|to read
書く|かく|to write
買う|かう|to buy
売る|うる|to sell
会う|あう|to meet
待つ|まつ|to wait
起きる|おきる|to get up
寝る|ねる|to sleep
住む|すむ|to live (reside)
働く|はたらく|to work
休む|やすむ|to rest
遊ぶ|あそぶ|to play
`],
['Adjectives 1', `
大きい|おおきい|big
小さい|ちいさい|small
新しい|あたらしい|new
古い|ふるい|old (things)
高い|たかい|tall; expensive
安い|やすい|cheap
低い|ひくい|low, short
長い|ながい|long
短い|みじかい|short
暑い|あつい|hot (weather)
寒い|さむい|cold (weather)
暖かい|あたたかい|warm
涼しい|すずしい|cool
熱い|あつい|hot (to the touch)
冷たい|つめたい|cold (to the touch)
良い|いい/よい|good
悪い|わるい|bad
多い|おおい|many, a lot
少ない|すくない|few, little
早い|はやい|early
`],
['Days & months', `
今日|きょう|today
明日|あした|tomorrow
昨日|きのう|yesterday
毎日|まいにち|every day
朝|あさ|morning
昼|ひる|noon, daytime
夜|よる|night
晩|ばん|evening
今朝|けさ|this morning
今晩|こんばん|tonight
週|しゅう|week
今週|こんしゅう|this week
来週|らいしゅう|next week
先週|せんしゅう|last week
月|つき|moon; month
今月|こんげつ|this month
来月|らいげつ|next month
年|とし/ねん|year; age
今年|ことし|this year
去年|きょねん|last year
`],
['Food & drink', `
食べ物|たべもの|food
飲み物|のみもの|drink
水|みず|water
お茶|おちゃ|tea
ご飯|ごはん|cooked rice; meal
朝ご飯|あさごはん|breakfast
昼ご飯|ひるごはん|lunch
晩ご飯|ばんごはん|dinner
肉|にく|meat
魚|さかな|fish
野菜|やさい|vegetables
果物|くだもの|fruit
卵|たまご|egg
牛乳|ぎゅうにゅう|milk
お酒|おさけ|alcohol, sake
料理|りょうり|cooking; dish
お弁当|おべんとう|boxed lunch
塩|しお|salt
砂糖|さとう|sugar
お菓子|おかし|sweets, snacks
`],
['Family', `
家族|かぞく|family
父|ちち|(my) father
母|はは|(my) mother
お父さん|おとうさん|father
お母さん|おかあさん|mother
兄|あに|(my) older brother
姉|あね|(my) older sister
弟|おとうと|younger brother
妹|いもうと|younger sister
お兄さん|おにいさん|older brother
お姉さん|おねえさん|older sister
両親|りょうしん|parents
兄弟|きょうだい|siblings
息子|むすこ|son
娘|むすめ|daughter
夫|おっと|husband
妻|つま|wife
祖父|そふ|grandfather
祖母|そぼ|grandmother
親|おや|parent
`],
['Home & things', `
家|いえ|house, home
部屋|へや|room
窓|まど|window
戸|と|door
玄関|げんかん|entrance hall
机|つくえ|desk
椅子|いす|chair
本|ほん|book
鞄|かばん|bag
傘|かさ|umbrella
鍵|かぎ|key
時計|とけい|clock, watch
電話|でんわ|telephone
写真|しゃしん|photograph
新聞|しんぶん|newspaper
手紙|てがみ|letter
箱|はこ|box
紙|かみ|paper
電気|でんき|electricity; light
お風呂|おふろ|bath
`],
['Places in town', `
町|まち|town
店|みせ|shop
駅|えき|station
銀行|ぎんこう|bank
病院|びょういん|hospital
郵便局|ゆうびんきょく|post office
図書館|としょかん|library
学校|がっこう|school
大学|だいがく|university
会社|かいしゃ|company
公園|こうえん|park
道|みち|road, way
橋|はし|bridge
建物|たてもの|building
映画館|えいがかん|cinema
喫茶店|きっさてん|café
交番|こうばん|police box
八百屋|やおや|greengrocer
本屋|ほんや|bookstore
所|ところ|place
`],
['Verbs 2', `
分かる|わかる|to understand
知る|しる|to know
思う|おもう|to think
言う|いう|to say
使う|つかう|to use
作る|つくる|to make
持つ|もつ|to hold, to have
入る|はいる|to enter
出る|でる|to go out, to leave
立つ|たつ|to stand
座る|すわる|to sit
歩く|あるく|to walk
走る|はしる|to run
泳ぐ|およぐ|to swim
乗る|のる|to ride, to get on
降りる|おりる|to get off
開ける|あける|to open
閉める|しめる|to close
始まる|はじまる|to begin
終わる|おわる|to end
`],
['Adjectives 2', `
速い|はやい|fast
遅い|おそい|slow; late
近い|ちかい|near
遠い|とおい|far
広い|ひろい|wide, spacious
狭い|せまい|narrow, cramped
重い|おもい|heavy
軽い|かるい|light (weight)
明るい|あかるい|bright
暗い|くらい|dark
強い|つよい|strong
弱い|よわい|weak
忙しい|いそがしい|busy
楽しい|たのしい|fun, enjoyable
面白い|おもしろい|interesting, funny
難しい|むずかしい|difficult
易しい|やさしい|easy
優しい|やさしい|kind, gentle
若い|わかい|young
痛い|いたい|painful
`],
['Adverbs', `
とても|とても|very
少し|すこし|a little
沢山|たくさん|a lot
もう|もう|already
まだ|まだ|not yet; still
また|また|again
すぐ|すぐ|immediately
時々|ときどき|sometimes
いつも|いつも|always
よく|よく|often; well
一緒に|いっしょに|together
一番|いちばん|number one; the most
多分|たぶん|probably
本当に|ほんとうに|really
初めて|はじめて|for the first time
ゆっくり|ゆっくり|slowly
ちょっと|ちょっと|a little; a moment
全然|ぜんぜん|not at all
大体|だいたい|mostly, roughly
特に|とくに|especially
`],
['Body', `
体|からだ|body
頭|あたま|head
顔|かお|face
目|め|eye
耳|みみ|ear
口|くち|mouth
鼻|はな|nose
歯|は|tooth
手|て|hand
足|あし|foot, leg
指|ゆび|finger
首|くび|neck
肩|かた|shoulder
背中|せなか|back
お腹|おなか|stomach, belly
髪|かみ|hair
心|こころ|heart, mind
声|こえ|voice
血|ち|blood
腕|うで|arm
`],
['Time', `
時間|じかん|time; hours
時|とき|time, when
今|いま|now
前|まえ|before; front
後|あと|after, later
午前|ごぜん|a.m., morning
午後|ごご|p.m., afternoon
半|はん|half (past)
分|ふん/ぷん|minute
週末|しゅうまつ|weekend
誕生日|たんじょうび|birthday
休み|やすみ|holiday, break
夏休み|なつやすみ|summer vacation
春|はる|spring
夏|なつ|summer
秋|あき|autumn
冬|ふゆ|winter
季節|きせつ|season
最初|さいしょ|first, beginning
最後|さいご|last, end
`],
['Nature & weather', `
天気|てんき|weather
雨|あめ|rain
雪|ゆき|snow
風|かぜ|wind
空|そら|sky
雲|くも|cloud
日|ひ|sun; day
星|ほし|star
山|やま|mountain
川|かわ|river
海|うみ|sea
池|いけ|pond
木|き|tree
花|はな|flower
石|いし|stone
火|ひ|fire
森|もり|forest
島|しま|island
台風|たいふう|typhoon
地震|じしん|earthquake
`],
['School & study', `
勉強|べんきょう|study
宿題|しゅくだい|homework
試験|しけん|exam
問題|もんだい|problem, question
答え|こたえ|answer
質問|しつもん|question
授業|じゅぎょう|class, lesson
教室|きょうしつ|classroom
言葉|ことば|word; language
意味|いみ|meaning
漢字|かんじ|kanji
字|じ|character, letter
辞書|じしょ|dictionary
鉛筆|えんぴつ|pencil
留学生|りゅうがくせい|exchange student
英語|えいご|English (language)
日本語|にほんご|Japanese (language)
練習|れんしゅう|practice
作文|さくぶん|composition, essay
文|ぶん|sentence
`],
['Colors & directions', `
色|いろ|color
赤|あか|red
青|あお|blue
白|しろ|white
黒|くろ|black
黄色|きいろ|yellow
緑|みどり|green
茶色|ちゃいろ|brown
上|うえ|above, up
下|した|below, down
右|みぎ|right
左|ひだり|left
中|なか|inside, middle
外|そと|outside
隣|となり|next to, neighboring
後ろ|うしろ|behind
東|ひがし|east
西|にし|west
南|みなみ|south
北|きた|north
`],
['Verbs 3', `
教える|おしえる|to teach
習う|ならう|to learn
覚える|おぼえる|to remember, to memorize
忘れる|わすれる|to forget
貸す|かす|to lend
借りる|かりる|to borrow
返す|かえす|to give back
送る|おくる|to send
答える|こたえる|to answer
呼ぶ|よぶ|to call
洗う|あらう|to wash
着る|きる|to wear (upper body)
脱ぐ|ぬぐ|to take off (clothes)
置く|おく|to put, to place
取る|とる|to take
撮る|とる|to take (a photo)
押す|おす|to push
引く|ひく|to pull
歌う|うたう|to sing
弾く|ひく|to play (an instrument)
`],
['Na-adjectives', `
好き|すき|liked, favorite
嫌い|きらい|disliked
上手|じょうず|skillful, good at
下手|へた|unskillful, bad at
元気|げんき|healthy, energetic
静か|しずか|quiet
有名|ゆうめい|famous
親切|しんせつ|kind
綺麗|きれい|pretty; clean
大切|たいせつ|important, precious
大丈夫|だいじょうぶ|all right, OK
大変|たいへん|tough; very
便利|べんり|convenient
不便|ふべん|inconvenient
簡単|かんたん|simple, easy
暇|ひま|free (time)
丈夫|じょうぶ|sturdy, strong
安全|あんぜん|safe
特別|とくべつ|special
必要|ひつよう|necessary
`],
['Transport & travel', `
車|くるま|car
電車|でんしゃ|train
自転車|じてんしゃ|bicycle
地下鉄|ちかてつ|subway
飛行機|ひこうき|airplane
空港|くうこう|airport
船|ふね|ship, boat
切符|きっぷ|ticket
旅行|りょこう|travel, trip
荷物|にもつ|luggage
地図|ちず|map
入口|いりぐち|entrance
出口|でぐち|exit
信号|しんごう|traffic light
交差点|こうさてん|intersection
運転|うんてん|driving
道路|どうろ|road
外国|がいこく|foreign country
国|くに|country
旅館|りょかん|Japanese inn
`],
['Weekdays & dates', `
月曜日|げつようび|Monday
火曜日|かようび|Tuesday
水曜日|すいようび|Wednesday
木曜日|もくようび|Thursday
金曜日|きんようび|Friday
土曜日|どようび|Saturday
日曜日|にちようび|Sunday
一日|ついたち/いちにち|1st of the month; one day
二日|ふつか|2nd of the month; two days
三日|みっか|3rd of the month; three days
四日|よっか|4th of the month; four days
五日|いつか|5th of the month; five days
十日|とおか|10th of the month; ten days
二十日|はつか|20th of the month; twenty days
毎朝|まいあさ|every morning
毎晩|まいばん|every night
毎週|まいしゅう|every week
毎年|まいとし/まいねん|every year
夕方|ゆうがた|evening, dusk
夜中|よなか|middle of the night
`],
['Food & kitchen', `
米|こめ|rice (uncooked)
牛肉|ぎゅうにく|beef
豚肉|ぶたにく|pork
鶏肉|とりにく|chicken (meat)
味|あじ|taste, flavor
食事|しょくじ|meal
台所|だいどころ|kitchen
お皿|おさら|plate
茶碗|ちゃわん|rice bowl
箸|はし|chopsticks
油|あぶら|oil
醤油|しょうゆ|soy sauce
味噌|みそ|miso
豆腐|とうふ|tofu
寿司|すし|sushi
お湯|おゆ|hot water
氷|こおり|ice
甘い|あまい|sweet
辛い|からい|spicy
美味しい|おいしい|delicious
`],
['Clothes & shopping', `
服|ふく|clothes
洋服|ようふく|Western clothes
着物|きもの|kimono
靴|くつ|shoes
靴下|くつした|socks
帽子|ぼうし|hat
眼鏡|めがね|glasses
財布|さいふ|wallet
お金|おかね|money
値段|ねだん|price
買い物|かいもの|shopping
売り場|うりば|sales floor, counter
お釣り|おつり|change (money)
袋|ふくろ|bag, sack
指輪|ゆびわ|ring
上着|うわぎ|jacket
半額|はんがく|half price
円|えん|yen; circle
品物|しなもの|goods
贈り物|おくりもの|gift
`],
['Work', `
仕事|しごと|work, job
会議|かいぎ|meeting
社長|しゃちょう|company president
部長|ぶちょう|department head
給料|きゅうりょう|salary
事務所|じむしょ|office
用事|ようじ|errand, things to do
予定|よてい|plan, schedule
約束|やくそく|promise, appointment
経験|けいけん|experience
説明|せつめい|explanation
準備|じゅんび|preparation
連絡|れんらく|contact
相談|そうだん|consultation
番号|ばんごう|number
住所|じゅうしょ|address
会話|かいわ|conversation
技術|ぎじゅつ|technology, skill
工場|こうじょう|factory
出張|しゅっちょう|business trip
`],
['Verbs 4', `
上げる|あげる|to raise; to give
下げる|さげる|to lower
貰う|もらう|to receive
出す|だす|to take out; to send
入れる|いれる|to put in
見せる|みせる|to show
並ぶ|ならぶ|to line up
渡る|わたる|to cross
曲がる|まがる|to turn
止まる|とまる|to stop
急ぐ|いそぐ|to hurry
困る|こまる|to be troubled
死ぬ|しぬ|to die
生まれる|うまれる|to be born
結婚する|けっこんする|to marry
笑う|わらう|to laugh, to smile
泣く|なく|to cry
探す|さがす|to look for
見つける|みつける|to find
決める|きめる|to decide
`],
['Adjectives 3', `
嬉しい|うれしい|happy, glad
悲しい|かなしい|sad
寂しい|さびしい|lonely
怖い|こわい|scary
可愛い|かわいい|cute
美しい|うつくしい|beautiful
汚い|きたない|dirty
危ない|あぶない|dangerous
眠い|ねむい|sleepy
欲しい|ほしい|wanted, to want
恥ずかしい|はずかしい|embarrassed
細い|ほそい|thin, slender
太い|ふとい|thick, fat
丸い|まるい|round
厚い|あつい|thick
薄い|うすい|thin; weak (taste)
深い|ふかい|deep
浅い|あさい|shallow
正しい|ただしい|correct
珍しい|めずらしい|rare, unusual
`],
['Animals & plants', `
動物|どうぶつ|animal
犬|いぬ|dog
猫|ねこ|cat
鳥|とり|bird
馬|うま|horse
牛|うし|cow
豚|ぶた|pig
羊|ひつじ|sheep
猿|さる|monkey
熊|くま|bear
兎|うさぎ|rabbit
虫|むし|insect, bug
蛇|へび|snake
象|ぞう|elephant
狐|きつね|fox
草|くさ|grass
葉|は|leaf
桜|さくら|cherry blossom
竹|たけ|bamboo
種|たね|seed
`],
['Feelings & mind', `
気持ち|きもち|feeling
気分|きぶん|mood
愛|あい|love
夢|ゆめ|dream
希望|きぼう|hope
心配|しんぱい|worry
安心|あんしん|relief, peace of mind
興味|きょうみ|interest
趣味|しゅみ|hobby
楽しみ|たのしみ|pleasure; looking forward to
考え|かんがえ|idea, thought
気|き|spirit, mind
涙|なみだ|tears
笑顔|えがお|smiling face
恋|こい|romantic love
幸せ|しあわせ|happiness
自信|じしん|confidence
勇気|ゆうき|courage
理由|りゆう|reason
秘密|ひみつ|secret
`],
['Health', `
病気|びょうき|illness
風邪|かぜ|a cold
熱|ねつ|fever; heat
薬|くすり|medicine
怪我|けが|injury
健康|けんこう|health
看護師|かんごし|nurse
歯医者|はいしゃ|dentist
入院|にゅういん|hospitalization
注射|ちゅうしゃ|injection
咳|せき|cough
具合|ぐあい|condition
命|いのち|life
息|いき|breath
骨|ほね|bone
汗|あせ|sweat
運動|うんどう|exercise
散歩|さんぽ|walk, stroll
睡眠|すいみん|sleep
食欲|しょくよく|appetite
`],
['Hobbies & culture', `
音楽|おんがく|music
歌|うた|song
映画|えいが|movie
絵|え|picture, painting
読書|どくしょ|reading (books)
踊り|おどり|dance
祭り|まつり|festival
遊び|あそび|play, game
試合|しあい|match, game
野球|やきゅう|baseball
水泳|すいえい|swimming
登山|とざん|mountain climbing
釣り|つり|fishing
旅|たび|journey
花見|はなみ|cherry-blossom viewing
お正月|おしょうがつ|New Year
神社|じんじゃ|Shinto shrine
お寺|おてら|Buddhist temple
将棋|しょうぎ|shogi (Japanese chess)
漫画|まんが|manga, comics
`],
['Verbs 5', `
考える|かんがえる|to think, to consider
感じる|かんじる|to feel
信じる|しんじる|to believe
続ける|つづける|to continue
変える|かえる|to change (something)
変わる|かわる|to change (itself)
集める|あつめる|to collect
選ぶ|えらぶ|to choose
調べる|しらべる|to look up, to investigate
運ぶ|はこぶ|to carry
落ちる|おちる|to fall
増える|ふえる|to increase
減る|へる|to decrease
勝つ|かつ|to win
負ける|まける|to lose
手伝う|てつだう|to help
間に合う|まにあう|to be in time
疲れる|つかれる|to get tired
頑張る|がんばる|to do one's best
怒る|おこる|to get angry
`],
['Abstract nouns', `
事|こと|thing (abstract), matter
物|もの|thing (physical)
話|はなし|talk, story
方|ほう/かた|direction, side; person (polite)
方法|ほうほう|method
目的|もくてき|purpose
結果|けっか|result
原因|げんいん|cause
意見|いけん|opinion
関係|かんけい|relationship
場合|ばあい|case, situation
全部|ぜんぶ|all
半分|はんぶん|half
数|かず|number, amount
形|かたち|shape
音|おと|sound
光|ひかり|light
力|ちから|power, strength
自然|しぜん|nature
未来|みらい|future
`],
['Around the house', `
庭|にわ|garden
階段|かいだん|stairs
壁|かべ|wall
床|ゆか|floor
屋根|やね|roof
冷蔵庫|れいぞうこ|refrigerator
洗濯|せんたく|laundry
掃除|そうじ|cleaning
布団|ふとん|futon
枕|まくら|pillow
棚|たな|shelf
鏡|かがみ|mirror
引き出し|ひきだし|drawer
石鹸|せっけん|soap
花瓶|かびん|vase
押入れ|おしいれ|closet
畳|たたみ|tatami mat
座布団|ざぶとん|floor cushion
近所|きんじょ|neighborhood
留守|るす|being away from home
`],
['Society & world', `
世界|せかい|world
日本|にほん|Japan
社会|しゃかい|society
政治|せいじ|politics
経済|けいざい|economy
歴史|れきし|history
文化|ぶんか|culture
戦争|せんそう|war
平和|へいわ|peace
法律|ほうりつ|law
大使館|たいしかん|embassy
警察|けいさつ|police
人口|じんこう|population
市|し|city
村|むら|village
都会|とかい|big city, urban area
田舎|いなか|countryside
首都|しゅと|capital city
言語|げんご|language
選挙|せんきょ|election
`],
];

const KANJI_RE = /[㐀-䶿一-鿿々]/;

const parseSet = (group, prefix) => ([name, text], i) => ({
  id: `${group}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  group,
  label: `${prefix} ${i + 1}`,
  name,
  words: text.trim().split('\n').map((line) => {
    const [kanji, kana, meaning] = line.split('|').map((s) => s.trim());
    const readings = kana.split('/');
    return {
      id: `${kanji}|${readings[0]}`,
      kanji,
      kana: readings[0],
      readings,
      meaning,
      hasKanji: KANJI_RE.test(kanji),
    };
  }),
});

export const GROUPS = [
  { id: 'basic' },
  { id: 'main' },
];

export const SETS = [
  ...BASIC_RAW.map(parseSet('basic', 'Basic')),
  ...RAW.map(parseSet('main', 'Set')),
];
