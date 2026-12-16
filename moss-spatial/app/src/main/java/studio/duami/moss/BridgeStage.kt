package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

internal class BridgeStage(private val models:Map<String,Entity>,private val light:Entity,
    private val foam:Entity,private val cast:Entity,private val shaft:Entity,private val other:Entity,
    private val basket:Entity,private val glint:Entity){
    companion object{val props=setOf("inlet","skiff","boatRest","sleeper","seedLoop","strand","wrap","earTag","banks","wash")}
    private fun obj(name:String)=models.getValue(name)
    private fun smooth(x:Float):Float{val f=x.coerceIn(0f,1f);return f*f*(3-2*f)}
    private var fold=0f
    private var lift=0f
    private var tension=0f
    private var visible=true
    private var shelter=0f
    private var catch=0f
    private var skiff=SkiffMotion()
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
        // Kept in the ferryman's reach, clear of the player's two grab targets.
        // The same basket returns at WRIST, on the table in the last tide.
        basket.enabled=deck
        if(deck){
            val cover=k==Beat.ALONE||k>=Beat.MOOR&&!d.helper
            shelter+=((if(cover)1f else 0f)-shelter)*(1-exp(-dt*4.8f))
            val knock=if(k==Beat.CRADLE)cradleKnock(age) else 0f
            val rock=(.017f+.044f*shelter)*sin(t*3.28f)+.078f*knock
            val enter=rise*(if(leaving)1-smooth(age/2.1f) else 1f)
            basket.at(V(1.898f-.095f*shelter-.11f*rock,.469f+.065f*shelter-.94f*(1-enter)-.02f*knock,
                .17f-.065f*shelter),ry(-.17f)*rx(.27f)*rz(rock),1.32f)
        }else shelter=0f
        for(n in props)obj(n).enabled=deck
        for(e in listOf(foam,cast,light,other))e.enabled=deck
        shaft.enabled=visible;arch.enabled=visible;steps.enabled=visible
        glint.enabled=false
        if(!visible){fold=0f;lift=0f;tension=0f;catch=0f;skiff=SkiffMotion();return}
        // Keep the seated horizon still while successive spans cross the sightline.
        arch.at(V(1.62f*(1-u),-1.42f*(1-u),-10.4f+9.32f*u))
        if(leaving){
            val a=smooth(age/2.91f)
            arch.at(V(.18f*a,.38f*a,-1.08f-7.8f*a),s=1-.68f*a)
        }
        // Keep both rails outside the swept volume of the new heads, even
        // while the stair is moving past the seated cast.
        steps.at(V(0f,-2.05f+1.66f*u,-4.4f+5.9f*u),s=1.28f,sy=1f,sz=1f)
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
        val hull=skiff.step(m,lift,tension,bob,slip,dt)
        val boat=skiff.ring+V(-1.91f*slip,-.79f*(1-rise)-.32f*slip,-.62f*slip)
        obj("skiff").enabled=slip<1f
        obj("skiff").at(boat,hull,1f-.52f*slip)
        val clearance=max(0f,boat.y-y-.38f)
        val foot=boat+hull*V(y=-.35f)
        // The ferryman sets a fork beneath the keel, freeing the first hand.
        val support=if(k==Beat.MOOR&&d.helper){
            if(m.latched)1f else .64f*smooth((lift-.73f)/.24f)
        }else 0f
        catch+=(support-catch)*(1-exp(-dt*19))
        obj("boatRest").enabled=catch>.1f
        obj("boatRest").at(boat+hull*V(y=-.39f)+V(y=-.58f*(1-catch)),hull)
        val weight=(1f-.57f*clearance)*(1-smooth(slip*2))
        cast.enabled=weight>.02f
        cast.at(V(foot.x-.31f*clearance,y+.024f,foot.z-.05f*clearance),
            ry(-.22f*tension),.69f*weight,1f,.32f*weight)
        // The warm reflection narrows as the keel rises.
        glint.enabled=cast.enabled
        glint.at(V(foot.x+.08f,y+.025f,foot.z+.21f+.046f*sin(4*t)),
            ry(-.22f*tension),(.42f+.057f*sin(t*3))*weight,1f,.063f*weight)
        val tip=skiff.knot+V(y=-.65f*(1-rise))
        val hook=V(.89f,.431f-.78f*(1-rise),-.43f)
        val loop=rx(.23f*tension)
        val size=1f-.53f*slip
        val end=tip+(boat-tip)*smooth(slip)
        val near=end+loop*V(-.137f,0f,-.23f)*size
        val far=end+loop*V(.088f,0f,-.23f)*size
        obj("seedLoop").enabled=slip<.99f
        obj("seedLoop").at(end,loop,size)
        obj("strand").enabled=slip<.92f;other.enabled=slip<.22f
        cable(obj("strand"),boat+hull*V(.322f,-.207f,.081f)*(1-.52f*slip),near,.024f)
        cable(other,far,hook+(far-hook)*smooth(slip/.23f),.026f)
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
        foam.at(V(.46f,y+.026f,-.075f),s=.38f+.23f*sin(3.14f*ebb),sy=1f,sz=.25f)
        if(leaving){
            val a=smooth((age-.34f)/2.1f)
            val dip=V(y=-1.12f*a,z=-.55f*a)
            obj("sleeper").at(root+dip)
            obj("earTag").at(root+silver+dip)
            obj("wrap").at(root+seamPivot+dip,rx(-2.01f*fold))
            obj("banks").at(dip)
            obj("inlet").at(V(y=y-a))
            obj("wash").at(V(y=y+.018f-a))
            steps.at(V(0f,-.39f-2.74f*a,1.5f-3.28f*a),s=1.28f,sy=1f,sz=1f)
            foam.enabled=false
        }
    }
}
