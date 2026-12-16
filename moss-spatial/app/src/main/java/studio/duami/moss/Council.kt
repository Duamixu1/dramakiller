package studio.duami.moss

// The serialized record lives in the same preferences transaction as the beat.
// -1 is always an unsealed slot. Page and echo slips each store suspect + source.
internal class Council(private val d:Desk, saved:String){
    private val testimony=IntArray(4){-1}
    private val slips=IntArray(4){-1}
    private val offers=IntArray(4){-1}
    private val ballots=IntArray(4){-1}
    private val previous=IntArray(4){-1}
    private val firstOffer=IntArray(4){-1}
    private val draft=IntArray(6){-1}
    private val trades=IntArray(4){-1}
    // Public bed-board pledge and private fulfilment. Only the first is visible before COUNT.
    private val bed=IntArray(2){-1}
    private val record=listOf(testimony,slips,offers,ballots,previous,firstOffer,draft,trades,bed)
    init{
        val raw=saved.split(',').map{it.toIntOrNull()}
        // Pre-exchange saves never imply consent, even when restored mid-vote.
        val values=if(raw.size==30||raw.size==34)raw+List(36-raw.size){-1} else raw
        if(values.size==record.sumOf{it.size}&&values.none{it==null}){
            var i=0
            for(row in record)for(j in row.indices)row[j]=values[i++]!!
        }
    }
    fun save()=record.flatMap{it.toList()}.joinToString(",")
    private val names=listOf("小满","槐婆婆","蓼蓼","砾生")
    private val places=listOf("老街","果园","不许诺")
    private val sources=listOf("冬七票根","二更值签","池边背影","舱底白页","腕绳","左袋问叶","袖口答叶","桥下银片")
    private val work=listOf("借腕","还信交叶","留歌","腾船载桌椅")
    val second get()=previous[0]>=0
    val orchardPick get()=draft[5]==1
    val fruit get()=ballots.count{it>=0&&it%2==1}
    val orchard get()=fruit>2
    val pledgedBed get()=bed[0]==1
    val gaveBed get()=bed[1]==1
    fun vote(i:Int)=ballots[i]%2
    fun deed(i:Int)=ballots[i]>=2
    fun signed(i:Int)=testimony[i] in 0..1
    fun traded(i:Int)=trades[i]==1&&trades[3-i]==1
    private val privateNotes=listOf("白页背面有砾生二更补的蓝线","蓼蓼认出抽页左腕的黄穗","婆婆认下问叶背面的试吹记号","冬七背面压着换页的蓝线结")
    private fun source(i:Int,echo:Boolean)=digits(slips[i])[if(echo)3 else 1]
    fun disclosed(i:Int,echo:Boolean)=traded(i)&&slips[i]>=0&&echo==(i==2)&&source(i,echo)==3-i
    private fun receipt(id:Int)=if(traded(id))privateNotes[id]+"。引"+sources[3-id+if(id==2)4 else 0]+"会公开私证" else "没有换成。原件各自收回"
    fun note(k:Beat,id:Int)=if(k>=Beat.SIGN&&trades[id]>=0)receipt(id) else ""
    private fun revealed(echo:Boolean)=names.indices.filter{disclosed(it,echo)}.joinToString("。"){names[it]+"公开了私证，"+privateNotes[it]}
    private val keyPair get()=testimony[1]==0&&testimony[2]==0
    private val leafPair get()=testimony[1]==1&&testimony[2]==1
    private val paperPair get()=testimony[0]==0&&testimony[3]==0
    private val cordPair get()=testimony[0]==1&&testimony[3]==1
    private val old get()=when(d.pact){"老街"->0;"果园"->1;else->-1}
    private val publicSide get()=if(d.position=="果园")1 else 0
    val songBreach get()=d.songPact&&!d.askedSong
    val cold get()=d.trust==Beat.DISTANCE||d.exposed||songBreach
    val lostTrust get()=cold||old>=0&&vote(0)!=old
    val song get()=deed(2)&&d.askedSong
    val tally get()=(if(second)"复投　" else "")+"老街 ${4-fruit}　果园 $fruit"+if(fruit==2)"　仍平票，老街先走" else ""
    fun broken(i:Int):Boolean{
        val side=vote(i)
        return offers[i] in 0..1&&(side!=offers[i]||!deed(i))||
            firstOffer[i] in 0..1&&(side!=firstOffer[i]||!deed(i))||
            i==0&&(d.lend&&!deed(i)||publicSide!=side||d.exposed&&side!=old||pledgedBed&&!gaveBed)
    }
    private fun current(k:Beat)=when(k){
        Beat.COVER->trades
        Beat.DEPOSE->testimony;Beat.SEALED->slips;Beat.OFFERS->offers;Beat.COUNT->ballots;else->null
    }
    fun pending(k:Beat)=current(k)?.let{row->(1..3).filter{row[it]<0}}?:emptyList()
    fun submit(k:Beat,id:Int,n:Int):Boolean{
        val row=current(k)?:return false
        if(id !in 1..3||row[id]!=-1)return false
        val valid=when(k){
            Beat.COVER->n in 0..1
            Beat.SEALED->n in 1111..4444&&digits(n).all{it in 0..3}&&n/100%10!=id+1&&n%10!=id+1
            Beat.COUNT->n in 0..3&&!(id==2&&!d.askedSong&&n>=2)
            else->n in 0..2&&!(k==Beat.OFFERS&&id==2&&!d.askedSong&&n!=2)
        }
        if(valid)row[id]=n
        return valid
    }
    private fun digits(n:Int)=listOf(n/1000-1,n/100%10-1,n/10%10-1,n%10-1)
    private fun packed(a:Int,b:Int,c:Int,e:Int)=1111+a*1000+b*100+c*10+e
    fun suspect(id:Int,echo:Boolean)=digits(slips[id])[if(echo)2 else 0]
    fun supported(id:Int,echo:Boolean):Boolean{
        val src=source(id,echo)
        if(disclosed(id,echo))return true
        return if(echo)src==2||src==1&&(d.interrupted||leafPair)
        else src==1||src==2&&keyPair
    }
    fun sound(id:Int,echo:Boolean)=suspect(id,echo)==(if(echo)1 else 3)&&supported(id,echo)
    fun score(id:Int)=listOf(false,true).count{sound(id,it)}
    private fun bot(k:Beat,i:Int):Int{
        // Each puppet uses public testimony and its own memories. No hidden
        // opponent ballots or unopened drafts are consulted, even on a tie.
        val boat=if(d.backing=="老街")0 else 1
        return when(k){
            Beat.COVER->when(i){
                1->if(d.told||d.letters)1 else 0
                2->if(d.exposed||!cold)1 else 0
                else->if(!d.exposed&&(d.lend||d.braced||d.askedGirl))1 else 0
            }
            Beat.DEPOSE->when(i){
                1->if(d.checkedScar||d.letters)1 else if(d.told)0 else 2
                2->if(cold&&!d.exposed)2 else if(d.askedSong||d.interrupted)1 else 0
                else->if(d.lend||d.helper||d.letters)0 else 1
            }
            Beat.SEALED->when(i){
                1->packed(3,if(traded(1)&&!keyPair&&!d.exposed)3 else 2,if(d.told||leafPair)1 else 2,2)
                2->packed(if(keyPair||paperPair||testimony[1]==0)3 else 1,1,1,if(traded(2)&&!cold)3 else 1)
                else->packed(if(paperPair||keyPair||d.lend||traded(3))3 else 1,if(d.lend||traded(3))1 else 0,1,2)
            }
            Beat.OFFERS->when(i){
                1->if(pledgedBed&&firstOffer[3] in 0..1&&!disclosed(2,true)&&
                    (d.letters||firstOffer[2]==1&&d.told&&!d.exposed&&sound(0,true)))1
                    else if(!d.letters&&!leafPair&&!sound(0,true))2
                    else if(second&&d.told&&cordPair&&sound(0,true)&&!disclosed(2,true))1 else 0
                2->if(!d.askedSong||cold||disclosed(1,false))2 else if(old>=0)old else 1
                else->if(disclosed(0,false))2
                    else if(second&&!pledgedBed&&offers[0] in 0..1&&firstOffer[0]==offers[0]&&score(0)==2&&!d.exposed&&
                    (paperPair||traded(3)&&d.lend&&!cordPair))offers[0]
                    else if(d.lend||d.braced||paperPair||sound(0,false))boat else 2
            }
            Beat.COUNT->{
                val trusted=offers[0] in 0..1&&score(0)==2&&!d.exposed
                val side=when{
                    i==2&&cold->1
                    offers[i]!=2->offers[i]
                    i==2&&trusted&&old>=0->old
                    i==3->boat
                    i==2->1
                    else->0
                }
                val keep=when(i){
                    1->d.letters||leafPair||sound(0,true)
                    2->d.askedSong&&(!cold||leafPair)&&!disclosed(1,false)
                    else->!disclosed(0,false)&&(d.lend||d.braced||paperPair||sound(0,false))
                }
                side+if(keep)2 else 0
            }
            else->error("Not a simultaneous round")
        }
    }
    fun options(k:Beat)=when(k){
        Beat.SWAP->listOf("与砾生互看","把票收好")
        Beat.SIGN->listOf("认冬七的印","认腕上的结","不署名")
        Beat.PAGEWHO,Beat.ECHOWHO->names
        Beat.PAGEWHY->sources.slice(1..3)
        Beat.ECHOWHY->sources.slice(5..7)
        Beat.BIDS->if(second)listOf("街＋借腕","园＋借腕","不许诺","园＋借腕拆床")
            else listOf("老街＋借腕","果园＋借腕","不许诺")
        Beat.DUTY->if(pledgedBed)listOf("借腕也拆床","只借腕","都不做") else listOf("今夜借腕","收回手")
        Beat.PICK->places.take(2)
        else->emptyList()
    }
    private fun conflict():String{
        val v=draft[5]
        return listOfNotNull(
            if(old>=0&&old!=v)"曾答应蓼蓼保"+places[old] else null,
            if(publicSide!=v)"曾公开保"+places[publicSide] else null,
            if(d.lend&&draft[4]==0)"曾答应借腕" else null,
            if(pledgedBed&&!gaveBed)"许给学堂的床板没交" else null,
            if(listOf(offers[0],firstOffer[0]).any{it in 0..1&&(it!=v||draft[4]==0)})"违背渡口许诺" else null
        ).joinToString(" · ")
    }
    private fun checkCase(echo:Boolean,id:Int):String{
        val src=digits(slips[id])[if(echo)3 else 1]
        val who=suspect(id,echo)
        val verdict=if(who!=(if(echo)1 else 3))"指错了" else if(supported(id,echo))"人证相合" else "人对，依据不足"
        return "你据"+sources[src+if(echo)4 else 0]+"指"+names[who]+" · "+verdict
    }
    private fun manifest(echo:Boolean)=names.indices.joinToString("　"){names[it]+"→"+names[suspect(it,echo)]}
    private fun evidence(echo:Boolean)=names.indices.joinToString("，"){names[it]+"据"+sources[source(it,echo)+if(echo)4 else 0]}+
        revealed(echo).let{if(it.isBlank())"" else "。"+it}
    private fun signatures()=names.indices.joinToString("　"){
        val note=when(testimony[it]){
            0->listOf("认印","系穗","见穗","藏页")[it]
            1->listOf("认结","认伤","听叶","认毡")[it]
            else->"未签"
        }
        names[it]+note
    }
    private fun terms()=names.indices.joinToString("　"){names[it]+when(offers[it]){0->"保街";1->if(it==0&&pledgedBed)"园拆床" else "保园";else->"未许"}}
    private fun witness(echo:Boolean)=when{
        echo&&leafPair->"共同证言 · 旧伤合刀痕，池边听见她试吹"
        !echo&&keyPair->"共同证言 · 系钥匙和抽页的左腕都有黄穗"
        echo&&cordPair->"两道活结认出了小半，没认出吹叶人"
        !echo&&paperPair->"冬七与舱底白页只证换票，还要对值签"
        echo->"两片叶合出一只梨。袖口答声连喷嚏都没变"
        else->"二更抽页时砾生持钥匙，蓝线的霜在三更蜡下"
    }
    fun caption(k:Beat)=when(k){
        Beat.SIGNED->signatures()
        Beat.SLIPS->manifest(false)
        Beat.VOICES->manifest(true)
        Beat.TERMS->terms()
        Beat.DEBTS->names.indices.joinToString("　"){names[it]+(if(vote(it)==1)"园" else "街")+(if(broken(it))"·改" else "")}
        Beat.WRIST->if(deed(0))"女孩把手覆上小满的脉搏，慢慢睡着了。" else if(d.lend)"她等到夜半。小满没来，砾生隔着铺盖拍她的背。" else "砾生在石滩上，一下一下，拍着女儿的背。"
        Beat.LETTEREND->if(deed(1))"奶奶交出旧叶。小半拆开信，看见十二间歪房子。" else if(d.letters)"信还放在铃边。奶奶没有把旧叶交给大家。" else "信仍压在围裙里。小半第一次问，海那边有多远。"
        Beat.SONGEND->if(song)"小半朝叶尖唱了句「我叫小半」。舌叶恰好落下。" else "蓼蓼收好空叶，带孩子们自己学着唱。"
        Beat.SCHOOL->if(gaveBed&&deed(3))"床板铺在课桌下。女孩跺了一下脚。今夜，姐弟俩睡草席。" else if(gaveBed)"床拆了，船却没来。姐弟俩抬着木板，一直等到天黑。" else if(pledgedBed&&deed(3))"砾生捎来了桌椅。等女孩伸脚去够那块床板，小满低下了头。" else if(deed(3))"砾生把铺盖留在石滩，腾船接走了学堂的桌椅。" else "砾生的船装满铺盖。明早孩子们得坐在地上听课。"
        else->k.line
    }
    fun hint(k:Beat)=when(k){
        Beat.SIGN->receipt(0)
        Beat.PAGEWHO->before(false)
        Beat.ECHOWHO->before(true)
        Beat.PAGEWHY->if(traded(0))"引白页能佐证换页，也会失信于砾生" else "你指认了"+names[draft[0]]+" · 背影要对黄穗，值签记了谁当值"
        Beat.ECHOWHY->"你指认了"+names[draft[2]]+" · 桥绳只认人，袖口能追到答声"
        Beat.STAMP->"换页 "+names[draft[0]]+" · 代答 "+names[draft[2]]+"　提印到红圈，按稳松手"
        Beat.PAGEOPEN->revealed(false).ifBlank{witness(false)}
        Beat.ECHOOPEN->revealed(true).ifBlank{witness(true)}
        Beat.SLIPS->checkCase(false,0)
        Beat.VOICES->checkCase(true,0)
        Beat.TIE->if(firstOffer[3]==2)"砾生没许诺腾船。拆了床，木板也未必运得走" else "砾生许过腾船。婆婆舍不得让孩子失去能踩拍子的地板"
        Beat.BIDS->if(second)"拆床给学堂铺地，姐弟睡草席。砾生怕你顾不上孩子" else "你先前保"+d.position+" · "+(if(d.lend)"已答应借腕" else "未答应借腕")+" · 两案有据 ${score(0)}/2"
        Beat.TERMS->when{
            pledgedBed->"你许了床板。婆婆"+(if(offers[1]==1)"肯把学堂搬去果园" else "还没答应搬学堂")
            disclosed(0,false)->"你公开了白页背面的蓝线。砾生"+if(offers[3]==2)"没许诺腾船" else "仍愿意腾船"
            second&&cordPair->"两道活结认出了小半。婆婆看着你的手腕"
            second&&paperPair->"冬七对上了白页。砾生在听你还肯不肯借腕"
            else->"许诺连着代价 · 借腕、交叶还信、留歌、腾船"
        }
        Beat.DUTY->if(pledgedBed)"许了借腕和床板。砾生"+(if(offers[3]==2)"没许腾船" else "答应腾船")+"。拆了床，你们得睡草席" else if(d.lend)"你在桥下已经答应砾生。反悔会留下记录" else "砾生"+(if(offers[3]==2)"没有答应腾船" else "答应腾船载桌椅")+"，你愿意替他哄孩子吗？"
        Beat.PICK->terms()
        Beat.WARN->conflict()
        Beat.DROP->"捏起梨核，提到"+(if(orchardPick)"右船 · 果园" else "左船 · 老街")+"上方，停稳松手"
        Beat.ISLAND,Beat.LANE->tally
        Beat.DEBTS->"改 · 改了公开约定　你两案有据 ${score(0)}/2"
        Beat.WRIST->if(d.lend&&!deed(0))"桥下的借腕之约落了空" else "砾生记得那晚的手腕"
        Beat.LETTEREND->if(leafPair)"婆婆和蓼蓼一同认下了旧伤和喷嚏" else "她把那道旧伤留在册页边"
        Beat.SONGEND->when{songBreach->"私下 · 蓼蓼记得，你答应先问春歌，却改了口";old>=0&&vote(0)!=old->"私下 · 蓼蓼记得你许过"+places[old];cold->"私下 · 改口的那一刻，她记到了今天";old>=0->"私下 · 你守住了给蓼蓼的约定";else->"舌叶只留她同意留下的声音"}
        Beat.SCHOOL->if(pledgedBed&&!gaveBed)"小满许给学堂的床板没到" else if(orchard)"树荫下的第一堂课" else "老街的地板，仍能让她跟着踩拍子"
        Beat.BITE->tally+" · "+(if(song)"春歌留下了" else "一片空叶")
        else->k.guide
    }
    private fun before(echo:Boolean)=when{
        echo&&leafPair||!echo&&keyPair->witness(echo)
        echo->if(testimony[2]==1)"蓼蓼署名 · 昨夜试吹时漏出半声喷嚏" else if(cordPair)witness(true) else "两片叶合出一只梨，第一年只答应过一个冬天"
        testimony[1]==0->"婆婆署名 · 黄穗钥匙从二更到三更一直系在砾生左腕"
        paperPair->witness(false)
        else->"二更将尽，有人抽出白页。蓝线上的霜压在三更蜡下"
    }
    // Seat strings contain public facts and that seat's own receipt only.
    fun message(k:Beat,id:Int):String=when(k){
        Beat.COVER->when(id){
            1->"把问叶上的试吹记号给蓼蓼看，换她认出抽页人的黄穗。"
            2->"把禁园里认出的黄穗告诉婆婆，换她认问叶上的记号。"
            else->"让小满看白页背面的蓝线，换他给你看冬七票背。"
        }+"双方点头才换。引对方的私证会上公桌。"
        Beat.SIGN->receipt(id)
        Beat.SIGNED,Beat.PAGEWHO,Beat.PAGEWHY,Beat.ECHOWHO,Beat.ECHOWHY,Beat.STAMP->signatures()+"。"+before(false)+"。"+before(true)
        Beat.DEPOSE->listOf("","黄穗会暴露你交出了唯一的钥匙，旧伤会暴露你刻过梨。","签字会承认去过禁园。黄穗能找出抽页人，喷嚏能追到试吹的人。","白页会暴露你藏过原件，毡角会暴露女儿一直睡在桥下。")[id]
        Beat.SEALED->receipt(id)+"。"+before(false)+"。"+before(true)+"。每案各引同伴一件证物。"
        Beat.OFFERS->(if(second)"首轮各两票。你投了"+places[previous[id]%2]+"。可以改约。" else "")+
            (if(pledgedBed)"小满还许了自家床板给学堂铺地。得有人腾船。" else "")+
            (if(disclosed(3-id,false)||disclosed(3-id,true))names[3-id]+"把你的私证摆上了桌。" else if(traded(id))names[3-id]+"守住了你们的秘密。" else "")+
            (if(id==3&&d.lend)"桥下小满曾答应借腕。" else if(id==1&&d.letters)"你已把信放上铃台。" else "")+
            "两案有据 ${score(id)}/2。小满"+(if(offers[0]==2)"没许诺" else "许诺保"+places[offers[0]]+"并借腕")+"。"+when(id){
            1->"代价是交叶还信，得承认曾替她答话。"
            2->if(!d.askedSong)"没得到留歌的许可。可以投票，不能替她承诺留声。" else "用最后一片舌叶留歌，你还信他吗？"
            else->"要把铺盖留在石滩，腾船给学堂。"
        }
        Beat.COUNT->terms()+"。"+(if(second)"仍平票老街先走。" else "平票再议一次。")+"你的代价是"+work[id]+"。"
        Beat.PAGEOPEN,Beat.SLIPS->manifest(false)+"。"+evidence(false)+"。"+checkCase(false,id)+"。"+witness(false)
        Beat.ECHOOPEN,Beat.VOICES,Beat.BIDS->manifest(true)+"。"+evidence(true)+"。"+checkCase(true,id)+"。"+witness(true)
        Beat.TERMS,Beat.DUTY,Beat.PICK,Beat.WARN,Beat.DROP->terms()+"。等所有人封存后再开票。"
        Beat.TIE->"两边各两票，你投了"+places[previous[id]%2]+"。再商量一次。"
        else->if(k>=Beat.ISLAND)tally+"。"+caption(Beat.DEBTS)+"。"+(if(k==Beat.DEBTS)"改表示改了公开约定。" else caption(k))+
            (if(id==2&&old>=0)"你们的私约"+(if(vote(0)==old)"最后兑现了。" else "落空了。") else "") else "潮水回到渡口。等四人一起开封。"
    }
    fun next(k:Beat,pick:Int,back:Boolean):Beat{
        val opts=options(k)
        if(opts.isNotEmpty()&&pick !in opts.indices)return k
        for(i in pending(k))check(submit(k,i,bot(k,i)))
        return when(k){
            Beat.SWAP->{trades[0]=1-pick;Beat.COVER}
            Beat.SIGN->{testimony[0]=pick;Beat.DEPOSE}
            Beat.PAGEWHO->{draft[0]=pick;Beat.PAGEWHY}
            Beat.PAGEWHY->{draft[1]=pick+1;Beat.ECHOWHO}
            Beat.ECHOWHO->{draft[2]=pick;Beat.ECHOWHY}
            Beat.ECHOWHY->{draft[3]=pick+1;Beat.STAMP}
            Beat.STAMP->if(back)Beat.PAGEWHO else {slips[0]=packed(draft[0],draft[1],draft[2],draft[3]);Beat.SEALED}
            Beat.BIDS->{bed[0]=if(pick==3)1 else 0;offers[0]=if(pledgedBed)1 else pick;Beat.OFFERS}
            Beat.DUTY->{
                bed[1]=if(pledgedBed&&pick==0)1 else 0
                draft[4]=if(pick==0||pledgedBed&&pick==1)1 else 0
                Beat.PICK
            }
            Beat.PICK->{draft[5]=pick;if(conflict().isEmpty())Beat.DROP else Beat.WARN}
            Beat.WARN->if(back)Beat.DUTY else Beat.DROP
            Beat.DROP->if(back)Beat.DUTY else {ballots[0]=draft[5]+draft[4]*2;Beat.COUNT}
            Beat.COUNT->when{
                fruit==2&&!second->{
                    ballots.copyInto(previous);offers.copyInto(firstOffer)
                    ballots.fill(-1);offers.fill(-1);Beat.TIE
                }
                orchard->Beat.ISLAND
                else->Beat.LANE
            }
            Beat.TIE->Beat.BIDS
            Beat.LANE,Beat.ISLAND->Beat.DEBTS
            Beat.BITE->if(orchard)Beat.ISLAND else Beat.LANE
            else->Beat.entries[k.ordinal+1]
        }
    }
}
