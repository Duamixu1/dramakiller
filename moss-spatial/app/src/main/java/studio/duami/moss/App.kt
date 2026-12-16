package studio.duami.moss

import android.app.Application
import android.content.*
import android.content.pm.*
import android.os.SystemClock
import android.util.Log
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.*
import com.pico.spatial.core.math.Vector3
import com.pico.spatial.core.ecs.AttachmentPanelComponent
import com.pico.spatial.tracking.hand.HandTrackingProvider
import com.pico.spatial.tracking.hmd.HMDTrackingProvider
import com.pico.spatial.ui.design.Button
import com.pico.spatial.ui.design.Text
import com.pico.spatial.ui.design.PicoTheme
import com.pico.spatial.ui.foundation.content.SpatialView
import com.pico.spatial.ui.foundation.content.panelSize
import com.pico.spatial.ui.foundation.dsl.*
import com.pico.spatial.ui.platform.LengthUnit
import com.pico.spatial.ui.platform.stub.SpatialLaunchActivity
import com.pico.spatial.ui.platform.containers.*
import kotlinx.coroutines.*
import kotlin.math.*

private const val PERM="com.picovr.permission.HAND_TRACKING"
private val ui=MainScope()
private val pine=Color(0xff123c37)
private val paper=Color(0xffffebc3)
private val gold=Color(0xffffbd71)
private var active:Pier?=null
private var preview=0
private fun enter(c:Context,trial:Int=0){
    preview=trial
    ui.launch{Log.i(Pier.TAG,"stage "+c.openStage("pier",StageStyle.Mixed))}
}
private fun leave(c:Context){
    active?.cancel()
    ui.launch{c.restoreWindowContainer("MossStage");delay(350);closeStage()}
}
class LaunchActivity:SpatialLaunchActivity()
class MossApp:Application(){
    override fun onCreate(){
        super.onCreate()
        launch(::entry)
        if(applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE!=0)
            androidx.core.content.ContextCompat.registerReceiver(this,object:BroadcastReceiver(){
                override fun onReceive(c:Context,i:Intent){
                    when(val command=i.getStringExtra("cmd")){
                        "start"->if(active==null)enter(applicationContext)
                        "roots"->if(active==null)enter(applicationContext,1)
                        "tide"->if(active==null)enter(applicationContext,2)
                        "full"->if(active==null)enter(applicationContext,3)
                        "bridge"->if(active==null)enter(applicationContext,4)
                        "leave"->if(active!=null)leave(applicationContext)
                        else->if(command?.startsWith("seat:")==true){
                            if(active?.seat(command)==true&&isOrderedBroadcast)setResultCode(1)
                        }else active?.command(command.orEmpty())
                    }
                }
            },IntentFilter("studio.duami.moss.TEST"),androidx.core.content.ContextCompat.RECEIVER_EXPORTED)
    }
}
private fun entry(scope:SpatialAppScope)=with(scope){
    DefaultWindowContainer {
        PicoTheme {
            val ctx=LocalContext.current
            val ask=runCatching{rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()){enter(ctx.applicationContext,preview)}}.getOrNull()
            val play:(Int)->Unit={trial->
                preview=trial
                if(ctx.checkSelfPermission(PERM)==PackageManager.PERMISSION_GRANTED||ask==null)enter(ctx.applicationContext,trial)
                else runCatching{ask.launch(PERM)}.onFailure{enter(ctx.applicationContext,trial)}
            }
            Column(Modifier.windowConstraints(width=860.dp,height=640.dp).background(pine).padding(58.dp),
                verticalArrangement=Arrangement.spacedBy(23.dp,Alignment.CenterVertically)){
                Text("春祭第十六年     /     小满私卷",color=gold,fontSize=23.sp)
                Text("群山的乳名",color=paper,fontSize=58.sp)
                Text("第一幕    干掉的手印",color=paper,fontSize=30.sp)
                Text("你刚从冬眠中醒来。山还没开口，春祭册上却已经有了你的手印。",color=paper,fontSize=24.sp)
                Button(onClick={play(0)}){Text("入座续演",fontSize=23.sp,color=paper)}
                Row(horizontalArrangement=Arrangement.spacedBy(12.dp)){
                    Button(onClick={play(3)}){Text("从头试演",fontSize=21.sp,color=paper)}
                    Button(onClick={play(1)}){Text("梨根深处",fontSize=21.sp,color=paper)}
                    Button(onClick={play(2)}){Text("试演 · 最后一潮",fontSize=21.sp,color=paper)}
                }
                Text("试演保留原来的进度。手部未授权时可用桌牌辅助操作。",color=gold,fontSize=18.sp)
            }
        }
    }
    Stage(id="pier",immersion=Immersion(default=100,min=0,max=100)){PicoTheme{Theatre()}}
}
@Composable private fun Slip(label:String,primary:Boolean=false,action:()->Unit){
    Box(Modifier.background(if(primary)Color(0xffaa3619)else Color(0xff27534a),RoundedCornerShape(3.dp))
        .clickable(onClick=action).height(42.dp).padding(horizontal=12.dp),contentAlignment=Alignment.Center){
        Text(label,color=paper,fontSize=18.sp)
    }
}
@Composable private fun Theatre(){
    val c=LocalContext.current
    val w=remember{Pier(c,preview==1,preview==2,preview==3,preview==4)}
    val hmd=remember{runCatching{HMDTrackingProvider()}.getOrNull()}
    val hands=remember{if(c.checkSelfPermission(PERM)==PackageManager.PERMISSION_GRANTED)runCatching{HandTrackingProvider()}.getOrNull() else null}
    DisposableEffect(Unit){
        active=w
        runCatching{c.minimizeWindowContainer("MossStage")}
        runCatching{hmd?.start()}
        runCatching{hands?.start()}
        onDispose{active=null;w.close();runCatching{hands?.stop()};runCatching{hmd?.stop()}}
    }
    LaunchedEffect(Unit){hmd?.dataFlow?.collect{
        w.headFrame()
        val p=it.hmdPose
        w.head=p.position.v()
        val f=p.rotation.rotateVector(Vector3(0f,0f,-1f))
        if(hypot(f.x,f.z)>.1f)w.heading=atan2(-f.x,-f.z)
    }}
    LaunchedEffect(Unit){hands?.dataFlow?.collect{d->
        w.track(listOfNotNull(w.hand(d.left,0,d.leftPinch?.pinchValue?:0f),w.hand(d.right,1,d.rightPinch?.pinchValue?:0f)))
    }}
    val panel=panelSize(.83f,.244f,LengthUnit.Meters)
    SpatialView(modifier=Modifier.fillMaxSize(),attachments={
        AttachmentPanel("slip",panel,AttachmentPanelComponent.Alignment.CENTER){
            Column(Modifier.wrapContentSize(Alignment.Center).width(690.dp).background(pine,RoundedCornerShape(4.dp))
                .padding(5.dp).border(1.dp,Color(0xffc99c63)).padding(horizontal=18.dp,vertical=10.dp),
                verticalArrangement=Arrangement.spacedBy(8.dp),horizontalAlignment=Alignment.CenterHorizontally){
                val k=w.key
                if(w.reading){
                    val notes=w.notes
                    var page by remember(k){mutableStateOf(notes.lastIndex)}
                    Text("小满私卷　${page+1} / ${notes.size}　·　仅自己看",color=gold,fontSize=18.sp)
                    Text(notes[page],color=paper,fontSize=21.sp)
                    Row(horizontalArrangement=Arrangement.spacedBy(7.dp)){
                        if(page>0)Slip("上一页"){page--}
                        if(page<notes.lastIndex)Slip("下一页"){page++}
                        Slip("合上私卷",true){w.command("notes")}
                    }
                    return@Column
                }
                val name=when{
                    k.actor==4&&(k.roots||k.finale)->"小半"
                    k in Beat.WRIST..Beat.SCHOOL||k in listOf(Beat.DEBTS,Beat.SLIPS,Beat.VOICES,Beat.TERMS)->""
                    else->listOf("小满","槐婆婆","蓼蓼","砾生","回声")[k.actor]
                }
                Text(if(w.failure)"春祭册未能打开，请退出后重试。" else if(!w.ready)"船靠岸了……" else name+"    "+w.caption,color=paper,fontSize=21.sp)
                val hint=when{
                    k==Beat.OFFER->w.roster+"　·　"+k.guide
                    (k==Beat.ECHO||k==Beat.AGAIN||k==Beat.ONCE)&&!w.sneezed->"……"
                    k==Beat.CHANT&&w.raising->"掌心张开，停一下"
                    k==Beat.CHANT->k.guide
                    k==Beat.JOIN||k.roots&&k.physical||k.finale->w.hint
                    w.snapped->"星印吻合，松手放下"
                    w.back->"冬七  ·  背面"
                    w.demo&&k.physical->"辅助演示  ·  "+if(k.bridge)w.hint else k.guide
                    else->w.hint
                }
                Text(hint,color=gold,fontSize=18.sp)
                if(k==Beat.CHANT){
                    Box(Modifier.width(436.dp).height(3.dp).background(Color(0xff39665c))){
                        Box(Modifier.width((436*w.remaining/55).dp).height(3.dp).background(gold))
                    }
                }
                Row(horizontalArrangement=Arrangement.spacedBy(7.dp)){
                    if(w.waiting)Slip("改由木偶"){w.command("fallback")}
                    else if(w.ready&&!w.demo&&w.options.isNotEmpty()){
                        w.options.forEachIndexed{i,label->Slip(label){w.command("pick:$i")}}
                    }
                    else if((!w.demo||k==Beat.CHANT)&&!w.held&&w.ready&&k.action.isNotEmpty()){
                        w.aside?.let{Slip(it){w.command("decline")}}
                        w.alternative?.let{Slip(it){w.command("ask")}}
                        Slip(w.action,true){w.command("do")}
                    }
                    if(w.ready&&!w.demo&&!w.held&&!k.timed)Slip("私卷"){w.command("notes")}
                    Slip("回正"){w.command("center")}
                    Slip("离席"){leave(c.applicationContext)}
                }
            }
        }
    },initial={content,attachments->
        try{
            w.build(c,attachments.entity("slip"))
            content.addEntity(w.root)
            w.ready=true
        }catch(e:Exception){
            w.failure=true;Log.e(Pier.TAG,"load failed",e)
            c.restoreWindowContainer("MossStage")
        }
    })
    LaunchedEffect(Unit){
        var last=SystemClock.uptimeMillis()
        while(isActive){
            val now=SystemClock.uptimeMillis()
            if(w.ready){
                if(now-last>300&&!w.demo)w.cancel()
                w.draw(((now-last)*.001f).coerceIn(0f,.067f))
            }
            last=now;delay(16)
        }
    }
}
