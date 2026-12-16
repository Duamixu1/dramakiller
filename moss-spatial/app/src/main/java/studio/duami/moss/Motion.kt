package studio.duami.moss

import kotlin.math.cos
import kotlin.math.sin

// Keep the forearm and the rendered knuckles in the same grasp frame.
internal val Beat.sideGrip get()=this==Beat.TAKE||this==Beat.FIT||pool||this==Beat.JOIN||
    this==Beat.MOOR||this==Beat.FELT||roots||finale

// Wrap both distal joints around the moving edge. The wrist travels on
// the viewer's side of the page rather than through its printed face.
internal class EdgeGrip(private val at:V,private val normal:V){
    val out=V(normal.y,-normal.x)
    val wrist=at+out*.31f+V(.18f,.21f,.682f)
    val palm=at+out*.319f+V(.027f,.152f,.364f)
    val spread=out*.154f+V(.064f,.054f,.236f)
    val thumbJoint=at+out*.241f-normal*.136f+V(z=.202f)
    val indexJoint=at+out*.237f+normal*.147f+V(z=.149f)
    fun tipJoint(tip:V,side:Float)=tip+out*.144f+normal*(side*.035f)+V(z=.043f)
}

// Accessible demonstration and simulator input use the same pinches, paths
// and release tests as native tracking. There is no timer that solves a clue.
internal class Motion(val key:Beat,help:Boolean=false){
    private data class Mark(val at:Float,val p:V,val gap:Float,val roll:Float)
    private val tracks=Array(2){mutableListOf<Mark>()}
    var time=0f
    private set
    private val length get()=if(key==Beat.CHANT)2.14f else tracks.maxOf{it.lastOrNull()?.at?:0f}
    val stamp get()=1L+(time*1000).toLong()
    val finished get()=time>length+.2f
    init{
        fun dot(t:Float,p:V,pinch:Boolean=false,r:Float=0f,id:Int=1){
            tracks[id].add(Mark(t,p,if(pinch).094f else .34f,r))
        }
        val home=V(-.63f,.217f,.205f)
        fun start(p:V,id:Int=1,t:Float=0f){
            dot(t,p+V(if(id==0)-.92f else .92f,.67f,.87f),id=id)
            dot(t+.45f,p,id=id);dot(t+.68f,p,true,id=id)
        }
        fun end(t:Float,p:V,id:Int=1){
            dot(t,p,true,id=id);dot(t+.22f,p,id=id)
            dot(t+.78f,p+V(if(id==0)-1.13f else 1.13f,.58f,1f),id=id)
        }
        when(key){
            Beat.STAMP,Beat.DROP->{
                val a=if(key==Beat.STAMP)chopHome else seedHome
                val b=if(key==Beat.STAMP)stampSpot else deckSpot(help)
                start(a)
                dot(1.29f,a.copy(y=.924f),true)
                dot(2.32f,b.copy(y=.918f),true)
                dot(2.88f,b,true)
                end(3.39f,b)
            }
            Beat.DIVIDE->for(i in 0..1){
                val p=pearGrip(i)
                start(p,i,.147f*i)
                dot(1.11f,p,true,id=i)
                dot(1.91f,p+V(y=.268f),true,id=i)
                end(2.92f,p+V(if(i==0)-.326f else .326f,.295f),i)
            }
            Beat.LANTERN->{
                start(lampHome,0)
                dot(1.52f,lampHome+V(.18f,.276f,-.047f),true,id=0)
                dot(2.44f,rootFlower,true,id=0)
                dot(3.07f,rootFlower,true,id=0)
                dot(4.37f,lampHook,true,id=0)
                end(4.91f,lampHook,0)
            }
            Beat.UNWRAP->{
                start(ribbon(0f))
                for(j in 1..16)dot(.68f+j*.108f,ribbon(j/16f),true)
                end(2.75f,ribbon(1f))
            }
            Beat.TOLL->{
                if(!help){
                    start(stay,0)
                    dot(1.33f,stay-V(y=.25f),true,id=0)
                    end(3.86f,stay-V(y=.25f),0)
                }
                start(tassel(0f),1,1.02f)
                for(j in 1..14)dot(1.72f+.081f*j,tassel(j*.068f),true)
                end(3.24f,tassel(.952f))
            }
            Beat.MOOR->{
                start(handle,0)
                dot(1.66f,hoist(1f),true,id=0)
                end(if(help)2.05f else 4.5f,hoist(1f),0)
                start(loopTip,1,if(help)2.34f else 1.8f)
                dot(3.73f,stretch(1f),true)
                end(4.06f,stretch(1f))
            }
            Beat.FELT->{
                start(hem(0f))
                for(j in 1..18)dot(.68f+j*.115f,hem(j/18f),true)
                end(3.12f,hem(1f))
            }
            Beat.PULSE->{
                dot(0f,silver+V(1.45f,.52f,.84f))
                dot(.79f,silver+V(y=.115f))
                dot(1.12f,silver)
                dot(2.63f,silver)
                dot(3.4f,silver+V(1.45f,.52f,.84f))
            }
            Beat.JOIN->for(i in 0..1){
                val blade=Blade(if(i==0)-1f else 1f)
                val s=blade.sign
                val g=V(s*.153f,.02f,-.08f)
                val p=blade.home+blade.rest*g
                val t=i*.36f
                start(p,i,t)
                dot(1.42f+t,p+V(-.048f*s,.495f,.133f),true,id=i)
                dot(2.13f+t,V(.693f*s,.79f,.019f),true,-s*.18f,i)
                // Align the engraved cuts, not the centres of the leaves.
                val meet=V(0f,.751f,.291f)+(g-blade.incision)
                dot(3.24f,meet,true,-s*.36f,i)
                dot(4.02f,meet,true,-s*.36f,i)
                dot(4.23f,meet,false,-s*.36f,i)
                dot(4.94f,meet+V(.98f*s,.23f,.98f),id=i)
            }
            Beat.CHANT->Unit
            Beat.DAWN->{
                val b=bead(0f)
                dot(0f,b+V(1.32f,.26f,.81f))
                dot(.56f,b+V(.164f,.009f,.03f))
                dot(.82f,b)
                dot(1.10f,bead(-.49f))
                dot(1.69f,b+V(1.27f,.13f,.92f))
            }
            Beat.OFFER->{start(V(1.14f,.28f,.11f));end(1.45f,V(1.14f,.28f,.47f))}
            Beat.OPEN->{
                start(V(1.13f,.256f,.38f))
                for(j in 1..16){
                    val a=j*HALF_TURN/16
                    dot(.68f+j*.085f,V(1.13f*cos(a),.256f+1.13f*sin(a),.38f),true)
                }
                end(2.12f,V(-1.13f,.256f,.38f))
            }
            Beat.INK->{
                dot(0f,V(1.6f,.83f,.83f));dot(.68f,V(.844f,.18f,.25f))
                dot(1.45f,V(1.01f,.18f,.25f));dot(2.04f,V(1.8f,.79f,1.02f))
            }
            Beat.TAKE->{
                start(home+V(-.445f),0)
                dot(1.39f,V(-.56f,.97f,.33f),true,id=0)
                dot(2.36f,V(.04f,1.09f,.36f),true,HALF_TURN,0)
                dot(2.85f,V(.04f,1.09f,.36f),true,HALF_TURN,0)
                dot(3.84f,V(-.55f,.98f,.35f),true,id=0)
                val q=V(.338f,.98f,.35f)
                start(q,1,3.64f)
                end(4.51f,V(-.55f,.98f,.35f),0)
                dot(4.9f,q,true)
                end(5.56f,V(.47f,.79f,.24f))
            }
            Beat.FIT->{
                start(home+V(.44f))
                dot(1.25f,V(.34f,.72f,-.1f),true)
                dot(1.96f,V(1.047f,.205f,-.381f),true)
                end(2.43f,V(1.047f,.205f,-.381f))
            }
            Beat.PEEL->{
                start(V(.72f,.214f,.31f))
                dot(1.35f,V(.26f,.62f,.31f),true)
                end(2.05f,V(-.23f,.26f,.31f))
            }
            Beat.SIGHT,Beat.LOCK,Beat.WAX,Beat.SLIP->{
                val side=if(key==Beat.LOCK)0 else 1
                val duration=if(key==Beat.SIGHT)2.16f else 1.13f
                start(watchPoint(key,0f)!!,side)
                for(i in 1..12){
                    val t=i/12f
                    dot(.68f+t*duration,watchPoint(key,t*t*(3-2*t))!!,true,id=side)
                }
                end(1.16f+duration,watchPoint(key,1f)!!,side)
            }
            else->error("Not a physical beat")
        }
    }
    fun next(dt:Float):List<Hand>{
        time+=dt.coerceAtMost(.052f)
        if(key==Beat.CHANT)return if(time>length)emptyList() else listOf(stopHand(time))
        return tracks.mapIndexedNotNull{i,path->
            if(path.isEmpty()||time<path.first().at||time>path.last().at)return@mapIndexedNotNull null
            val j=path.indexOfFirst{it.at>=time}.coerceAtLeast(1)
            val a=path[j-1];val b=path[j]
            val u=(time-a.at)/(b.at-a.at)
            val f=u*u*(3-2*u)
            val p=a.p+(b.p-a.p)*f
            val angle=a.roll+(b.roll-a.roll)*f
            val q=if(key==Beat.JOIN)ry(angle) else rz(angle)
            val s=if(i==0)-1f else 1f
            val paper=key.sideGrip
            val axis=when{
                key==Beat.STAMP->stampAxis
                key==Beat.DROP->seedAxis
                key==Beat.PEEL->rz(((time-.68f)/1.37f).coerceIn(0f,1f)*HALF_TURN)*V(y=1f)
                key==Beat.MOOR->if(i==0)V(-.13f,.61f,-.78f) else V(.08f,.989f,-.12f)
                paper->V(.12f*s,.985f,-.11f)
                key==Beat.OPEN->rz(((time-.68f)/1.36f).coerceIn(0f,1f)*HALF_TURN)*V(.13f,.99f)
                else->V(.69f*s,.72f)
            }
            val off=q*axis*((a.gap+(b.gap-a.gap)*f)/2)
            val point=key==Beat.INK||key==Beat.DAWN||key==Beat.PULSE
            val tip=if(point)p else p+off
            Hand(i,tip,p-off+if(point)V(.23f,.15f,.24f) else V(),
                p+q*(if(paper)V(s*.80f,.21f,.26f)else V(s*.52f,.51f,.44f)),q)
        }
    }
}

