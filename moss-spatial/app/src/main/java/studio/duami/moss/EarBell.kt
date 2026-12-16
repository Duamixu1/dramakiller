package studio.duami.moss

import kotlin.math.*

// Local units match the original stand. One unit is 17 cm.
internal val lampHome=V(-.907f,.638f,.24f)
internal val rootFlower=V(-.19f,.895f,-.10f)
internal val lampHook=V(.897f,.719f,-.174f)
internal val stay=V(-.918f,.623f,.111f)
// Centre of the red ring in pullTab.glb, distinct from its mounting point.
internal val tabEye=V(0f,.063f,.071f)
internal fun ribbon(u:Float)=V(.447f-.894f*u,.757f+.051f*sin(u*HALF_TURN),.194f)+tabEye
internal val axle=V(0f,.426f,.11f)
internal fun tassel(angle:Float)=axle+ry(angle)*V(z=.535f)

internal class EarBell{
    private val opened=BooleanArray(2)
    private val pinch=BooleanArray(2)
    private var steady=-1
    private var owner=-1
    private var start=V()
    private var at:Long?=null
    private var second:Long?=null
    var lamp=lampHome;private set
    var trail=false;private set
    var docked=false;private set
    var peel=0f;private set
    var angle=0f;private set
    var stable=false;private set
    var post=stay;private set
    private var grip=V()
    val busy get()=steady>=0||owner>=0
    val pulled get()=owner>=0
    fun pad(i:Int):V?=when(i){owner->grip;steady->post;else->null}
    fun cancel(){
        owner=-1;steady=-1;stable=false;post=stay
        opened.fill(false);pinch.fill(false);resetObject()
    }
    private fun resetObject(){
        owner=-1;trail=false;lamp=lampHome;peel=0f;angle=0f;docked=false;at=null;second=null
    }
    fun hint(k:Beat,braced:Boolean)=when(k){
        Beat.LANTERN->when{
            docked->"灯已挂稳。松开手"
            trail->"沿着亮起来的根，挂到右边金钩"
            pulled->"提灯靠近中间的白花，停一停"
            else->"捏住左边灯环，提起照过根上的花"
        }
        Beat.UNWRAP->if(peel>.88f)"松手，让毡卷回去" else "捏住右边红扣，顺着铃沿向左揭开"
        else->when{
            angle>.78f->"松开红穗，让铃舌回撞"
            !braced&&!stable->"先捏住左边黄结，向下压稳"
            steady>=0->"稳住黄结，另一手捏红穗向右荡"
            else->"砾生稳着铃架。捏红穗向右荡"
        }
    }
    fun step(k:Beat,now:Long,hands:List<Hand>,braced:Boolean):Boolean{
        val old0=pinch[0];val old1=pinch[1]
        fun down(i:Int)=pinch[i]&&!(if(i==0)old0 else old1)
        for(i in 0..1){
            val h=hands.firstOrNull{it.side==i}
            if(h==null){opened[i]=false;pinch[i]=false;continue}
            val gap=(h.index-h.thumb).length()*UNIT
            if(gap>.033f&&h.strength<.38f)opened[i]=true
            pinch[i]=opened[i]&&if(pinch[i])gap<.033f||h.strength>.44f else gap<.020f||h.strength>.72f
        }
        if(k==Beat.TOLL){
            if(braced)stable=true else{
                if(steady<0)steady=hands.firstOrNull{down(it.side)&&it.pin.near(stay,.151f,.127f,.14f)}?.side?:-1
                val hold=hands.firstOrNull{it.side==steady}
                if(hold==null||!pinch[steady]||!hold.pin.near(stay,.231f,.43f,.24f)){
                    steady=-1;post=stay;stable=false
                }else{
                    val dy=(stay.y-hold.pin.y).coerceIn(0f,.267f)
                    post=stay-V(y=dy)
                    stable=dy>if(stable).134f else .19f
                }
                if(!stable){resetObject();return false}
            }
        }
        val target=when(k){Beat.LANTERN->lampHome;Beat.UNWRAP->ribbon(0f);else->tassel(0f)}
        if(owner<0){
            val h=hands.firstOrNull{it.side!=steady&&down(it.side)&&it.pin.near(target,.139f,.135f,.142f)}?:return false
            owner=h.side;start=h.pin;grip=target
        }
        val h=hands.firstOrNull{it.side==owner}
        if(h==null){resetObject();return false}
        val p=target+(h.pin-start)
        if((p-grip).length()>.32f){resetObject();return false}
        if(!pinch[owner]){
            val success=when(k){
                Beat.LANTERN->docked&&(p-lampHook).length()<.196f
                Beat.UNWRAP->peel>.88f&&p.x<-.296f
                else->stable&&angle>.78f&&p.x>.301f
            }
            resetObject();return success
        }
        when(k){
            Beat.LANTERN->{
                lamp=p.copy(y=max(.60f,p.y));grip=lamp
                if(!trail){
                    if((lamp-rootFlower).length()<.205f){
                        if(at==null)at=now
                        if(now-at!!>=140)trail=true
                    }else at=null
                }
                if(trail&&(lamp-lampHook).length()<if(docked).179f else .134f){
                    if(second==null)second=now
                    if(now-second!!>=129){docked=true;lamp=lampHook;grip=lamp}
                }else{second=null;docked=false}
            }
            Beat.UNWRAP->{
                val f=((target.x-p.x)/.894f).coerceIn(0f,1f)
                if((p-ribbon(f)).length()>.227f){resetObject();return false}
                peel=f;grip=ribbon(peel)
            }
            else->{
                val v=p-axle
                val a=atan2(v.x,v.z).coerceIn(-.21f,1.13f)
                if((p-tassel(a)).length()>.222f){resetObject();return false}
                angle=a;grip=tassel(a)
            }
        }
        return false
    }
}
