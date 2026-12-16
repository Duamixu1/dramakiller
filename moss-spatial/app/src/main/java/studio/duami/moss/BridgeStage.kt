package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

internal class BridgeStage(private val models:Map<String,Entity>,private val light:Entity,
    private val foam:Entity,private val cast:Entity,private val shaft:Entity,private val other:Entity){
    companion object{val props=setOf("inlet","skiff","sleeper","seedLoop","strand","wrap","earTag","banks","wash")}
    private fun obj(name:String)=models.getValue(name)
    private fun smooth(x:Float):Float{val f=x.coerceIn(0f,1f);return f*f*(3-2*f)}
    private var fold=0f
    private var lift=0f
    private var tension=0f
    private var visible=true
    private fun cable(e:Entity,a:V,b:V,r:Float){
        val d=b-a
        val n=d*(1f/d.length().coerceAtLeast(.001f))
        e.at((a+b)*.5f,Q(n.z,0f,-n.x,1+n.y).unit(),r,d.length()*.5f,r)
    }
    fun draw(d:Desk,t:Float,age:Float,dt:Float){
        val leaving=d.beat==Beat.DESCEND
        val k=if(leaving&&age<2.88f)Beat.CROSSING else d.beat
        if(!k.bridge&&!visible)return
        visible=k.bridge
        val arch=obj("arch");val steps=obj("stairs")
        val u=if(k==Beat.STAIRS)smooth(age/4.53f) else 1f
        val rise=smooth((u-.09f)*1.51f)
        val deck=visible&&rise>.001f
        for(n in props)obj(n).enabled=deck
        for(e in listOf(foam,cast,light,other))e.enabled=deck
        shaft.enabled=visible;arch.enabled=visible;steps.enabled=visible
        if(!visible){fold=0f;lift=0f;tension=0f;return}
        // Keep the seated horizon still while successive spans cross the sightline.
        arch.at(V(1.62f*(1-u),-1.42f*(1-u),-10.4f+9.32f*u))
        if(leaving){
            val a=smooth(age/2.91f)
            arch.at(V(.18f*a,.38f*a,-1.08f-7.8f*a),s=1-.68f*a)
        }
        steps.at(V(0f,-2.05f+1.66f*u,-4.4f+5.9f*u))
        shaft.at(V(2.38f-4.9f*u,1.46f,-1.84f),rx(1.49f)*ry(.49f),1.28f+.48f*sin(u*3),1f,2.83f)
        if(!deck)return
        val ebb=when{ k<Beat.EBB->0f;k==Beat.EBB->smooth((age-.24f)/3.47f);else->1f }
        val slip=if(k==Beat.EBB)smooth(age/1.98f)else if(k>Beat.EBB)1f else 0f
        val m=d.rope
        val f=1-exp(-dt*13)
        lift=if(k>=Beat.EBB)1f else if(m.busy)m.lift else lift+(m.lift-lift)*f
        tension=if(k==Beat.EBB)1-slip else if(m.busy)m.tension else tension*(1-f)
        fold=when{ k==Beat.PULSE->1f+.77f*smooth(age/.55f);k>Beat.PULSE->1.77f;k<Beat.FELT->0f;m.busy->m.fold;else->fold*(1-f) }
        val bob=.012f*sin(2.7f*t)
        val y=.37f-.316f*ebb+bob-.53f*(1-rise)
        obj("inlet").at(V(y=y),s=1f,sy=1f,sz=.96f)
        obj("banks").at(V(y=-.78f*(1-rise)))
        obj("wash").at(V(.053f*sin(t),y+.021f,.07f*cos(t*.72f)))
        val boat=hoist(lift)+V(-1.91f*slip,bob*(1-lift)-.79f*(1-rise)-.32f*slip,-.62f*slip)
        obj("skiff").enabled=slip<1f
        obj("skiff").at(boat,ry(.36f*slip)*rz(.041f*sin(t*2.7f)*(1-lift)+.06f*sin(slip*3.14f)),1f-.52f*slip)
        cast.enabled=slip<1f
        cast.at(V(boat.x,y+.022f,boat.z),s=.56f,sy=1f,sz=.256f)
        val tip=stretch(tension)+V(y=-.65f*(1-rise))
        val hook=V(.89f,.431f-.78f*(1-rise),-.43f)
        val turn=tip+V(0f,0f,-.194f)
        val end=turn+(boat-turn)*smooth(slip)
        obj("seedLoop").enabled=slip<.99f
        obj("seedLoop").at(tip+(end-turn),rx(.23f*tension),1f-.53f*slip)
        obj("strand").enabled=slip<.92f;other.enabled=slip<.22f
        cable(obj("strand"),boat+V(.322f,-.207f,.081f)*(1-.52f*slip),end,.024f)
        cable(other,turn,hook+(turn-hook)*smooth(slip/.23f),.026f)
        val pulse=if(m.listening)exp(-8f*(m.contact% .66f)) else 0f
        val root=V(y=-.816f*(1-ebb)+.008f*pulse)
        for(n in listOf("sleeper","earTag","wrap"))obj(n).enabled=ebb>.05f
        obj("sleeper").at(root)
        obj("earTag").at(root+silver)
        obj("wrap").at(root+seamPivot,rx(-2.01f*fold))
        val focus=when{
            k>=Beat.PULSE->silver
            k>=Beat.SISTER->hem(fold)
            k==Beat.EBB->V(.63f,.48f,0f)
            m.stable&&d.guideKnot->tip
            else->boat
        }
        light.enabled=k in Beat.MOOR..Beat.PULSE&&(!m.stable||d.guideKnot||k!=Beat.MOOR)
        light.at(focus+V(y=.012f),s=.22f+.022f*sin(6*t)+pulse*.24f)
        foam.at(V(.46f,y+.02f,-.075f),s=.38f+.23f*sin(3.14f*ebb),sy=1f,sz=.25f)
        if(leaving){
            val a=smooth((age-.34f)/2.1f)
            val dip=V(y=-1.12f*a,z=-.55f*a)
            obj("sleeper").at(root+dip)
            obj("earTag").at(root+silver+dip)
            obj("wrap").at(root+seamPivot+dip,rx(-2.01f*fold))
            obj("banks").at(dip)
            obj("inlet").at(V(y=y-a))
            obj("wash").at(V(y=y+.018f-a))
            steps.at(V(0f,-.39f-2.74f*a,1.5f-3.28f*a))
            foam.enabled=false
        }
    }
}
