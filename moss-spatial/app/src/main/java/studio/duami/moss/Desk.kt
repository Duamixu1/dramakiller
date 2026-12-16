package studio.duami.moss

import kotlin.math.*

// Book coordinates. Local +Y is the paper normal. One unit is 17 cm.
internal const val UNIT=.17f
internal data class V(val x:Float=0f,val y:Float=0f,val z:Float=0f){
    operator fun plus(b:V)=V(x+b.x,y+b.y,z+b.z)
    operator fun minus(b:V)=V(x-b.x,y-b.y,z-b.z)
    operator fun times(f:Float)=V(x*f,y*f,z*f)
    fun length()=sqrt(x*x+y*y+z*z)
    fun cross(b:V)=V(y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x)
    fun near(b:V,w:Float,h:Float,d:Float)=abs(x-b.x)<w&&abs(y-b.y)<h&&abs(z-b.z)<d
}
internal data class Q(val x:Float=0f,val y:Float=0f,val z:Float=0f,val w:Float=1f){
    fun inv()=Q(-x,-y,-z,w)
    fun unit():Q{
        val l=sqrt(x*x+y*y+z*z+w*w)
        return if(l>.0001f) Q(x/l,y/l,z/l,w/l) else Q()
    }
    operator fun times(b:Q)=Q(w*b.x+x*b.w+y*b.z-z*b.y,w*b.y+y*b.w+z*b.x-x*b.z,
        w*b.z+z*b.w+x*b.y-y*b.x,w*b.w-x*b.x-y*b.y-z*b.z)
    operator fun times(b:V):V{
        val v=V(x,y,z)
        return b+v.cross(b*w+v.cross(b))*2f
    }
    fun mix(b:Q,f:Float):Q{
        val t=if(x*b.x+y*b.y+z*b.z+w*b.w<0)-f else f
        val s=1-f
        return Q(x*s+b.x*t,y*s+b.y*t,z*s+b.z*t,w*s+b.w*t).unit()
    }
}
internal fun rx(a:Float)=Q(x=sin(a/2),w=cos(a/2))
internal fun ry(a:Float)=Q(y=sin(a/2),w=cos(a/2))
internal fun rz(a:Float)=Q(z=sin(a/2),w=cos(a/2))
internal const val HALF_TURN=3.14159265f
// Fit a strip of fixed length to the moving thumb. The first seven bands
// end under the pinch. The eighth is the overhanging red corner.
internal class Curl{
    private var chord=0f
    private var sweep=0f
    fun fit(d:V){
        val x=.583f*7/8+d.x
        val h=max(.008f,d.y)
        chord=atan2(h,x)
        var low=0f
        var high=min(chord,HALF_TURN-chord)
        val ratio=hypot(x,h)/(.583f*7/8)
        repeat(9){
            val a=(low+high)/2
            if(sin(a)/(7*sin(a/7))>ratio)low=a else high=a
        }
        sweep=low
    }
    fun angle(i:Int)=chord+sweep*(i.coerceAtMost(6)-3)/3.5f
    fun edge(z:Float):V{
        var p=V(.191f,.198f,z.coerceIn(.026f,.336f))
        for(i in 0..6)p+=rz(angle(i))*V(.583f/8)
        return p
    }
}
// Progressive bend travels from the free corner to the glued edge.
internal fun stripAngle(peel:Float,index:Int):Float{
    val t=((peel*1.39f-(7-index)*.118f)/.56f).coerceIn(0f,1f)
    return .968f*HALF_TURN*(t*t*(3-2*t))
}
internal enum class Beat(val actor:Int,val line:String,val guide:String,val action:String){
    OFFER(1,"小满，先别按。把册子接过去。","捏住封面，往身前拉","接过册子"),
    OPEN(1,"昨晚锁进匣子的时候，末页还是空的。","捏起右沿，向左翻","翻到末页"),
    INK(2,"你才刚醒。那……这是谁的手印？","食指贴着红印轻擦","擦一擦"),
    TAKE(0,"墨早干了。入冬前，我替一条船按过印。","捏住左页上的票根，向上抽","抽出票根"),
    READ(0,"冬七。正联交给了砾生，我只留了这半颗星。","转腕看背面，另一手可接过。松手后再决定","亮出票根"),
    ASK(3,"我闺女听不见。每晚都得摸着船板底下的心跳才睡得着。","把票拿给砾生看","出示冬七"),
    FIT(3,"船板底下还压着一张白页。你看，这两股红线……","捏起票根，正面朝上对齐右页金框，再松手","合上半颗星"),
    PEEL(2,"歪星合上了。底下这张纸条，怎么翘了个角？","捏住红角，往左揭","揭开纸条"),
    PROOF(0,"印是我的。可我担保的是冬渡，从没替山答应过。","票上写着领票人，谁换的页还得另查","追问砾生"),
    END(3,"我领过票，就一定开过匣？二更那把钥匙，你问奶奶。","蓼蓼在桌下轻轻拉了拉你的袖口","跟蓼蓼去池边"),
    POOL(2,"你站这儿。昨晚船灯一晃，墙上什么都看得清。","池边  ·  昨夜二更","你看见谁了？"),
    SIGHT(2,"脸？那灯照的是背影。你把灯往右挪，我比给你看。","捏住幕前的船灯，向右移到底再松手","移灯照影"),
    WITNESS(2,"二更快过了。他就这么一抽。瞧见纸边那两股红线没？","蓼蓼只看见他抽走一张白纸","查册匣"),
    LOCK(1,"三更是我锁的。匣子只有这一把钥匙，拿去看吧。","捏住黄穗旁的铜环，向上提起再松手","提起钥匙"),
    TRUST(1,"二更？我把钥匙交出去了。就一更，那孩子我从小看到大。","二更领，三更交。领钥匙的人留下了值签","查目击"),
    COMPARE(0,"这几页都缝了两股红线。怎么末页只剩一根蓝的？","蓝线打了个结，红蜡底下露着一角纸","看封蜡"),
    WAX(1,"轻些。三更锁匣，我亲手压的这朵梨花。","捏住红蜡，向上揭起再松手","揭开封蜡"),
    SLIP(2,"看，蜡底下亮晶晶的。二更起海雾，线结上才会结这种霜。","捏住露出的红纸头，向右抽出值签","抽出值签"),
    NAME(1,"……砾生。是我叫他替我看匣的。","二更将尽，有人抽页。三更，钥匙才交还","问砾生"),
    QUESTION(3,"签上是我的名。可她看清那张脸了吗？","你愿意当着三个人的面，认定哪一件事？","抽页时你当值"),
    REBUT(2,"我只看见他抽纸。没看见脸，也没看见他放回去什么。","值签记了谁当值，灯影只留下抽页的动作","重新回答"),
    CLOCK(0,"抽页时，钥匙还在砾生手里。蓝线先结了霜，三更才压上蜡。","二更已还原  ·  换页的人还不能认定","回到问山台"),
    RISE(1,"小满，潮要涨了。随我去问山。","梨花渡  ·  天将明",""),
    DAWN(1,"山答应了，你再当面按印，大家才能续住一年。","食指向左拨铃下红珠。问话时可张掌举手打断","拨铃问山"),
    CHANT(1,"梨山婆婆，今年还肯不肯再留我们住一年？","张开手掌，向上举起。也可以听她问完","举手打断"),
    CUT(0,"奶奶，等一下！我手上有几个人？","槐婆婆停住了。听……",""),
    ECHO(4,"好。","……啊嚏！",""),
    CAUGHT(2,"她明明住了口。刚才那声「好」，是从她袖口里出来的。","刚才问的是人数，为什么只答了一声「好」？","细看答叶"),
    HEARD(2,"又一个喷嚏。每年都一样，连吸鼻子的声音都一样。","换个问题试试，也许能听出什么","细看答叶"),
    LEAF(0,"这半只梨，是谁刻在叶柄上的？","先私下问蓼蓼，或让所有人听答叶","私下问蓼蓼"),
    INVITE(2,"你靠近些。别让奶奶听见。","私下  ·  小满与蓼蓼","听她开价"),
    BARGAIN(2,"梨树上挂着孩子们头一回唱的春歌。你肯保果园，我就说。","许诺会留下记录。你也可以不答应","保果园"),
    COUNTER(0,"我只能保老街。歌可以搬，学堂的地板搬不走。","私下  ·  只还这一次价","听她答复"),
    REFUSED(2,"那就让叶子自己说吧。我在池边听见的，先不说了。","没有成交，仍可查验答叶","试吹答叶"),
    CONFIDE(2,"昨夜奶奶用左手食指压着叶子。手一挪，漏出半声喷嚏。","只说给你听  ·  别让她知道我去过禁园","试吹答叶"),
    BLOW(2,"我问它，今天海水有多高？","听听看，换个问题，它还会怎么答","听答叶"),
    AGAIN(4,"好。","又是同一个喷嚏。答叶上只刻了半只梨","问奶奶另一半呢"),
    MOTHER(1,"每年都问同一句？小孩子才喜欢一字不差地背。","她的手停在针线包的左袋上","再问一次"),
    HIDE(1,"左袋？里头就几根针。你们拿着答叶，还缺什么？","拿两片叶柄的缺口对质","要她交出问叶"),
    SCAR(1,"刻那半只梨时，刀尖滑了。你小时候总说，这也是叶脉。","食指的白印，正接着叶柄上那道斜痕","请她摊开问叶"),
    GIVE(1,"我想过烧掉它。可万一有一天，她也想听听自己答应过什么呢？","左边是问叶，右边是答叶","拿起两片叶"),
    JOIN(0,"你看，两只叶柄上各有半只梨。","双手各捏一片，提起转腕，让两半梨相接","双手合叶"),
    PAST(1,"再陪我们过这一个冬天，明春我头一个来叫你，好不好？","第一年的问叶  ·  听清她问了多久","听当年的回答"),
    ONCE(4,"好。","她只答应了一个冬天。后来每年，都是这一次的回答","回到桌前"),
    SAIL(3,"把两片叶的事说出来，明年就得搬。先保哪一边？","砾生握紧了手里的船绳","听砾生的条件"),
    STREET(3,"我闺女听不见。学堂那排地板连着，她踩着就能跟大家打拍子。","砾生主张保老街，等你表态","说出打算"),
    ORCHARD(3,"先保梨树吧。你替我记着，孩子们的歌里也有我闺女那份。","砾生主张保果园，等你表态","说出打算"),
    STANCE(0,"今天我们能替谁许诺？","本轮公开表态，最后一潮还要再投票","保果园"),
    RECONSIDER(2,"小满，你刚才可不是这么跟我说的。","私下  ·  改口会留下记录，承诺仍在","仍然改口"),
    KEPT(2,"我把你答应我的那句话，唱给自己听了一路。","私下  ·  你们这一次站在了一起","看桌上的约定"),
    BROKE(2,"我记得你答应我时唱的是哪个调。后半句，我接不上了。","私下  ·  蓼蓼记住了这次改口","看桌上的约定"),
    EXPOSE(2,"昨夜我进了禁园。小满，你拿什么话换我开口的？当着大家，再说一遍。","蓼蓼当众承认去过禁园","把原约放到桌上"),
    RESULT(0,"她答应的是一个冬天。我们却把这声「好」用了这么多年。","两片旧叶  ·  当年的问答已还原","去红桥"),
    STAIRS(3,"跟着水痕走。当心，第三阶长了青苔。","问山台　·　退潮石阶　·　红桥下",""),
    FAITH(2,"刚才你说到做到了。把手给我，我替你认一认。","蓼蓼看向你的腕绳","让她认结"),
    DISTANCE(2,"刚才那句，我没告诉他们。你别再拿好听的话哄我了。","私下  ·  蓼蓼把手缩回袖口","等她答复"),
    SCOLD(2,"我把进禁园的事都说了。现在，谁还敢把手交给你？","蓼蓼当众翻出了那句旧约","等她答复"),
    FREE(2,"你手腕上的结，跟桥底下一样。最后一圈都少绕了一回。","蓼蓼在比两道活结","问她该拉哪头"),
    SEED(2,"姐姐怕你拉错，绳耳里缝了颗梨核。摸到硬的那头了吗？","金色的梨核在右边小绳耳里","问砾生借一只手"),
    SILENT(2,"你自己认吧。我去看着孩子。","沿桥绳找少绕的一圈，小心别惊动摇篮","问砾生借一只手"),
    CRADLE(3,"我闺女贴着船板，听着底下一下、一下，才睡得着。解了绳，今晚呢？","借腕  ·  今夜让她枕着你的脉搏睡","今晚借她手腕"),
    FERRY(3,"等你提起船，我得选。接住船，还是先抱紧她。","砾生看向摇篮","听砾生答复"),
    HELP(3,"提左边的黄环。船一起来，我替你扣住。","提稳后可以松手，再去解桥绳","托船解绳"),
    ALONE(3,"我得抱住她。你一手托船，另一手拉绳耳，慢些。","船悬着才能解结，两手要配合","托船解绳"),
    MOOR(0,"姐说过，留一只小耳朵，我一拉就能解开。","捏住船上黄环，向上提稳","托船解绳"),
    EBB(0,"船底下……还有东西在动。","水位正往下落",""),
    SISTER(0,"那是只手。红绳也少绕了一圈……姐？小半，是你吗？","桥下的手腕和你的腕绳是一对","问奶奶那块毡"),
    GRANNY(1,"那块毡……是我缝的。一年缝一层。","槐婆婆捏着左手食指","等她说完"),
    TOLD(1,"十五年了。我怕她听见你叫她，也怕她再也听不见。","婆婆说出了缝毡的缘由","揭开毡角"),
    DENY(1,"水凉，垫厚些罢了。你把船拴回去吧。","婆婆又把左手拢回了袖里","自己查验"),
    FELT(0,"这下面，怎么有道银边？","捏住红线头，往上提，再翻向远处","翻开毡角"),
    PULSE(0,"左耳……砾生，你女儿贴着船板听的，是不是这个？","用食指轻触银片，停到第二下心跳","贴指听脉"),
    EAR(3,"就是这个。她睡不着，我就把摇篮系回去。原来是你姐姐，一直哄她睡。","十五层毡下的银片刻着「左耳」","把证词放到一起"),
    CROSSING(0,"说好了开春就叫你。姐，你等了多少个春天？","红桥下  ·  往梨根深处去","循声入山"),
    DESCEND(2,"别急着走。水声在身后了。听，前面还有一下。","红桥　·　梨根深处　·　左耳",""),
    LANTERN(0,"灯一靠近，根里的光就往前跑。","捏住左边灯环，提起照过根上的花，再挂到右边","提灯探路"),
    LEAFASK(2,"这片舌叶，只能再留一句声音。你肯替孩子们问问她吗？","蓼蓼把最后一片舌叶拢在掌心","等蓼蓼决定"),
    OATH(2,"她醒来，先问她愿不愿意。她要是摇头，我就把叶子折了。","私下  ·  许诺会占用醒来后的第一个问题","答应先问春歌"),
    FOLDED(2,"我把叶子收起来。等她自己想唱了，再唱吧。","蓼蓼收回了舌叶","看奶奶手里的纸"),
    INKMAIL(1,"你写给海那边的信……封口上的梨花，我一朵也没碰坏。","槐婆婆抱着一包旧信","等奶奶松手"),
    LETTERS(1,"拿去吧。最薄的那封，里头只画了一张歪歪的床。","信放在铃旁，等小半自己拆","看向砾生"),
    HIDDEN(1,"等她先认出你，好不好？我还不知道，该怎么把这些年还给她。","婆婆仍把信抱在怀里","看向砾生"),
    BRACE(3,"铃架松了。我若松开孩子的手，你得记得咱们在船边说过的话。","砾生在看你的手腕","听他的决定"),
    BRACED(3,"这头我按住。你只管拨铃舌。","砾生接住了左边的稳绳","找铃口的毡扣"),
    SOLO(3,"她攥着我，不肯松。左边那道稳绳，得你自己按住。","一手稳住铃架，另一手拨响铃舌","找铃口的毡扣"),
    UNWRAP(0,"铃口还缠着一圈毡。红线头藏在边上。","捏住右边红扣，顺着铃沿向左揭开","揭开毡扣"),
    CALLNAME(0,"这是奶奶的字。她睡得沉。叫她小半，别叫她山。","铃壁上留下的名字","握住铃绳"),
    TOLL(0,"这回，等她自己答。","捏住铃舌下的红穗，向右荡开再松手","拨响左耳铃"),
    RING(0,"小半！","等一等，山里有了回音",""),
    HELLO(4,"小满？……你长到我眼睛这么高了？","她在等你开口","走近一点"),
    FIRST(0,"姐，我有好多话想问你。","先替谁开口？她刚醒，只问一件事","先问我的信"),
    HOLDWORD(2,"小满。刚才在黑里，你答应我，见了她先问哪一句？","私下  ·  改口后蓼蓼会收起舌叶","照约定问"),
    SONG(4,"记住我叫小半。还有，明年换一首新歌，别拿今天这句替我回答。","你替蓼蓼问了，能否给孩子们留一句春歌","问她何时起来"),
    MAIL(4,"先把信放在我手上。奶奶，今天你坐下来，让我自己拆。","你问她，愿不愿意拆开这些信","问她何时起来"),
    MISSING(4,"我一封也没听见。你先念最短的那一封，好吗？","你问她，有没有收到寄去海那边的信","问她何时起来"),
    GIRL(4,"可以。等你把船靠了岸，带她来找我。她喜欢哪只手？","你替砾生问，女儿能不能握一会儿她的手","问她何时起来"),
    DISMAY(2,"这片叶子我收起来了。她刚才那句话，不是说给我留的。","蓼蓼没留下小半的声音","问小半何时起来"),
    WHEN(4,"今天。我等你们把人带到石滩。再过冬，我想找个地方趴着睡一回。后背痒得我都快受不了了。","你问她，想什么时候起来","记下小半的意思"),
    WISH(0,"好。今天。等大家都上了岸，我就回来接你。","梨根深处  ·  小半亲口说了自己的打算","回渡口封存"),
    SHORE(4,"先把人都接到石滩。我等你们。","梨根渐远　·　潮水回到渡口",""),
    SWAP(3,"把票根翻过来。我也给你看一样东西。就咱俩看，成吗？","冬七票根换舱底白页。双方点头才换，引用对方的私证就会公开",""),
    COVER(0,"都压在手心里。等他们自己拿主意。","两两背对背换证，未成交的原件各自收回","看手心"),
    SIGN(0,"纸上只剩一行。要把哪件事签在自己名下？","每人可补一份证言，也可不署名。两人能互证",""),
    DEPOSE(2,"真写下去，明天他们就知道我去过哪儿了。","各自选证言，齐了再一起拆","拆证言"),
    SIGNED(0,"每个人只能多认一件事。合得上的，写在一起。","署名只补旁证，桌上的原件仍可引用","封存换页案"),
    PAGEWHO(0,"谁把冬渡票换进春祭册？","先指人，再引同伴的一件证物",""),
    PAGEWHY(0,"二更末，谁能打开那把锁？","换页案　·　选一件别人的证物",""),
    ECHOWHO(0,"又是谁年年替小半回答？","代答案　·　自己的判断先别说出口",""),
    ECHOWHY(0,"这一声好，是从哪儿来的？","代答案　·　选一件别人的证物",""),
    STAMP(0,"印是我的。这回我得自己按。","提起右边的朱印，移到红圈上方，压稳再松手","落印封存"),
    SEALED(3,"谁也别替谁改。都按好了，一起拆。","每席独立封存两案，开封后公开","一起开封"),
    PAGEOPEN(3,"票是我换的。船早就补好了。我舍不得她夜里睡觉的地方。","二更值签、池边抽页和蜡下的霜锁定砾生","核对换页案"),
    SLIPS(0,"票能认出领票人。还得把钥匙对上抽页的时辰。","换页案","再拆代答案"),
    ECHOOPEN(1,"我从袖口里吹的。她只答应过一个冬天。我总想，明年再叫她。","问叶接上答叶，袖口的喷嚏年年一样","核对代答案"),
    VOICES(0,"能认出桥下是谁，还得认出是谁吹了叶子。","代答案","看最后一潮"),
    BIDS(3,"人都上岸了。还剩一潮。保老街，还是保果园？","公开许诺要保的一边和愿付的代价，最后各投一票",""),
    OFFERS(1,"我的名字可以写在纸上。说好的事，明早也得作数。","三席各自开价，齐了再亮约","亮约"),
    TERMS(2,"听清了。等船开走，我还记得你们今天的话。","公开约定","写下自己的决定"),
    DUTY(0,"她今晚还得枕着谁的手睡。","先决定愿不愿意把手腕借给女孩过夜",""),
    PICK(0,"掌心里只剩一颗梨核。","左边老街，右边果园。三票定局。平票复投一次",""),
    WARN(0,"梨核一落水，这句话就收不回来了。","这一票和之前的话不一样","仍按此票"),
    DROP(0,"我自己来放。","捏起中央梨核，提起移到选好的船上再松手","投下梨核"),
    COUNT(2,"船还拴着。等最后一颗梨核落下。","每人一票，封存前互不可见","开票"),
    TIE(3,"两边各两颗。还有谁肯多让出点地方？","可再谈一轮。仍平票，先装老街","重新开价"),
    ISLAND(2,"把根系在一起！明早就在树荫下上课。","果园连成了浮岛。老街的门牌沉进水里","看谁兑现了"),
    LANE(1,"学堂的门槛还在。梨核给我，明年再种。","老街入坞。果园滑进水里，只剩一围裙梨核","看谁兑现了"),
    DEBTS(0,"船上的人都到了。还有几句话，得在岸上算清。","四席的最终选择","看孩子的手"),
    WRIST(0,"她把手伸出来了。听得见吗？一下，又一下。","女孩过夜的地方","看奶奶的针线包"),
    LETTEREND(0,"小满，你画的那些屋子，怎么都歪向海那边？","婆婆和十六年的信","听蓼蓼的叶子"),
    SONGEND(0,"我问过她了。明年的歌，明年再问。","蓼蓼的最后一片舌叶","去看学堂"),
    SCHOOL(0,"等天亮，我带她去上第一堂课。","砾生的最后一条船","抬头看山"),
    DIVIDE(4,"去海边，走三日？……到了。来，最后一只梨，你来分。","双手捏两边红环，一起提起，再慢慢分开","双手分梨"),
    BITE(4,"大的归我。明年想吃，自己种。","小半先咬了一口大的。","重看潮落");

