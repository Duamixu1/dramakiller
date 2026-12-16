package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

// Nested sets around the existing seat. No camera offset or synthetic head rotation.
internal class RootStage(
    private val models:Map<String,Entity>,private val arches:List<Entity>,
    private val fire:List<Entity>,private val lights:List<Entity>,private val cast:Entity,
    private val passage:List<Entity>
){
    companion object{
        val props=setOf("rootBed","bud","lantern","earBell","nameplate","wool","pullTab","tongue","stay","letters")
        val scenery=setOf("dream","awake","lashes","vault","smile")
    }
    private fun obj(name:String)=models.getValue(name)
    private fun ease(f:Float):Float{val x=f.coerceIn(0f,1f);return x*x*(3-2*x)}
    private var last:Beat?=null
    private var lamp=lampHome
    private var fold=0f
    private var turn=0f
    private var seedTime=0f
    private var woke=0f
    private var cameFromBridge=false
    fun draw(d:Desk,t:Float,age:Float,dt:Float){
        val k=d.beat
        if(last!=k){
            if(k==Beat.DESCEND){cameFromBridge=true;woke=0f;seedTime=0f;lamp=lampHome;turn=0f;fold=0f}
            if(k==Beat.RING)woke=0f
            if(k>=Beat.HELLO&&last!=Beat.RING&&last?.roots!=true)woke=3f
            if(k==Beat.LANTERN)seedTime=0f
            if(!k.roots&&k!=Beat.SHORE&&(last==null||last!!.roots||last==Beat.SHORE)){
                for(n in props+scenery)obj(n).enabled=false
                for(e in arches+fire+lights+cast+passage)e.enabled=false
                obj("rack").at(V())
                cameFromBridge=false
            }
            last=k
        }
        if(!k.roots&&k!=Beat.SHORE)return
        val entry=when(k){Beat.DESCEND->age;Beat.SHORE->max(0f,6.1f-1.37f*age);else->6.1f}
        val travel=ease(entry/5.94f)
        val fade=ease((entry-.82f)/1.79f)
        val lit=ease((entry-2.65f)/2.26f)
        val deep=entry>2.34f
        // Let the last daylight narrow behind the actors. Both sets exchange
        // while behind bark. The seated viewer never moves.
        for((i,e) in passage.withIndex()){
            val q=ease((entry-.14f*i)/2.01f)-ease((entry-2.48f-.137f*i)/2.63f)
            val side=if(i==0)1f else -1f
            e.enabled=entry<5.28f
            if(e.enabled)e.at(V((6.45f-6.98f*q)*side,1.28f+.57f*side*q,-2.9f+.32f*entry-.66f*i),
                rz(if(i==0)0f else HALF_TURN))
        }
        obj("rack").at(V(y=-.44f*ease((entry-.78f)/.89f)))
        for(n in listOf("boat","water","harbour","sparkle","dapple"))obj(n).enabled=!deep
        obj("vault").enabled=deep
        for((i,e) in arches.withIndex()){
            val f=ease((entry-.49f*i)/4.08f)
            e.enabled=entry>.22f*i
            val a=(i-1)*.163f
            e.at(V(.57f*(1-f)*sin(i*2f),-.38f*(1-f),-6.3f+5.74f*f-i*2.44f),rz(a*(2-f)),.64f+.39f*f+.031f*i)
        }
        if(k==Beat.RING||k>=Beat.HELLO)woke+=dt
        val open=ease((woke-1.06f)/1.47f)
        val face=V(1.31f+.064f*sin(t*.65f),1.07f+.103f*open+.042f*sin(t*1.58f),-6.76f+.83f*open)
        val voice=sisterVoice(k,age)
        val glance=when(k){Beat.MAIL,Beat.MISSING->-.174f;Beat.GIRL->.16f;Beat.SONG->-.09f;else->0f}
        val head=ry(-.074f+.041f*sin(t*.71f)+glance*ease(age/.78f)*(1-ease((age-2.3f)/1.23f)))*
            rx(-.11f+.062f*open+.024f*voice)*rz(-.067f+.047f*open)
        val scale=.76f+.114f*open
        obj("smile").enabled=deep
        obj("smile").at(face+head*V(0f,-.616f-.036f*voice,.665f)*scale,
            head,scale,scale*(1+voice*1.72f),scale)
        for(n in listOf("dream","lashes","awake")){
            val e=obj(n)
            e.enabled=deep&&n!= "awake"||deep&&open>.04f
            if(n=="lashes")e.enabled=deep&&open<.24f
            val blink=if(open>.98f)max(.046f,1-abs(sin(t*.79f)).pow(268)) else 1f
            e.at(face,head,scale,if(n=="awake")scale*max(.036f,open)*blink else scale,scale)
        }
        for((i,e) in fire.withIndex()){
            e.enabled=fade>.01f
            val x=sin(i*2.47f+.31f*t)*3.24f
            val y=(i*.381f+t*.125f)%3.48f-.31f
            e.at(V(x,y,-5f+(i%5)*1.17f+travel*.71f),s=fade*(.78f+.39f*sin(i+t*2)))
        }
        val hand=d.ear
        val pace=1-exp(-dt*16)
        val flower=k==Beat.LANTERN||k==Beat.DESCEND
        val sink=V(y=-.48f*(1-fade))
        for(n in props)obj(n).enabled=fade>.001f
        obj("rootBed").at(sink)
        obj("bud").enabled=flower&&fade>.01f
        val revealing=if(k==Beat.SHORE)fade else if(k==Beat.LEAFASK&&cameFromBridge)ease(age/.98f) else if(flower)0f else 1f
        val submerged=V(y=-1.18f*(1-revealing))
        val glow=if(hand.trail||k>Beat.LANTERN)1f else 0f
        if(glow>0f)seedTime+=dt else seedTime=0f
        val thrum=if(k in Beat.LANTERN..Beat.TOLL){
            val x=(age+.96f)%1.67f
            exp(-7*x)+if(x>.18f).51f*exp(-9*(x-.18f))else 0f
        }else .5f+.5f*sin(4.42f*t)
        obj("bud").at(sink,rz(.028f*sin(3.1f*t)),1+.036f*thrum+.17f*glow)
        val target=if(flower)hand.lamp else lampHook
        lamp=if(hand.pulled&&k==Beat.LANTERN||k>Beat.LANTERN)target else lamp+(target-lamp)*pace
        val sway=if(k==Beat.LANTERN&&hand.pulled).109f else .024f
        obj("lantern").at(lamp+sink,rz(sway*sin(6.4f*t)))
        cast.enabled=lit>.01f
        cast.at(V(lamp.x*.84f,.191f,lamp.z+.032f),s=.218f,sy=1f,sz=.122f)
        for((i,e) in lights.withIndex()){
            e.enabled=lit>.002f
            when(i){
                0->e.at(lamp+V(y=-.278f,z=.018f)+sink,rx(1.06f),(.37f+.04f*thrum)*lit)
                1->e.at(V(lamp.x,.199f,lamp.z)+sink,s=lit*(.749f+.072f*thrum),sy=1f,sz=lit*.63f)
                2->{
                    val spot=if(flower)V(-.19f,.51f,-.099f) else V(0f,.426f,.214f)
                    e.at(spot+sink,rx(.74f),lit*(.232f+.117f*thrum+.15f*glow+if(k==Beat.RING)exp(-age)*.7f else 0f))
                }
                3,4->{
                    val side=if(i==3)-1f else 1f
                    val energy=if(k==Beat.RING)1.3f*exp(-age)else .0f
                    e.at(V(2.5f*side,1.227f,-1.961f),rx(1.48f),fade*(.95f+.19f*thrum+.18f*side*lamp.x+energy))
                }
                else->{
                    val u=(i-5)/6f
                    val size=(.148f+.041f*thrum)*ease((seedTime-u*.71f)*6)
                    e.enabled=size>.002f&&flower
                    if(e.enabled)e.at(V(-.17f+u, .198f,.008f-.175f*u+.069f*sin(u*6.3f)),s=size)
                }
            }
        }
        val metal=revealing>.001f
        for(n in listOf("earBell","stay","tongue","nameplate","wool","pullTab","letters"))obj(n).enabled=metal
        if(!metal)return
        val swing=if(k==Beat.RING).094f*sin(age*13)*exp(-age*1.46f) else 0f
        obj("earBell").at(submerged,rz(swing))
        obj("letters").enabled=d.letters
        if(d.letters)obj("letters").at(submerged+V(-.824f,.212f,.539f-.24f*(if(k==Beat.LETTERS)exp(-age*3)else 0f)),ry(-.22f))
        val unfurl=if(k>Beat.UNWRAP)1f else hand.peel
        fold=if(k==Beat.UNWRAP&&hand.pulled)unfurl else fold+(unfurl-fold)*pace
        obj("nameplate").enabled=fold>.824f
        obj("wool").enabled=fold<.992f
        obj("pullTab").enabled=fold<.992f
        obj("wool").at(submerged+V(-.49f*fold,.764f,.217f),s=max(.014f,1-fold),sy=1f+fold,sz=1f)
        obj("pullTab").at(submerged+ribbon(fold)+V(y=.03f,z=-.04f))
        val knot=if(d.braced)stay-V(y=.212f) else hand.post
        obj("stay").at(submerged+knot)
        turn=when{
            k==Beat.RING->.984f*cos(age*12.4f)*exp(-age*1.51f)
            k==Beat.TOLL&&hand.pulled->hand.angle
            else->turn*(1-pace)
        }
        obj("tongue").at(submerged+axle,ry(turn))
    }
}
