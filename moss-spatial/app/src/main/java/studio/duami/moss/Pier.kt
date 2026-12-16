package studio.duami.moss

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import android.os.SystemClock
import android.util.Log
import androidx.compose.runtime.*
import com.pico.spatial.core.ecs.*
import com.pico.spatial.core.ecs.Entity
import com.pico.spatial.core.math.*
import com.pico.spatial.tracking.hand.*
import com.pico.spatial.tracking.hand.HandJoint.Index.*
import kotlin.math.*
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal fun Vector3.v()=V(x,y,z)
private fun group()=Entity().apply{components.set(TransformComponent())}
internal fun Entity.at(p:V,q:Q=Q(),s:Float=1f,sy:Float=s,sz:Float=s){
    val tr=components[TransformComponent::class.java]?:TransformComponent().also{components.set(it)}
    tr.setPosition(Vector3(p.x,p.y,p.z))
    tr.setQuaternion(Quat(q.x,q.y,q.z,q.w))
    tr.setScaleVector(Vector3(s,sy,sz))
}

internal class Pier(ctx:Context,private val trial:Boolean=false,private val lastTrial:Boolean=false,
                    private val wholeTrial:Boolean=false,private val bridgeTrial:Boolean=false){
    private val session=java.util.UUID.randomUUID().toString()
    private var seats by mutableStateOf(0)
    var reading by mutableStateOf(false)
        private set
    val roster get()="同桌已入席 ${Integer.bitCount(seats)}/3"
    val notes get()=buildList{
        add("冬眠前，我替渡船按过一次印。我想知道姐姐去了哪里。")
        if(key>=Beat.READ)add("冬七正联在砾生那里。票上有我的印，可我担保的只有冬渡。")
        if(key>=Beat.NAME)add("值签记的是当值人。池边看到抽纸的动作，没看清脸。")
        if(desk.pact!=null)add("我私下答应蓼蓼保"+desk.pact+"。"+if(desk.committed)"我当众选了"+desk.position+"。" else "要不要再让别人知道？")
        if(desk.lend)add("我许了砾生，今夜把手腕借给孩子，让她听着脉搏睡。")
        if(desk.songPact)add("我答应先替蓼蓼问春歌。"+when{desk.askedSong->"小半同意留一句。";desk.answered->"我先问了别的事。";else->""})
        council.note(key,0).takeIf{it.isNotEmpty()}?.let{add(it)}
    }
    private val sounds=SoundPool.Builder().setMaxStreams(8).setAudioAttributes(
        AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_GAME).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build()
    private val voices=ctx.assets.list("").orEmpty().filter{it.startsWith("voice-")&&it.endsWith(".wav")}.map{it.removeSuffix(".wav")}
    private val cues=(listOf("wood","paper","star","clink","water","crack","bronze","hush","sneeze","throb","hawser","ebb",
        "air","inside","depart","rootbell","bud","felt","press","pipfall","splitpear","surf","castoff")+voices).associateWith{name->
        ctx.assets.openFd("$name.wav").use{sounds.load(it,1)}
    }
    private var voice=0
    private val delivery=mutableMapOf<String,VoiceCurve>()
    private var spoken:VoiceCurve?=null
    private var onset=0L
    private fun cue(name:String,x:Float=0f,gain:Float=1f,rate:Float=1f){
        val pan=x.coerceIn(-1f,1f)*.23f
        val audio=cues[name]?:return
        val stream=sounds.play(audio,(.59f-pan)*gain,(.59f+pan)*gain,if(name in voices)2 else 1,0,rate)
        if(name in voices){
            voice=stream
            spoken=if(stream!=0)delivery[name] else null
            onset=SystemClock.uptimeMillis()
        }
        if(key>=Beat.RISE)Log.i(TAG,"cue=$name stream=$stream")
    }
    fun close(){
        relay?.let{if(it.getString("session",null)==session)it.edit().clear().apply()}
        cancel();sounds.release()
    }
    private val prefs=ctx.getSharedPreferences("dry_print",0)
    private val relay=if(ctx.applicationInfo.flags and android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE!=0)
        ctx.getSharedPreferences("seated",0) else null
    // Chapter rehearsal is ephemeral. A played crossing always uses the real decisions.
    // The stand-alone last tide starts with a kept orchard pact, a permitted
    // song, letters on the table and no previous offer to lend a wrist.
    private val desk=if(wholeTrial)Desk()
        // Debug rehearsal. Liao was promised the orchard, and the ferryman
        // backs it. Let the player choose whether to honour the promise.
        else if(bridgeTrial)Desk(Beat.STANCE,512 or 16 or 3)
        else if(lastTrial)Desk(Beat.WISH,2097152 or 524288 or 131072 or 65536 or 32768 or 16384 or 2048 or 256 or 128 or 16 or 3)
        else if(trial)Desk(Beat.CROSSING,32768 or 16384 or 2048 or 256 or 16 or 128 or 3)
        else Desk(resumeAt(Beat.entries.firstOrNull{it.name==prefs.getString("beat","")}?:Beat.OFFER),prefs.getInt("clues",0),prefs.getString("ledger","").orEmpty())
    private val council get()=desk.council
    private var pending by mutableStateOf(emptyList<Int>())
    private val waitingFor get()=pending.firstOrNull{seats and (1 shl it)!=0}
    val options get()=council.options(key)
    private fun persist(){
        fun save(book:android.content.SharedPreferences){
            val edit=book.edit().putString("beat",key.name).putInt("turn",rev).putInt("clues",desk.found)
            if(book===relay){
                edit.putString("session",session).putInt("mask",seats)
                for(i in 1..3)edit.putString("note$i",council.note(key,i))
                edit.putString("pending",pending.joinToString(""))
                for(i in 1..3)edit.putString("seat$i",if(key.finale)council.message(key,i) else "")
            }else edit.putString("ledger",council.save())
            edit.apply()
        }
        pending=council.pending(key)
        if(!trial&&!lastTrial&&!wholeTrial&&!bridgeTrial)save(prefs)
        relay?.let{save(it)}
    }
    private lateinit var hollow:RootStage
    private lateinit var sister:Sister
    private lateinit var boats:TideStage
    private var roomSound=0
    private var fadingAir=0
    private var accent=0
    private var rootCue=""
    private lateinit var altar:Altar
    private lateinit var bridge:BridgeStage
    private var heartbeat=0
    private var secured=false
    private var tug=false
    var remaining by mutableStateOf(55)
    var raising by mutableStateOf(false)
    var sneezed by mutableStateOf(false)
        private set
    val caption get()=if(key==Beat.CHANT)chantText(55-remaining) else if(key.finale)council.caption(key) else key.line
    private var rev=max(prefs.getInt("turn",0),relay?.getInt("turn",0)?:0)+1
    private val inPrivate get()=key in Beat.INVITE..Beat.CONFIDE||key in Beat.RECONSIDER..Beat.BROKE||key==Beat.DISTANCE||key==Beat.FAITH||key==Beat.OATH||key==Beat.HOLDWORD
    val waiting get()=waitingFor!=null||desk.witness!=0&&seats and (1 shl desk.witness)!=0
    private var handHint by mutableStateOf("")
    val alternative get()=when{
        (trial||lastTrial)&&key==Beat.CROSSING->null
        key==Beat.WARN||key==Beat.DROP->"重新考虑"
        key==Beat.STAMP->"重写两案"
        key==Beat.HIDE&&desk.pact!=null->"看左手"
        else->key.alternate
    }
    val aside get()=when(key){
        Beat.WISH->"重听回答"
        Beat.LEAF->"公开试吹"
        Beat.BARGAIN->"不许诺"
        Beat.RESULT->"从头重演"
        Beat.CROSSING->"重看退潮"
        Beat.FIRST->if(desk.songPact)"先问春歌" else null
        else->null
    }
    val hint get()=when{
        waitingFor!=null->"等"+listOf("小满","槐婆婆","蓼蓼","砾生")[waitingFor!!]+"封存 · 已收 ${4-pending.size}/4"
        key.finale&&key.physical&&held->handHint
        key.finale->council.hint(key)
        waiting->"等同桌的"+listOf("小满","槐婆婆","蓼蓼","砾生")[desk.witness]+"答复"
        key.roots&&key.physical->handHint
        key==Beat.FIRST&&desk.songPact->"你答应先替蓼蓼问春歌。也可以改口"
        key==Beat.BRACE->if(desk.lend)"你已答应今夜借腕，砾生在等你点头" else "你没有答应借腕，孩子还攥着他的手"
        key==Beat.WISH->(if(desk.askedSong)"为孩子留了春歌" else if(desk.askedGirl)"替孩子问了今夜" else "先问了信")+"  ·  "+(if(desk.letters)"信已交出" else "信还在奶奶手里")
        key==Beat.JOIN&&held->handHint
        key.bridge&&handHint.isNotEmpty()->handHint
        key==Beat.FERRY->(if(desk.lend)"你已答应今夜借腕" else "你没有许下新约")+"  ·  "+(if(desk.exposed)"原约已当众揭开" else if(desk.position==desk.backing)"你们上回站在同一边" else "你们上回各保一边")
        key==Beat.CROSSING->(if(desk.lend)"今夜借腕" else "未许新约")+"  ·  "+(if(desk.helper)"砾生接船" else "独自托船")+"  ·  "+(if(desk.told)"婆婆坦白" else "婆婆仍未说实话")
        key==Beat.CONFIDE->"私话  ·  你答应保"+desk.pact+"，别说出她去过禁园"
        key==Beat.EXPOSE->"原约保"+desk.pact+"，小满改保"+desk.position+"。蓼蓼承认进过禁园"
        key==Beat.STANCE&&desk.pact!=null->"你答应保"+desk.pact+"。公开表态会被记住，最后一潮再投票"
        key==Beat.RESULT->"你选"+desk.position+"  ·  砾生选"+desk.backing+"  ·  "+
            when(desk.pact){null->"未许诺";desk.position->"与蓼蓼同约";else->(if(desk.exposed)"蓼蓼公开原约" else "改口，原约")+"保"+desk.pact}
        else->key.guide
    }
    private val watch=group()
    private lateinit var pool:PoolStage
    val action get()=when(key){
        Beat.MAIL,Beat.MISSING,Beat.GIRL->if(desk.songPact&&!desk.answered)"看向蓼蓼" else key.action
        Beat.SISTER->if(desk.seenBridge)"回看证词" else key.action
        Beat.WITNESS->if(desk.reviewing)"回看时辰" else if(desk.entrusted)"对照钥匙" else "问奶奶谁锁的匣"
        Beat.TRUST->if(desk.witnessed)"对照灯影" else "问蓼蓼看见了谁"
        else->key.action
    }
    private val emu=android.os.Build.MODEL=="swan_oversea_arm64"
    val root=group()
    private val scene=group()
    private val rack=group()
    private val pages=group()
    private val models=mutableMapOf<String,Entity>()
    private val huai=HuaiFace()
    private val shawl=ShawlMotion()
    private val witnesses=listOf(WitnessMotion(2),WitnessMotion(3))
    private val elbows=List(2){group()}
    private lateinit var witnessDigits:List<List<Entity>>
    private lateinit var rightEyes:List<Entity>
    private lateinit var rightBrows:List<Entity>
    private lateinit var rightWhite:Entity
    private fun Entity.pose(c:Carving)=at(c.at,c.q,c.scale.x,c.scale.y,c.scale.z)
    private val heads=List(3){group()}
    private val seats3D=List(3){group()}
    private var overhead:Entity?=null
    private var framing=0f
    private val actors=List(3){Acting(it+1)}
    private lateinit var pivots:List<List<Float>>
    private var centre=V()
    private var face=Q()
    private val pier=if(emu)V(0f,-.51f,-1.105f) else V(0f,-.405f,-.865f)
    private val incline=if(emu)rx(.29f) else Q()
    private val base=V(0f,.51f,2.12f)
    private val tilt=rx(.48f)
    private val scale=.20f
    var head:V?=null
    var heading=0f
    var centered=false
    var ready by mutableStateOf(false)
    var failure by mutableStateOf(false)
    var key by mutableStateOf(desk.beat)
    var held by mutableStateOf(false)
    var snapped by mutableStateOf(false)
    var demo by mutableStateOf(false)
    var back by mutableStateOf(false)
    private var motion:Motion?=null
    // Fixed-pose photography only in a Debug emulator rehearsal.
    private var stopAt=0L
    private var resumeBy=0L
    private fun resetView(){
        if(resumeBy!=0L){
            root.at(centre,face)
            overhead?.enabled=true
        }
        stopAt=0L;resumeBy=0L
    }
    private fun inspect(angle:String){
        if(angle=="resume"){resetView();return}
        if(resumeBy==0L)return
        val orbit=when(angle){
            "left"->ry(.61f)
            "right"->ry(-.61f)
            "above"->rx(.54f)
            else->return
        }
        val pads=(0..1).mapNotNull{desk.heldPoint(it)}
        val focus=if(pads.isEmpty())V(y=.45f) else pads.reduce(V::plus)*(1f/pads.size)
        val pivot=incline*(pier+base*scale+tilt*focus*UNIT)
        root.at(centre+face*(V(z=-.498f)-orbit*pivot),face*orbit)
        overhead?.enabled=false
        Log.i(TAG,"view=$angle")
    }
    private var t=0f
    private var age=0f
    private var last=0L
    // Debug counters are driven by SDK callbacks only. Keep positions, joint
    // arrays, voice, seat notes and decisions out of this diagnostic channel.
    private var handFrames=0L
    private var headFrames=0L
    private var validLeft=0L
    private var validRight=0L
    private var handTime=0L
    private var headTime=0L
    private var reportAt=0L
    private var maxGap=0L
    fun headFrame(){
        if(relay==null)return
        headFrames++
        headTime=SystemClock.uptimeMillis()
    }
    private fun reportTracking(now:Long){
        if(relay==null||now<reportAt)return
        fun ageOf(stamp:Long)=if(stamp==0L)-1L else now-stamp
        Log.i("MossHands","t=$now hand=$handFrames head=$headFrames left=$validLeft right=$validRight "+
            "handAgeMs=${ageOf(handTime)} headAgeMs=${ageOf(headTime)} maxGapMs=$maxGap assist=$demo")
        reportAt=now+2000
        maxGap=0
    }
    private var fold=desk.turn
    private var pull=desk.give
    private var peel=desk.peel
    private val bendsAtRelease=FloatArray(8){stripAngle(peel,it)}
    private var side=-1
    private var lastFace=false
    private val hands=List(2){group()}
    private lateinit var carved:List<CarvedHand>
    private lateinit var ticketShade:Entity
    private lateinit var foldShade:Entity
    private lateinit var bands:List<Entity>
    private val shadows=mutableListOf<Entity>()
    private val templates=setOf("finger","palm","joint","cord","forearm","tip","shade","glow","petal","rib","mote","buttress")
    private fun instance(name:String,parent:Entity):Entity{
        val e=requireNotNull(obj(name).clone(Entity.CloneOptions(true,true)))
        parent.addChild(e)
        return e
    }
    private val knuckles=listOf(INDEX_PROXIMAL,MIDDLE_PROXIMAL,RING_PROXIMAL,LITTLE_PROXIMAL)
    private val bends=listOf(INDEX_INTERMEDIATE,MIDDLE_INTERMEDIATE,RING_INTERMEDIATE,LITTLE_INTERMEDIATE)
    private val tips=listOf(INDEX_TIP,MIDDLE_TIP,RING_TIP,LITTLE_TIP)
    private val measured=arrayOfNulls<List<V>>(2)
    private fun obj(name:String)=models.getValue(name)
    suspend fun build(c:Context,panel:Entity?){
        withContext(Dispatchers.IO){
            for(line in Beat.entries.filter{it.actor in 1..3||it.actor==4&&(it.roots||it>=Beat.DIVIDE)}){
                val asset="voice-"+line.name.lowercase()
                if(asset in voices)c.assets.open("$asset.wav").use{
                    VoiceCurve.read(it.readBytes())?.let{curve->delivery[asset]=curve}
                }
            }
        }
        root.addChild(scene);scene.at(incline*pier,incline,s=scale)
        scene.addChild(rack);rack.at(base,tilt,UNIT/scale)
        rack.addChild(pages)
        rack.addChild(watch)
        pivots=c.assets.open("pivots.txt").bufferedReader().useLines{lines->lines.map{row->row.split(' ').map{it.toFloat()}}.toList()}
        for(i in 0..2){
            scene.addChild(seats3D[i])
            seats3D[i].addChild(heads[i])
        }
        elbows.forEachIndexed{j,elbow->
            val p=pivots[j+1]
            seats3D[j+1].addChild(elbow)
            elbow.at(V(p[7],p[8],p[9]))
        }
        overhead=panel
        panel?.let{
            root.addChild(it)
            if(emu)it.at(V(0f,.272f,-.85f),rx(.26f),1.02f)
            else it.at(V(0f,.14f,-1.03f),rx(.10f),1.12f)
        }
        for(file in c.assets.list("").orEmpty().filter{it.endsWith(".glb")}){
            val e=c.assets.openFd(file).use{Entity.loadSuspend(it,ModelFormat.GLTF)}
            val name=file.removeSuffix(".glb")
            models[name]=e
            if(name in templates)continue
            val parent=when{
                name in RootStage.props->rack
                name in TideStage.props->rack
                name in BridgeStage.props->rack
                name in Altar.props->rack
                name in PoolStage.props->watch
                name=="arm1"||name=="shawl"->seats3D[0]
                name=="sprig"->seats3D[1]
                name in listOf("body1","body2","body3")->seats3D[name.last().digitToInt()-1]
                name in listOf("arm2","arm3","palm2","palm3","finger2","finger3")->elbows[name.last().digitToInt()-2]
                listOf("head","eyes","mouth","brows","white","leaf","lip").any{name.startsWith(it)}->heads[name.last().digitToInt()-1]
                name.startsWith("strip")||name in listOf("book","cover","ticket","blank","halo","marks")->pages
                name=="rack"->rack
                else->scene
            }
            parent.addChild(e)
        }
        rightEyes=heads.mapIndexed{i,head->instance("eyes${i+1}",head)}
        rightBrows=heads.mapIndexed{i,head->instance("brows${i+1}",head)}
        rightWhite=instance("white3",heads[2])
        sister=Sister(models){instance(it,scene)}
        witnessDigits=elbows.mapIndexed{j,elbow->
            val name="finger${j+2}"
            List(4){if(it==0)obj(name) else instance(name,elbow)}
        }
        carved=hands.mapIndexed{i,hand->
            rack.addChild(hand);hand.enabled=false
            CarvedHand(i){instance(it,hand)}
        }
        ticketShade=instance("shade",pages)
        foldShade=instance("shade",pages)
        pool=PoolStage(models,watch,instance("glow",watch),instance("shade",watch),
            instance("glow",scene),instance("glow",scene),instance("glow",scene))
        altar=Altar(models,instance("glow",rack),instance("shade",rack),instance("shade",rack),
            List(24){instance("petal",scene)},List(3){instance("glow",scene)})
        bridge=BridgeStage(models,instance("glow",rack),instance("glow",rack),instance("shade",rack),
            instance("glow",scene),instance("strand",rack),instance("cradle",scene),instance("glow",rack))
        hollow=RootStage(models,List(3){instance("rib",scene)},List(33){instance("mote",scene)},
            List(12){instance("glow",if(it==3||it==4)scene else rack)},instance("shade",rack),
            List(2){instance("buttress",scene)})
        boats=TideStage(models,List(4){instance("pip",rack)},List(2){instance("glow",rack)},
            instance("shade",rack),List(21){instance("petal",scene)})
        bands=List(8){obj(if(it==0)"strip" else "strip$it")}
        for(p in listOf(V(-1.6f,.01f,-.36f),V(1.71f,.01f,-.385f),V(.02f,.012f,2.15f))){
            val dark=instance("shade",when{p.x<0->seats3D[0];p.x>1f->seats3D[2];else->scene})
            dark.at(p,s=if(p.z>0)1.83f else 1.01f,sy=1f,sz=if(p.z>0)1.09f else .65f)
            shadows.add(dark)
        }
        obj("blank").at(V(-.598f,.168f,.01f))
        obj("stand").at(V(0f,0f,base.z))
        obj("marks").at(desk.socket.copy(y=.165f))
        obj("halo").at(desk.ink)
        center()
        if(key.altar||key.bridge||key.roots||key.finale)startRite()
        persist()
        draw(0f)
        Log.i(TAG,"ready native models="+models.size+" beat="+key)
    }
    fun center(){
        centre=head?:V(0f,1.5f,0f)
        face=ry(heading);centered=head!=null
        root.at(centre,face)
        cancel()
    }
    fun cancel(){
        resetView()
        desk.pause();motion=null;demo=false;last=0;measured.fill(null)
        hands.forEach{it.enabled=false}
    }
    // Invert the complete placement used by the visible book stand.
    private fun local(p:Vector3)=tilt.inv()*(incline.inv()*(face.inv()*(p.v()-centre))-pier-base*scale)*(1f/UNIT)
    fun hand(p:HandPose?,id:Int,strength:Float):Hand?{
        if(demo||!ready||p==null||p.handJoints.size<26)return null
        fun at(index:HandJoint.Index)=p.joint(index).position
        val w=p.joint(HandJoint.Index.WRIST)
        val r=w.rotation
        val a=at(HandJoint.Index.INDEX_TIP)
        val b=at(HandJoint.Index.THUMB_TIP)
        if(!listOf(a,b,w.position).all{it.v().length()>.001f}||!r.isFinite())return null
        val q=tilt.inv()*incline.inv()*face.inv()*Q(r.x,r.y,r.z,r.w).unit()
        val h=Hand(id,local(a),local(b),local(w.position),q,strength)
        if((h.index-h.wrist).length()>1.7f||(h.thumb-h.wrist).length()>1.7f)return null
        val points=(knuckles+bends+listOf(INDEX_DISTAL,MIDDLE_DISTAL,RING_DISTAL,LITTLE_DISTAL)+
            tips+listOf(THUMB_METACARPAL,THUMB_PROXIMAL,THUMB_DISTAL)).map{local(at(it))}
        measured[id]=points.takeIf{ps->ps.all{(it-h.wrist).length()<1.7f}}
        return h.copy(joints=measured[id])
    }
    fun track(samples:List<Hand>){
        val now=SystemClock.uptimeMillis()
        if(relay!=null){
            handFrames++
            if(handTime!=0L)maxGap=max(maxGap,now-handTime)
            handTime=now
            for(h in samples)if(h.side==0)validLeft++ else validRight++
        }
        if(!ready||demo||!centered||reading)return
        val before=desk.owner
        val busy=desk.holding
        val action=key
        feed(samples,now)
        if(relay!=null&&(before!=desk.owner||busy!=desk.holding)){
            val mask=samples.sumOf{1 shl it.side}
            Log.i("MossHands","t=$now action=$action hands=$mask owner=$before->${desk.owner} holding=${desk.holding} advanced=${key!=action}")
        }
    }
    private fun feed(samples:List<Hand>,stamp:Long=SystemClock.uptimeMillis()){
        last=stamp
        desk.sample(last,samples,SystemClock.uptimeMillis())
        for(i in 0..1){
            val h=samples.firstOrNull{it.side==i}
            hands[i].enabled=h!=null
            if(h!=null){
                carved[i].waterLevel=.397f+.012f*sin(2.7f*t)
                carved[i].draw(h,h.joints,desk,motion?.key)
            }
        }
        sync()
    }

    // Only the Debug receiver accepts seat commands. Acknowledge after validating
    // the actual current turn even if the companion is reading an old snapshot.
    fun seat(cmd:String):Boolean{
        if(!ready)return false
        val args=cmd.split(':')
        val id=args.getOrNull(1)?.toIntOrNull()?:return false
        if(id !in 1..3)return false
        val mask=1 shl id
        when(args.getOrNull(2)){
            "on"->{
                seats=seats or mask
                persist()
                if(inPrivate&&voice!=0){sounds.stop(voice);voice=0;spoken=null}
            }
            "off"->{seats=seats and mask.inv();persist()}
            "lock"->{
                if(seats and mask==0||args.getOrNull(3)!=rev.toString())return false
                if(!council.submit(key,id,args.getOrNull(4)?.toIntOrNull()?:return false))return false
                persist();cue("paper",if(id==1)-.78f else .61f)
            }
            "yes","no"->{
                if(!waiting||id!=desk.witness||args.getOrNull(3)!=rev.toString())return false
                desk.advance(decision=args[2]=="yes");sync()
            }
            else->return false
        }
        return true
    }
    fun command(cmd:String){
        if(!ready)return
        if(emu&&(wholeTrial||lastTrial)&&relay!=null&&cmd.startsWith("view:")){
            val mode=cmd.substringAfter(':')
            if(demo&&resumeBy==0L)stopAt=mode.toLongOrNull()?.coerceIn(1,6000)?:0L
            else if(resumeBy!=0L)inspect(mode)
            return
        }
        if(cmd=="center"){center();return}
        if(cmd=="notes"&&!key.timed&&!demo&&!desk.holding){
            cancel();reading=!reading;return
        }
        if(reading)return
        if(waiting){
            if(cmd=="fallback"){seats=seats and (1 shl (waitingFor?:desk.witness)).inv();persist()}
            return
        }
        if(key==Beat.CHANT&&motion?.key==Beat.DAWN&&cmd=="do")cancel()
        if(demo||desk.holding)return
        if(key.timed&&key!=Beat.CHANT)return
        if(key==Beat.CHANT){
            val now=SystemClock.uptimeMillis()
            desk.clock(now)
            if(desk.beat!=key){sync();return}
            if(cmd=="do"&&desk.rite.deadline-now<820){
                cancel();motion=Motion(key);demo=true
                desk.advance(true);sync();return
            }
        }
        if(cmd.startsWith("pick:")&&options.isNotEmpty()){
            val pick=cmd.substringAfter(':').toIntOrNull()?:return
            if(pick in options.indices)desk.advance(pick=pick)
        }
        else if(cmd=="ask"&&alternative!=null)desk.advance(true)
        else if(cmd=="decline"&&aside!=null)desk.advance(decline=true)
        else if(cmd=="do"){
            if(key.physical){
                cancel();motion=Motion(key,if(key.finale)council.orchardPick else if(key.roots)desk.braced else desk.helper);demo=true
                if(key==Beat.JOIN)desk.leaves.blades.forEach{it.p=it.home;it.q=it.rest}
            }else desk.advance()
        }
        sync()
    }
    private fun startRite(){
        spoken=null
        desk.rite.enter(key,SystemClock.uptimeMillis())
        if(voice!=0){sounds.stop(voice);voice=0}
        raising=false
        rootCue="";accent=0
        if(key==Beat.DESCEND){cue("depart",-1f);cue("inside",.98f)}
        if(fadingAir!=0){sounds.stop(fadingAir);fadingAir=0}
        if(key==Beat.SHORE){fadingAir=roomSound;roomSound=0}
        if(!key.roots&&!key.finale&&roomSound!=0){sounds.stop(roomSound);roomSound=0}
        if(key.finale&&roomSound==0){
            val level=if(key==Beat.SHORE)0f else 1f
            roomSound=sounds.play(cues.getValue("surf"),.53f*level,.41f*level,1,-1,1f)
            Log.i(TAG,"cue=surf stream=$roomSound")
        }else if(key.finale)sounds.setVolume(roomSound,.53f,.41f)
        when(key){
            Beat.SHORE->cue("ebb",-.58f)
            Beat.SEALED->cue("paper")
            Beat.PAGEOPEN,Beat.ECHOOPEN,Beat.TERMS->cue("paper")
            Beat.COUNT->cue("pipfall",if(council.orchardPick).96f else -.96f)
            Beat.ISLAND,Beat.LANE->cue("castoff",if(council.orchard).77f else -.77f)
            Beat.WRIST->if(council.deed(0))cue("throb")
            Beat.LETTEREND->if(council.deed(1))cue("paper",-.6f)
            Beat.SONGEND->if(council.song)cue("star")
            Beat.SCHOOL->if(council.deed(3))cue("wood",.68f)
            Beat.BITE->cue("splitpear")
            else->Unit
        }
        if(key.roots&&key!=Beat.DESCEND&&roomSound==0){
            roomSound=sounds.play(cues.getValue("air"),.42f,.56f,1,-1,1f)
            Log.i(TAG,"cue=air stream=$roomSound")
        }
        if(key==Beat.LETTERS)cue("paper",-.74f)
        if(key==Beat.RING)return  // The clapper must cross the mouth before it strikes.
        if(key.roots&&key.physical)handHint=desk.ear.hint(key,desk.braced)
        if(key==Beat.STAIRS||key==Beat.EBB)cue("ebb")
        if(key==Beat.PULSE)cue("clink")
        if(seats!=0&&inPrivate)return
        when(key){
            Beat.RISE->cue("water")
            Beat.CHANT->{remaining=55;cue("bronze",.5f);cue("voice-chant",-.55f)}
            Beat.CUT->{cue("hush",-.55f);cue("voice-stop")}
            Beat.ECHO,Beat.AGAIN,Beat.ONCE->{sneezed=false;cue("voice-answer",if(key==Beat.ECHO)-.88f else .31f)}
            Beat.CAUGHT->cue("voice-caught")
            Beat.HEARD->cue("voice-heard")
            Beat.LEAF->cue("paper")
            Beat.PAST->{cue("star");cue("voice-past",-.32f)}
            else->if(key>Beat.LEAF){
                val name=if(key in Beat.WRIST..Beat.SCHOOL)"shore"+caption.hashCode().toUInt().toString(16) else key.name.lowercase()
                cue("voice-"+name,when(key.actor){1->-.56f;2->.06f;3->.62f;else->0f})
            }
        }
    }
    private fun sync(){
        if(!snapped&&desk.aligned)cue("star",desk.socket.x)
        if(side!=desk.owner&&desk.holding)cue(when(key){
            Beat.LOCK,Beat.SIGHT->"clink"
            Beat.OFFER,Beat.WAX->"wood"
            else->"paper"
        },if(desk.owner==0)-.6f else .6f)
        if(desk.beat==Beat.JOIN){
            if(desk.leaves.count>0&&!held)cue("paper")
            if(desk.leaves.ready&&!snapped)cue("clink")
            handHint=desk.leaves.hint
        }
        if(desk.beat.bridge){
            val m=desk.rope
            if(m.stable&&!secured)cue("wood",-.57f)
            if(m.unfolding&&!tug)cue(if(desk.beat==Beat.FELT)"paper" else "hawser",.42f)
            secured=m.stable;tug=m.unfolding
            val beats=if(!m.listening)0 else if(m.contact<.66f)1 else 2
            if(beats>heartbeat)cue("throb")
            heartbeat=beats
            handHint=when{
                m.busy||m.latched->m.hint
                desk.beat==Beat.SISTER&&desk.seenBridge->"重看退潮  ·  先前的选择保留"
                else->""
            }
        }
        if(desk.beat.roots&&desk.beat.physical){
            val h=desk.ear
            val sound=when(desk.beat){
                Beat.LANTERN->when{h.docked->"clink";h.trail->"bud";h.pulled->"wood";else->""}
                Beat.UNWRAP->if(h.pulled)"felt" else ""
                else->if(h.pulled)"hawser" else if(h.stable&&!desk.braced)"wood" else ""
            }
            if(sound.isNotEmpty()&&sound!=rootCue)cue(sound,if(sound=="clink").86f else -.52f)
            rootCue=sound
            handHint=h.hint(desk.beat,desk.braced)
        }
        if(desk.beat.finale&&desk.beat.physical){
            val h=desk.token
            handHint=h.guide(desk.beat)
            val contact=when{
                !h.busy->""
                h.ready->if(desk.beat==Beat.STAMP)"press" else "clink"
                desk.beat==Beat.DIVIDE&&h.item(0)!=null&&h.item(1)!=null->"felt"
                else->"wood"
            }
            if(contact!=""&&contact!=rootCue&&(contact!="wood"||rootCue==""))
                cue(contact,h.item()?.x?:h.item(1)?.x?:0f)
            rootCue=contact
        }
        held=desk.holding;snapped=desk.aligned||desk.leaves.ready
        back=held&&(desk.rotation*V(y=1f)).y<0f
        if(side!=desk.owner||lastFace!=back){
            side=desk.owner;lastFace=back
            Log.i(TAG,"hold=$side back=$back")
        }
        if(key!=desk.beat){
            reading=false
            key=desk.beat;age=0f
            startRite()
            when(key){
                Beat.OPEN->cue("wood")
                Beat.INK,Beat.TAKE,Beat.PROOF,Beat.WITNESS->cue("paper")
                Beat.POOL->cue("water")
                Beat.TRUST->cue("clink",-.55f)
                Beat.SLIP->cue("crack",.15f)
                Beat.NAME->cue("star",.61f)
                else->Unit
            }
            rev++
            persist()
            Log.i(TAG,"beat=$key")
        }
    }
    fun draw(dt:Float){
        if(!centered&&head!=null)center()
        if(resumeBy!=0L){
            if(SystemClock.uptimeMillis()<resumeBy)return
            resetView()
        }
        t+=dt;age+=dt
        val now=SystemClock.uptimeMillis()
        reportTracking(now)
        desk.clock(now);sync()
        val path=motion
        if(path!=null){
            // Motion advances in animation time. Rendering pauses do not
            // represent missing sensor samples in this local demonstration.
            val frame=path.next(dt)
            feed(frame,path.stamp)
            if(stopAt!=0L&&path.stamp>=stopAt&&!path.finished){
                resumeBy=now+15000
                Log.i(TAG,"freeze="+path.key+" at="+path.stamp)
            }
            if(path.finished){
                cancel();Log.i(TAG,"finished "+path.key+" -> "+desk.beat)
            }
        }else if(last!=0L&&now-last>180){
            if(relay!=null&&desk.holding)Log.i("MossHands","t=$now action=$key cancel=timeout gapMs=${now-last}")
            cancel()
        }
        desk.tick(path?.stamp?:now,dt);sync()
        if(key.timed)age=max(0f,(SystemClock.uptimeMillis()-desk.rite.begin)*.001f)
        if(key==Beat.SHORE){
            val a=((age-.6f)/3.45f).coerceIn(0f,1f)
            val sea=sin(a*HALF_TURN*.5f)
            val air=cos(a*HALF_TURN*.5f).coerceAtLeast(0f)
            sounds.setVolume(roomSound,.53f*sea,.41f*sea)
            if(fadingAir!=0)sounds.setVolume(fadingAir,.42f*air,.56f*air)
        }
        if(key==Beat.CHANT){
            remaining=((desk.rite.deadline-now+99)/100).toInt().coerceIn(0,55)
            raising=desk.rite.lift>.28f
        }
        if((key==Beat.ECHO||key==Beat.AGAIN||key==Beat.ONCE)&&age>=.395f&&!sneezed){
            sneezed=true;cue("sneeze",if(key==Beat.ECHO)-.88f else .31f)
        }
        pages.enabled=key<Beat.POOL
        val dawn=key==Beat.RISE&&age<.9f
        pool.draw(desk,t,age,dt,dawn)
        altar.draw(desk,t,age,dt)
        bridge.draw(desk,t,age,dt)
        if(key==Beat.CRADLE&&accent<2&&age>=1.74f+.58f*accent){
            cue("wood",.83f,if(accent==0).31f else .22f,if(accent==0).78f else .72f)
            accent++
        }
        val oldCloth=shawl.cloth
        shawl.step(key,age,dt,desk.letters)
        if(oldCloth<.24f&&shawl.cloth>=.24f)cue("felt",-.92f,.24f,.91f)
        hollow.draw(desk,t,age,dt)
        boats.draw(desk,t,age,dt)
        val reading=if(key.actor==4)spoken?.at((SystemClock.uptimeMillis()-onset)*.001f) else null
        val fruit=if(key==Beat.DIVIDE)desk.token.item(1)?:desk.token.item(0) else null
        sister.draw(key,t,age,dt,hollow.sisterVisible,hollow.awake,boats.reveal,reading,fruit)?.let{
            boats.pass(age,it,base,tilt,UNIT/scale)
        }
        if(key==Beat.BITE&&age>=.86f&&accent==0){
            cue("splitpear",.22f,.49f,1.42f)
            accent++
        }
        // Widen the aisle behind the bell while the crossing is hidden
        // by the roots. Keep the camera and every hand target stationary.
        val room=when{
            key>=Beat.DIVIDE->boats.reveal
            hollow.sisterVisible->1f
            else->0f
        }
        if(framing!=room){
            framing=if(dt==0f||abs(framing-room)<.001f)room else framing+(room-framing)*(1-exp(-dt*5f))
            seats3D[0].at(V(x=-.217f*framing))
            seats3D[1].at(V(x=-.52f*framing))
            seats3D[2].at(V(x=.52f*framing))
            if(emu)overhead?.at(V(0f,.272f+.071f*framing,-.85f),rx(.26f),1.02f)
        }
        if(key==Beat.RING){
            if(accent==0&&age>=.21f){cue("rootbell");accent++}
            if(accent==1&&age>=.73f){cue("voice-ring");accent++}
        }
        if(key.roots&&key in Beat.LANTERN..Beat.TOLL&&age>.71f+1.67f*accent){
            cue("throb",.5f);accent++
        }
        val f=if(desk.holding)1f else 1-exp(-dt*24)
        fold+=(desk.turn-fold)*f;pull+=(desk.give-pull)*f;peel+=(desk.peel-peel)*f
        pages.at(V(0f,.012f,-.34f*(1-pull)))
        obj("cover").at(V(0f,.167f),rz((fold-1)*HALF_TURN))
        obj("halo").enabled=key==Beat.INK
        if(key==Beat.INK)obj("halo").at(desk.ink,s=1f-.35f*desk.progress)
        obj("ticket").enabled=key>=Beat.TAKE
        obj("ticket").at(desk.paper,desk.rotation)
        obj("marks").enabled=key==Beat.FIT&&!snapped
        obj("blank").enabled=key>=Beat.FIT
        val ticketHeight=desk.paper.y-.17f
        ticketShade.enabled=key>=Beat.TAKE&&ticketHeight<.91f&&abs(desk.paper.x)<1.29f&&abs(desk.paper.z)<.68f
        if(ticketShade.enabled){
            val size=1f-.42f*ticketHeight
            val p=desk.paper
            ticketShade.at(V(p.x-.16f*ticketHeight,.177f,p.z+.012f),s=.80f*size,sy=1f,sz=.30f*size)
        }
        var hinge=V(.191f,.186f,.181f)
        for((i,band) in bands.withIndex()){
            val bend=if(desk.holding&&key==Beat.PEEL)desk.curl.angle(i)
                else bendsAtRelease[i]+(stripAngle(peel,i)-bendsAtRelease[i])*f
            bendsAtRelease[i]=bend
            band.enabled=peel<.999f
            if(band.enabled)band.at(hinge,rz(bend))
            hinge+=rz(bend)*V(.583f/8)
        }
        foldShade.enabled=peel in .02f.. .96f||fold in .01f.. .985f
        if(foldShade.enabled){
            if(fold<.985f)foldShade.at(V(.55f*cos(fold*HALF_TURN),.168f,0f),s=.79f,sy=1f,sz=.91f)
            else foldShade.at(V(hinge.x,.181f,.18f),s=.26f,sy=1f,sz=.27f)
        }
        obj("sparkle").at(V(.16f*sin(.69f*t),.006f*sin(1.32f*t),.065f*sin(t)))
        obj("dapple").at(V(.074f*sin(.84f*t),.006f,1.78f+.05f*cos(t)),ry(.021f*sin(.79f*t)))
        obj("boat").at(V(1.017f+.23f*sin(.34f*t),-1.333f+.033f*sin(t*1.9f),-6.14f),rz(.04f*sin(t)))
        for(i in 0..2){
            val id=i+1
            val p=pivots[i]
            val a=actors[i]
            val follow=when{
                key==Beat.DIVIDE&&held->if(id==1)desk.token.item(0)?:fruit else fruit
                key.finale&&held->if(key==Beat.DROP)null else desk.token.item()
                key.roots&&held->desk.ear.pad(1)?:desk.ear.pad(0)
                key.bridge&&id==2&&key==Beat.MOOR&&desk.trust==Beat.DISTANCE->null
                key==Beat.MOOR&&held->if(id==3)desk.rope.ring?:hoist(desk.rope.lift) else desk.rope.knot?:stretch(desk.rope.tension)
                key==Beat.FELT&&held->hem(desk.rope.fold)
                key==Beat.PULSE&&held->silver
                !held->null
                key==Beat.FIT->desk.paper
                key==Beat.JOIN->desk.leaves.blades[if(id==1)0 else 1].seam
                key==Beat.SIGHT&&id==3->null
                else->watchPoint(key,desk.progress)
            }
            val recorded=when{
                id!=key.actor->null
                seats!=0&&inPrivate->0f
                else->spoken?.at((SystemClock.uptimeMillis()-onset)*.001f)
            }
            a.tick(key,age,t,dt,follow,desk.rite.side,desk,recorded)
            val anchor=V(p[0],p[1],p[2])
            if(id==1){
                val startle=if(key==Beat.CUT&&age in 0f.. .44f)sin(HALF_TURN*age/.44f) else 0f
                val nod=.045f*a.speech-.107f*startle
                val lean=if(key==Beat.CUT||key==Beat.ECHO)-.054f*max(0f,-a.arm) else 0f
                val neck=huai.neck(a,nod,lean,startle)
                heads[i].at(anchor+neck.at,neck.q)
                val rest=ry(-.47f*(1-pull)-min(0f,a.arm)*.94f)*rz(.41f*a.arm-.13f*(1-pull))
                obj("arm1").at(V(p[7],p[8],p[9]),shawl.arm(rest))
                obj("shawl").pose(shawl.drape(V(anchor.x,0f,anchor.z),a.breath))
                val face=huai.pose(a,key,age)
                obj("eyes1").pose(face.eye)
                rightEyes[i].pose(face.otherEye)
                obj("brows1").pose(face.brow)
                rightBrows[i].pose(face.otherBrow)
                obj("mouth1").pose(face.mouth)
                obj("lip1").pose(face.lip)
                continue
            }
            val motion=witnesses[i-1].step(a,key,age,dt,desk)
            if(id==2){
                obj("sprig").enabled=motion.sprig!=null
                motion.sprig?.let{obj("sprig").at(V(p[7],p[8],p[9])+it.at,it.q)}
            }
            heads[i].at(anchor+motion.head.at,motion.head.q)
            obj("arm$id").at(V(),motion.arm)
            obj("palm$id").pose(motion.palm)
            witnessDigits[i-1].forEachIndexed{j,finger->finger.pose(motion.digits[j])}
            val face=motion.features
            obj("eyes$id").pose(face.eye)
            rightEyes[i].pose(face.otherEye)
            obj("brows$id").pose(face.brow)
            rightBrows[i].pose(face.otherBrow)
            obj("mouth$id").pose(face.mouth)
            face.leaf?.let{obj("leaf2").pose(it)}
            face.white?.let{obj("white3").pose(it)}
            face.otherWhite?.let{rightWhite.pose(it)}
        }
    }
    companion object{const val TAG="MossPier"}
}
