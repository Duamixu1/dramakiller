package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

internal class Altar(
    private val models:Map<String,Entity>,private val aura:Entity,
    private val shadow:Entity,private val bellShadow:Entity,
    private val blossoms:List<Entity>,private val mist:List<Entity>
){
    companion object{
        val props=setOf("altar","chime","knot","post","reply","question","scar","notch")
    }
    private var elapsed=0f
    private var swing=0f
    private var last:Beat?=null
    private var reveal=0f
    private var clear=0f
    private fun obj(name:String)=models.getValue(name)
    fun draw(d:Desk,t:Float,age:Float,dt:Float){
        val k=if(d.beat==Beat.STAIRS&&age<1.47f)Beat.RESULT else d.beat
        val rising=k==Beat.RISE
        val visible=k.altar||rising&&age>=.9f
        if(last!=k){
            last=k
            if(k==Beat.CHANT)elapsed=0f
            if(k==Beat.DAWN)swing=0f
        }
        // The foreground stays registered to the player's seat. Dawn rolls
        // across the old set before the gate and chime become visible.
        for((i,e) in mist.withIndex()){
            val intimate=k in Beat.INVITE..Beat.CONFIDE||k in Beat.RECONSIDER..Beat.BROKE
            e.enabled=rising||intimate&&i==0
            if(intimate&&i==0)e.at(V(-.31f,1.42f,-1.92f),rx(1.5f),1.86f)
            if(rising){
                val peak=exp(-((age-.89f)*(age-.89f))*(4f+i))
                e.at(V((age-.92f)*(4+i),.08f+i*.84f,.98f+i*.69f),rx(1.46f),.01f+peak*(6.4f-i*.52f))
            }
        }
        for((i,e) in blossoms.withIndex()){
            e.enabled=rising||visible&&i<9
            if(!e.enabled)continue
            val drift=if(rising)age else t*.28f
            val u=(drift+i*.617f)%2.48f
            val x=-3.49f+(i*1.731f)%6.7f+.41f*sin(3*u+i)+if(rising)age*.69f else 0f
            val y=3.36f-1.62f*u
            val z=-.79f+(i*.813f)%2.66f
            e.at(V(x,y,z),rz(u*3+i)*ry(i+.53f*sin(7*u)),if(rising)1.5f else .79f)
        }
        obj("gate").enabled=visible
        props.forEach{obj(it).enabled=visible}
        obj("scar").enabled=k==Beat.SCAR
        obj("question").enabled=k in Beat.GIVE..Beat.RESULT
        obj("notch").enabled=false
        bellShadow.enabled=visible
        aura.enabled=visible
        shadow.enabled=visible&&k>=Beat.ECHO
        if(!visible)return
        val entrance=if(rising)exp(-4*(age-.90f)) else 0f
        val exit=if(d.beat==Beat.STAIRS)(age/1.47f).coerceIn(0f,1f) else 0f
        obj("gate").at(V(-4f*exit,.42f-entrance*.61f,-.46f-4*exit),ry(.008f*sin(t*.72f)),1f-exit*.93f)
        obj("altar").at(V(y=.012f-.061f*entrance-.31f*exit))
        elapsed+=dt
        clear+=((if(k>=Beat.LEAF)1f else 0f)-clear)*(1-exp(-dt*5))
        val at=hinge+V(.558f*clear,-.25f*entrance-.22f*clear,-.398f*clear)
        val target=when(k){
            Beat.DAWN->d.rite.swing
            Beat.CHANT,Beat.CUT,Beat.ECHO->-.49f*exp(-1.03f*elapsed)*cos(9.4f*elapsed)
            else->0f
        }
        swing+=(target-swing)*(if(k==Beat.DAWN&&target!=0f)1f else 1-exp(-dt*33))
        val q=bellRest*rz(swing)
        val scale=(1-.29f*clear)*(1-.97f*exit)
        obj("chime").at(at,q,scale)
        obj("post").at(at,bellRest,scale)
        obj("knot").at(at+q*V(y=-.513f*scale),q*rz(.59f*swing+.065f*sin(3.7f*t)),.68f*scale)
        bellShadow.at(V(at.x+.37f*swing,.095f,at.z+.22f),s=.38f*scale,sy=1f,sz=.19f*scale)
        val leaf=obj("reply")
        leaf.enabled=k>=Beat.ECHO
        val light=.44f+.038f*sin(5*t)+if(k==Beat.CHANT).23f*exp(-age) else 0f
        aura.at(V(.48f,.12f,.09f),s=light,sy=1f,sz=light)
        if(!leaf.enabled)return
        if(k>=Beat.LEAF){
            leaves(d,t,age,dt)
            if(exit>0f)for(i in 0..1){
                val b=d.leaves.blades[i]
                obj(if(i==0)"question" else "reply").at(b.p+V(y=-.325f*exit),b.q)
            }
            return
        }
        reveal=0f
        // The first point is the sleeve in scene coordinates. Wind lifts
        // the free edge before the blade glides onto the sloping red mat.
        val u=if(k==Beat.ECHO)((age-.18f)/1.27f).coerceIn(0f,1f) else 1f
        val f=u*u*(3-2*u)
        val from=bellRest*(V(-.949f,.423f,-.531f)-V(0f,.51f,2.12f))*(.20f/UNIT)
        val flutter=sin(u*HALF_TURN)
        val pickup=if(k==Beat.LEAF)1-exp(-age*4.1f) else 0f
        val bounce=if(k==Beat.ECHO&&age>1.45f).052f*abs(sin(24*(age-1.45f)))*exp(-8*(age-1.45f)) else 0f
        val p=from*(1-f)+V(-.426f,.145f,.069f)*f+
            bellRest*V(.14f*sin(9*u)*flutter,.58f*flutter,.14f*flutter)+V(.25f*pickup,.37f*pickup+bounce,.24f*pickup)
        val rot=ry(-.22f-2.48f*(1-f))*rz(.48f*sin(11*u)*flutter)*rx(-.12f*pickup+.74f*(1-f)-.028f*sin(t*4)*pickup)
        leaf.at(p,rot,.32f+.64f*f+.18f*pickup)
        shadow.enabled=f>.78f
        if(shadow.enabled)shadow.at(V(p.x-.054f,.106f,p.z+.021f),ry(-.23f),.59f,1f,.34f)
        if(u>.54f)aura.at(V(p.x,.114f,p.z),s=.71f+.064f*sin(6*t),sy=1f,sz=.54f)
    }
    private fun leaves(d:Desk,t:Float,age:Float,dt:Float){
        val k=d.beat
        val blades=d.leaves.blades
        val f=1-exp(-dt*7)
        val u=1-exp(-age*4)
        if(k==Beat.SCAR){
            obj("scar").at(V(-.025f-.57f*(1-u),.056f,.061f-.41f*(1-u)),ry(.12f),.9f)
        }
        if(k<Beat.JOIN){
            val p=blades[1]
            val inspect=if(k==Beat.LEAF)u else 1f
            val blow=if(k==Beat.AGAIN).093f*sin(age*19)*exp(-age*1.5f) else 0f
            val goal=if(k==Beat.GIVE)p.home else V(.48f,.191f,.026f)
            val place=if(k==Beat.LEAF)V(-.426f,.146f,.069f) else goal
            p.p+=((place*(1-inspect)+goal*inspect)-p.p)*f
            if(k==Beat.LEAF)p.p=place*(1-inspect)+goal*inspect+V(y=.248f*sin(2.95f*inspect))
            p.q=p.q.mix(if(k==Beat.GIVE)p.rest else ry(.18f)*rx(blow),f)
            if(k==Beat.GIVE){
                reveal+=f*(1-reveal)
                val left=blades[0]
                left.p=left.home+V(-.22f,.36f,-.74f)*(1-reveal)
                left.q=left.rest*rx(.84f*(1-reveal))
            }
        }
        for(i in 0..1){
            val b=blades[i]
            val model=obj(if(i==0)"question" else "reply")
            model.at(b.p,b.q)
            val h=b.p.y-.1f
            val sh=if(i==0)bellShadow else shadow
            sh.enabled=(i==1||k>=Beat.GIVE)&&h<1.13f&&abs(b.p.x)<1.16f&&abs(b.p.z)<.55f
            if(sh.enabled)sh.at(V(b.p.x-h*.19f,.099f,b.p.z),s=.59f-.3f*h,sy=1f,sz=.32f-.14f*h)
        }
        val joint=(blades[0].seam+blades[1].seam)*.5f
        val near=k==Beat.JOIN&&d.leaves.close
        val pulse=.026f*sin(7*t)
        if(near||k>Beat.JOIN){
            val lit=if(d.leaves.ready||k>Beat.JOIN).46f else .26f
            aura.at(joint+V(y=.016f),blades[1].q,lit+pulse)
        }else{
            val glow=if(k==Beat.SCAR)V(-.097f,.26f,.145f) else V(.19f,.124f,.28f)
            aura.at(glow,s=if(k==Beat.SCAR).24f else .36f+pulse)
        }
        if(k==Beat.JOIN&&d.leaves.count==2&&!d.leaves.ready){
            obj("notch").enabled=true
            obj("notch").at(V(0f,.114f,.213f),s=1+pulse)
        }
    }
}