// The simulated stop gesture supplies the same knuckles, bends and tips
// used by tracking. Slightly stagger the fingers as the wrist turns up.
internal fun stopHand(time:Float,side:Int=1):Hand{
    fun ease(x:Float):Float{val u=x.coerceIn(0f,1f);return u*u*(3-2*u)}
    val s=if(side==1)1f else -1f
    val up=ease(time/.64f)*(1-ease((time-1.38f)/.76f))
    val wrist=bellRest*V(s*(1.53f-.265f*up),.13f+.74f*up,.95f-.38f*up)
    val q=bellRest*rz(s*(.58f-.535f*up))*ry(-.25f*s)*rx(-.69f+.57f*up)
    fun at(x:Float,y:Float,z:Float)=wrist+q*V(s*x,y,z)
    val joints=MutableList(19){V()}
    for(i in 0..3){
        val x=(i-1.5f)*.106f
        val tip=listOf(.425f,.469f,.427f,.345f)[i]
        val f=ease((time-.033f*i)/.48f)*(1-ease((time-1.34f)/.63f))
        for(j in 0..3){
            val u=listOf(0f,.45f,.74f,1f)[j]
            joints[i+j*4]=at(x*(1+.45f*u*f),.418f+tip*u*(.66f+.34f*f)-x*x,
                -.035f-.25f*u*u*(1-f)-.027f*u)
        }
    }
    joints[16]=at(-.096f,.10f,-.046f)
    joints[17]=at(-.216f,.213f,-.081f)
    joints[18]=at(-.294f,.306f,-.118f)
    return Hand(side,joints[12],at(-.38f,.383f,-.129f),wrist,q,joints=joints)
}
