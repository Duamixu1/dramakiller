// Return only a role's own knowledge, never a raw scene key or the answer to a future question.
const groups=[
 ['码头 · 干掉的手印','OFFER OPEN INK TAKE READ ASK FIT PEEL PROOF END'],
 ['池边 · 二更值签','POOL SIGHT WITNESS LOCK TRUST COMPARE WAX SLIP NAME QUESTION REBUT CLOCK'],
 ['问山 · 一声回音','RISE DAWN CHANT CUT ECHO CAUGHT HEARD'],
 ['梨园 · 两片旧叶','LEAF INVITE BARGAIN COUNTER CONFIDE REFUSED BLOW AGAIN MOTHER HIDE SCAR GIVE JOIN PAST ONCE SAIL STREET ORCHARD STANCE RECONSIDER BROKE KEPT EXPOSE RESULT'],
 ['桥下 · 退潮','STAIRS FAITH DISTANCE SCOLD FREE SEED SILENT CRADLE FERRY HELP ALONE MOOR EBB SISTER GRANNY TOLD DENY FELT PULSE EAR CROSSING'],
 ['山腹 · 梨根深处','DESCEND LANTERN LEAFASK OATH FOLDED INKMAIL LETTERS HIDDEN BRACE BRACED SOLO UNWRAP CALLNAME TOLL RING HELLO FIRST HOLDWORD SONG MAIL MISSING GIRL DISMAY WHEN WISH'],
 ['渡口 · 互看与署名','SHORE SWAP COVER SIGN DEPOSE SIGNED'],
 ['渡口 · 两案封存','PAGEWHO PAGEWHY ECHOWHO ECHOWHY STAMP SEALED PAGEOPEN SLIPS ECHOOPEN VOICES'],
 ['最后一潮 · 开价与私票','BIDS OFFERS TERMS DUTY PICK WARN DROP COUNT TIE'],
 ['潮落 · 对账与分梨','ISLAND LANE DEBTS WRIST LETTEREND SONGEND SCHOOL DIVIDE BITE']
]
const opening=['','匣子只有一把钥匙。三更锁匣时，压梨花蜡的人是你。','你在池边看见一个人影。那盏灯只照得到手，认不出脸。','冬七的正联在你这里。有人若问起船底的声音，你愿意说多少？']
const second=['','二更你把钥匙交给砾生。有人问起交还的时辰，你才想起那张值签。','那人抽出一张缝着两股红线的白页。你没看到他放回了什么。','值签上是你的名字。谁能证明那一刻你的手在做什么？']
const leaf=['','问叶藏在左袋。你左手食指上的旧伤，会让人想起叶柄上的刻痕。','你进过禁园，见过她用食指压住答叶。要不要用这句话换一个承诺？','学堂的木地板能让女儿跟着踩拍子。你也可以先讲讲另一边值得留下的东西。']
const prompts=[
 '先听小满说他愿意公开什么。每人只说一句自己肯担保的话。',
 '有人看到了动作，有人记得时辰。请当事人自己说，谁能作证？',
 '听清问的是什么。那声回答接得上吗？',
 '先私下谈条件，再看桌上谁愿意公开表态。',
 '有人要腾出一只手。你愿意替谁承担今晚的事？',
 '只能先问一件事。留一句声音也需要她点头。',
 '互看和公开署名分开决定。两人都同意，才能看到对方给的细节。',
 '换页和代答分开写。各指一人，各引一件别人的证物。',
 '先开价，后投票。私票同时写明支持哪边、愿不愿兑现。',
 '听完每个人的去处。想一想，哪句话改变了你的一票？'
]
export function chapter(beat){
 const index=groups.findIndex(([,keys])=>keys.split(' ').includes(beat))
 return Math.max(0,index)
}
export function briefing(id,beat,note){
 const i=chapter(beat)
 return {chapter:groups[i][0],guide:prompts[i],notes:[opening[id],i>=1&&second[id],i>=3&&leaf[id],note].filter(Boolean)}
}