    val altar get()=this in DAWN..RESULT
    val bridge get()=this in STAIRS..CROSSING
    val roots get()=this in DESCEND..WISH
    val finale get()=this>=SHORE
    val timed get()=this==RISE||this==CHANT||this==CUT||this==ECHO||this==STAIRS||this==EBB||this==DESCEND||this==RING||this==SHORE
    val pool get()=this in POOL..CLOCK
    val screen get()=this in POOL..WITNESS
    val physical get()=when(this){
        OFFER,OPEN,INK,TAKE,FIT,PEEL,SIGHT,LOCK,WAX,SLIP,DAWN,CHANT,JOIN,MOOR,FELT,PULSE,LANTERN,UNWRAP,TOLL,STAMP,DROP,DIVIDE->true
        else->false
    }
    val alternate get()=when(this){
        READ->"先私问"
        POOL->"先问奶奶"
        QUESTION->"就是你换的页"
        CLOCK->"再看灯影"
        HEARD,CAUGHT,LEAF->"请她再问一次"
        BARGAIN->"只保老街"
        STANCE->"保老街"
        RECONSIDER->"照约定说"
        RESULT->"重听旧叶"
        CRADLE->"先不许诺"
        CROSSING->"从头重演"
        OATH->"不许诺"
        FIRST->"先问孩子"
        HOLDWORD->"仍要改口"
        WISH->"再演山腹"
        else->null
    }
}
internal data class Hand(val side:Int,val index:V,val thumb:V,val wrist:V,val rot:Q,val strength:Float=0f,val joints:List<V>?=null){
    val pin get()=(index+thumb)*.5f
}
internal class Desk(initial:Beat=Beat.OFFER,clues:Int=0,ledger:String=""){
    val council=Council(this,ledger)
    val token=TideHands()
    var found=clues
        private set
    val witnessed get()=found and 1!=0
    val entrusted get()=found and 2!=0
    val reviewing get()=found and 4!=0
    val interrupted get()=found and 8!=0
    val rite=Rite()
    val leaves=Leaves()
    val pact get()=when{
        found and 16!=0->"果园"
        found and 32!=0->"老街"
        else->null
    }
    val position get()=if(found and 64!=0)"老街" else "果园"
    val checkedScar get()=found and 128!=0
    val committed get()=found and 256!=0
    val backing get()=if(found and 512!=0)"果园" else "老街"
    val exposed get()=found and 1024!=0
    val guideKnot get()=found and 2048!=0
    val lend get()=found and 4096!=0
    val helper get()=found and 8192!=0
    val told get()=found and 16384!=0
    val seenBridge get()=found and 32768!=0
    val songPact get()=found and 65536!=0
    val letters get()=found and 131072!=0
    val braced get()=found and 262144!=0
    val askedSong get()=found and 524288!=0
    val askedGirl get()=found and 1048576!=0
    val answered get()=found and 2097152!=0
    val firstReply get()=when{askedSong->Beat.SONG;askedGirl->Beat.GIRL;letters->Beat.MAIL;else->Beat.MISSING}
    val trust get()=when{exposed->Beat.SCOLD;pact==null->Beat.FREE;pact==position->Beat.FAITH;else->Beat.DISTANCE}
    val witness get()=when(beat){
        Beat.INVITE,Beat.COUNTER,Beat.BROKE,Beat.FAITH,Beat.DISTANCE,Beat.SCOLD,Beat.FREE->2
        Beat.LEAFASK->2
        Beat.MOTHER,Beat.GRANNY,Beat.INKMAIL->1
        Beat.SAIL,Beat.FERRY,Beat.BRACE->3
        else->0
    }
    val rope=Mooring()
    val ear=EarBell()
    var beat=initial
        private set
    val socket=V(.607f,.172f,-.3815f)
    val ink=V(.914f,.17f,.254f)
    val curl=Curl()
    val rest=V(-.63f,.217f,.205f)
    var paper=if(initial>=Beat.PEEL) socket else rest
    var rotation=Q()
    var progress=0f
    var aligned=false
    var owner=-1
    private var start=V()
    private var contact=V()
    private var relative=Q()
    private var settling=1f
    private var releasePoint=rest
    private var releaseTilt=Q()
    private var other=-1
    private var supportContact=V()
    private var grasp=V()
    private var lifted=false
    private val closed=BooleanArray(2)
    private val armed=BooleanArray(2)
    private val rub=arrayOfNulls<V>(2)
    private val previous=arrayOfNulls<V>(2)
    private var last=0L
    val holding get()=owner>=0||leaves.count>0||rope.busy||ear.busy||token.busy
    val loose get()=beat==Beat.READ||beat==Beat.FIT
    val joined get()=beat>=Beat.PEEL
    fun heldPoint(side:Int):V?=when{
        beat.finale->token.pad(side)
        beat.roots->ear.pad(side)
        beat.bridge->rope.pad(side)
        beat==Beat.JOIN->leaves.held(side)?.pad
        loose&&other==side->paper+rotation*supportContact
        owner!=side->null
        loose||beat==Beat.TAKE->paper+rotation*contact
        beat==Beat.PEEL->curl.edge(start.z)
        beat==Beat.OPEN||beat==Beat.OFFER->V(0f,.179f,-.34f*(1-give))+
            rz(turn*HALF_TURN)*V(start.x.coerceIn(.16f,1.177f),.082f,(start.z+if(beat==Beat.OFFER).34f else 0f).coerceIn(-.66f,.66f))
        else->watchPoint(beat,progress)
    }
    val give get()=if(beat==Beat.OFFER)progress else 1f
    val turn get()=if(beat>Beat.OPEN)1f else if(beat==Beat.OPEN)progress else 0f
    val peel get()=if(beat>Beat.PEEL)1f else if(beat==Beat.PEEL)progress else 0f
    private fun drop(){
        if(holding&&(loose||beat==Beat.TAKE)){
            releasePoint=paper;releaseTilt=rotation;settling=0f
        }
        owner=-1;other=-1;progress=0f;lifted=false;aligned=false
        rub.fill(null);previous.fill(null)
    }
    fun pause(){
        token.cancel()
        ear.cancel()
        rope.cancel()
        leaves.cancel()
        drop();armed.fill(false);closed.fill(false);last=0L;rite.resetHands()
    }
    fun advance(ask:Boolean=false,decline:Boolean=false,decision:Boolean?=null,pick:Int=-1){
        if(beat.finale){
            beat=council.next(beat,pick,ask)
            token.cancel()
            return
        }
        drop()
        beat=when(beat){
            Beat.READ->if(ask)Beat.ASK else Beat.FIT
            Beat.POOL->if(ask)Beat.LOCK else Beat.SIGHT
            Beat.SIGHT->{found=found or 1;Beat.WITNESS}
            Beat.WITNESS->when{
                reviewing->Beat.CLOCK
                entrusted->Beat.COMPARE
                else->Beat.LOCK
            }
            Beat.LOCK->{found=found or 2;Beat.TRUST}
            Beat.TRUST->if(witnessed)Beat.COMPARE else Beat.SIGHT
            Beat.QUESTION->if(ask)Beat.REBUT else Beat.CLOCK
            Beat.REBUT->Beat.QUESTION
            Beat.CLOCK->if(ask){found=found or 4;Beat.SIGHT}else Beat.RISE
            Beat.DAWN->{found=found and 8.inv();Beat.CHANT}
            Beat.CHANT->if(ask){found=found or 8;Beat.CUT}else Beat.ECHO
            Beat.ECHO->if(interrupted)Beat.CAUGHT else Beat.HEARD
            Beat.CAUGHT,Beat.HEARD->if(ask)Beat.DAWN else Beat.LEAF
            Beat.LEAF->if(ask)Beat.DAWN else if(decline)Beat.BLOW else Beat.INVITE
            Beat.INVITE->if(decision==false)Beat.REFUSED else Beat.BARGAIN
            Beat.BARGAIN->when{
                decline->Beat.REFUSED
                ask->Beat.COUNTER
                else->{found=found or 16;Beat.CONFIDE}
            }
            Beat.COUNTER->if(decision?:interrupted){found=found or 32;Beat.CONFIDE}else Beat.REFUSED
            Beat.CONFIDE,Beat.REFUSED->Beat.BLOW
            Beat.MOTHER->if(decision==true)Beat.GIVE else Beat.HIDE
            Beat.HIDE->if(ask&&pact!=null){found=found or 128;Beat.SCAR}else Beat.GIVE
            Beat.ONCE->if(committed)Beat.RESULT else Beat.SAIL
            Beat.SAIL->if(decision==true){found=found or 512;Beat.ORCHARD}else Beat.STREET
            Beat.STREET,Beat.ORCHARD->Beat.STANCE
            Beat.STANCE->{
                found=if(ask)found or 64 else found and 64.inv()
                if(pact!=null&&pact!=position)Beat.RECONSIDER
                else{found=found or 256;if(pact==null)Beat.RESULT else Beat.KEPT}
            }
            Beat.RECONSIDER->{
                found=found or 256
                if(ask){found=found xor 64;Beat.KEPT}else Beat.BROKE
            }
            Beat.BROKE->if(decision==true){found=found or 1024;Beat.EXPOSE}else Beat.RESULT
            Beat.KEPT,Beat.EXPOSE->Beat.RESULT
            Beat.RESULT->if(ask)Beat.PAST else if(decline){found=0;Beat.OFFER}else Beat.STAIRS
            Beat.STAIRS->trust
            Beat.FAITH,Beat.DISTANCE,Beat.SCOLD,Beat.FREE->{
                if(decision?:(trust==Beat.FAITH||trust==Beat.FREE)){
                    found=found or 2048;Beat.SEED
                }else Beat.SILENT
            }
            Beat.SEED,Beat.SILENT->Beat.CRADLE
            Beat.CRADLE->{if(!ask)found=found or 4096;Beat.FERRY}
            Beat.FERRY->if(decision?:(lend||(!exposed&&position==backing))){
                found=found or 8192;Beat.HELP
            }else Beat.ALONE
            Beat.HELP,Beat.ALONE->Beat.MOOR
            Beat.SISTER->if(seenBridge)Beat.CROSSING else Beat.GRANNY
            Beat.GRANNY->if(decision?:(checkedScar||exposed)){
                found=found or 16384;Beat.TOLD
            }else Beat.DENY
            Beat.TOLD,Beat.DENY->Beat.FELT
            Beat.EAR->{found=found or 32768;Beat.CROSSING}
            Beat.CROSSING->if(ask){found=0;Beat.OFFER}else if(decline)Beat.EBB else Beat.DESCEND
            Beat.LEAFASK->if(decision?:(trust==Beat.FAITH||guideKnot))Beat.OATH else Beat.FOLDED
            Beat.OATH->{if(!ask)found=found or 65536;if(ask)Beat.FOLDED else Beat.INKMAIL}
            Beat.INKMAIL->if(decision?:told){found=found or 131072;Beat.LETTERS}else Beat.HIDDEN
            Beat.LETTERS,Beat.HIDDEN->Beat.BRACE
            Beat.BRACE->if(decision?:(lend||helper&&!exposed)){found=found or 262144;Beat.BRACED}else Beat.SOLO
            Beat.BRACED,Beat.SOLO->Beat.UNWRAP
            Beat.FIRST->{
                if(decline&&songPact)found=found or 524288 else if(ask)found=found or 1048576
                if(songPact&&!askedSong)Beat.HOLDWORD else firstReply
            }
            Beat.HOLDWORD->{
                if(!ask)found=(found and 1048576.inv()) or 524288
                firstReply
            }
            Beat.SONG,Beat.GIRL,Beat.MAIL,Beat.MISSING->if(songPact&&!askedSong&&!answered)Beat.DISMAY else Beat.WHEN
            Beat.WHEN->{found=found or 2097152;Beat.WISH}
            Beat.WISH->if(ask){found=found and 65535;Beat.CROSSING}else if(decline)firstReply else Beat.SHORE
            else->Beat.entries[beat.ordinal+1]
        }
        paper=if(joined)socket else rest
        rotation=Q()
        settling=1f
    }
    fun tick(now:Long,dt:Float){
        if(last!=0L&&now-last>180)pause()
        if(beat in Beat.JOIN..Beat.RESULT)for(b in leaves.blades)b.ease(dt,beat>Beat.JOIN)
        if(!holding&&settling<1f){
            settling=(settling+dt/.32f).coerceAtMost(1f)
            val t=settling
            val f=t*t*(3-2*t)
            val r=sin(HALF_TURN*t)*(1-t)
            paper=releasePoint+(rest-releasePoint)*f+V(0f,.085f*r,.063f*r)
            rotation=releaseTilt.mix(Q(),f)*rx(-.17f*r)
            support()
        }
    }
    private fun support(){
        if(abs(paper.x)>1.78f||abs(paper.z)>1.12f)return
        val dy=abs((rotation*V(.535f)).y)+abs((rotation*V(z=.184f)).y)
        paper=paper.copy(y=max(.18f+dy,paper.y))
    }
    private fun grip(h:Hand){
        if(h.side==owner||holding&&!loose)return
        val p=h.pin
        val ok=when(beat){
            Beat.OFFER->p.near(V(.62f,.26f,-.34f),.67f,.2f,.72f)
            Beat.OPEN->p.near(V(.92f,.26f,0f),.43f,.19f,.73f)
            Beat.TAKE,Beat.READ,Beat.FIT->{
                val off=rotation.inv()*(p-paper)
                if(!off.near(V(),.622f,.135f,.26f))return
                val point=V(off.x.coerceIn(-.535f,.535f),0f,off.z.coerceIn(-.183f,.183f))
                // Reject two estimates of the same pinch within 3 cm.
                if(owner>=0&&(point-contact).length()*UNIT<.03f)return
                supportContact=contact
                contact=point
                relative=h.rot.inv()*rotation
                true
            }
            Beat.PEEL->p.near(V(.714f,.2f,.298f),.18f,.15f,.175f)
            Beat.SIGHT,Beat.LOCK,Beat.WAX,Beat.SLIP->watchGrip(beat,p)
            else->false
        }
        if(ok){
            other=owner;owner=h.side;start=p;lifted=false;aligned=false;settling=1f
            if(beat==Beat.PEEL)curl.fit(V())
        }
    }
    private fun movePaper(h:Hand,releasing:Boolean){
        if(!releasing)grasp=h.rot.inv()*(h.pin-h.wrist)
        rotation=(h.rot*relative).unit()
        paper=h.wrist+h.rot*grasp-rotation*contact
        support()
        val dist=(paper-socket).length()
        aligned=beat==Beat.FIT&&(!releasing||aligned)&&
            dist<(if(aligned).25f else .17f)&&abs(rotation.w)>(if(aligned).96f else .985f)
        if(aligned){paper=socket;rotation=Q()}
    }
    fun clock(now:Long){
        if(rite.due(beat,now))advance()
    }
    fun sample(now:Long,hands:List<Hand>,wall:Long=now){
        if(last!=0L&&now-last>180)pause()
        last=now
        if(beat.finale){
            if(beat.physical&&token.step(beat,now,hands,council.orchardPick))advance()
            return
        }
        if(beat.roots){
            if(beat.physical&&ear.step(beat,now,hands,braced)){ear.cancel();advance()}
            return
        }
        if(beat.bridge){
            if(beat.physical&&rope.step(beat,now,hands,helper)){rope.cancel();advance()}
            return
        }
        if(beat==Beat.JOIN){
            if(leaves.step(now,hands))advance()
            return
        }
        if(beat==Beat.DAWN||beat==Beat.CHANT){
            clock(wall)
            if(beat==Beat.DAWN&&rite.ring(hands))advance()
            else if(beat==Beat.CHANT&&rite.raised(hands,now))advance(true)
            return
        }
        for(i in 0..1)if(hands.none{it.side==i}){
            armed[i]=false;closed[i]=false;rub[i]=null;previous[i]=null
            if(other==i)other=-1
            if(owner==i&&(!loose||other<0))drop()
        }
        for(h in hands){
            val i=h.side
            val gap=(h.thumb-h.index).length()*UNIT
            if(gap>.033f&&h.strength<.38f)armed[i]=true
            val pinch=armed[i]&&(if(closed[i])gap<.033f||h.strength>.44f else gap<.02f||h.strength>.72f)
            if(beat==Beat.INK){
                val p=h.index
                if(!pinch&&abs(p.y-ink.y)<.075f&&hypot(p.x-ink.x,p.z-ink.z)<.16f){
                    if(rub[i]==null||(p-(previous[i]?:p)).length()>.17f)rub[i]=p
                    previous[i]=p
                    val delta=p-rub[i]!!
                    progress=(hypot(delta.x,delta.z)/.094f).coerceAtMost(1f)
                    if(progress>=1){advance();return}
                }else{rub[i]=null;previous[i]=null;if(rub.all{it==null})progress=0f}
            }
            if(pinch&&!closed[i])grip(h)
            if(other==i&&(!pinch||(h.pin-(paper+rotation*supportContact)).length()>.20f))other=-1
            closed[i]=pinch
        }
        if(owner<0)return
        val hand=hands.firstOrNull{it.side==owner}
        if(hand==null||!closed[owner]){
            if(loose&&other>=0&&closed[other]){
                val supporting=hands.firstOrNull{it.side==other}
                if(supporting!=null){
                    grip(supporting)
                    other=-1
                    if(owner==supporting.side){movePaper(supporting,false);return}
                }
            }
            // A still-tracked supporting pinch may preserve custody. A missing
            // owner alone can never count as a deliberate release onto the star.
            if(hand==null){drop();return}
            if(loose&&aligned)movePaper(hand,true)
            val complete=if(beat.pool)progress>=.89f&&watchTravel(beat,hand.pin-start)>=.82f
                else !loose&&beat!=Beat.TAKE&&progress>=.72f
            if(aligned||complete)advance() else drop()
            return
        }
        val p=hand.pin
        val d=p-start
        progress=when(beat){
            Beat.OFFER->d.z/.34f
            Beat.OPEN->{
                if(d.y>.15f)lifted=true
                if(lifted)atan2(max(0f,d.y),p.x)/HALF_TURN else 0f
            }
            Beat.PEEL->{curl.fit(d);(-d.x+.18f*d.y)/.91f}
            Beat.SIGHT,Beat.LOCK,Beat.WAX,Beat.SLIP->watchTravel(beat,d)
            Beat.TAKE,Beat.READ,Beat.FIT->{
                movePaper(hand,false)
                if(beat==Beat.TAKE&&max(d.y,d.z)>.215f)beat=Beat.READ
                0f
            }
            else->0f
        }.coerceIn(0f,1f)
    }
}
