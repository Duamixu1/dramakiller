package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

// All authored segments run from -Y to +Y. Project a second axis onto
// the cross section so the thumbnail and the flattened palm keep their roll.
private fun Entity.segment(a:V,b:V,width:Float,normal:V,depth:Float=width,overlap:Float=.22f){
    val d=b-a
    val n=d*(1f/d.length().coerceAtLeast(.0001f))
    val swing=if(n.y<-.99995f)rx(HALF_TURN) else Q(n.z,0f,-n.x,1f+n.y).unit()
    val local=swing.inv()*normal
    val spin=atan2(local.x,local.z)
    at((a+b)*.5f,swing*ry(spin),width,d.length()*.5f+width*overlap,depth)
}

internal class CarvedHand(private val side:Int,part:(String)->Entity){
    private val s=if(side==0)-1f else 1f
    private val sleeve=part("joint")
    private val arm=part("forearm")
    private val thread=part("cord")
    private val palm=part("palm")
    private val bones=List(5){List(3){part(if(it==2)"tip" else "finger")}}
    private val shadow=part("shade")
    private val padShadow=part("shade")

    fun draw(h:Hand,points:List<V>?,desk:Desk,path:Beat?){
        val assisted=path!=null
        val paper=if(path!=null)path.sideGrip else desk.beat.sideGrip||desk.loose
        val grip=desk.heldPoint(h.side)
        val mooring=grip!=null&&desk.beat==Beat.MOOR
        val span=h.index-h.thumb
        val normal=when(desk.beat){
            Beat.OPEN->rz(desk.turn*HALF_TURN)*V(y=1f)
            Beat.PEEL->rz(desk.curl.angle(6))*V(y=1f)
            Beat.FELT->rx(-2.01f*desk.rope.fold)*V(y=1f)
            Beat.MOOR->if(span.length()>.025f)span*(1f/span.length()) else V(y=1f)
            Beat.STAMP->stampAxis
            Beat.DROP->seedAxis
            Beat.DIVIDE->V(0f,.26f,.966f)
            Beat.JOIN->(desk.leaves.held(side)?.q?:Q())*V(y=1f)
            Beat.SIGHT->V(.11f,.98f,.16f)
            Beat.WAX->rx(.72f*desk.progress)*V(y=1f)
            else->desk.rotation*V(y=1f)
        }
        val pinch=grip!=null&&desk.beat!=Beat.PULSE
        val dir=if(assisted||span.x*normal.x+span.y*normal.y+span.z*normal.z>=0f)1f else -1f
        // Only correct small pad penetrations. Do not drag a tracked hand
        // along with a ticket supported on the page when the wrist goes below.
        fun pad(raw:V,target:V):V{
            val d=target-raw
            return if(assisted)target else raw+d*min(1f,.057f/max(.0001f,d.length()))
        }
        val gap=when(desk.beat){
            Beat.OPEN,Beat.OFFER->.137f
            Beat.PEEL->.048f
            Beat.MOOR->if(desk.rope.ring==grip).058f else .071f
            Beat.SIGHT->.154f;Beat.WAX,Beat.JOIN->.067f;Beat.STAMP->.123f;Beat.DROP->.147f;Beat.DIVIDE->.055f;else->.046f
        }
        val center=if(grip!=null&&desk.beat==Beat.STAMP)stampKnob(grip,desk.token.pressure) else grip
        val edge=if(path==Beat.OPEN||path==Beat.PEEL){
            val axis=when{
                pinch->normal
                desk.beat!=path->V(y=-1f)
                else->V(y=1f)
            }
            EdgeGrip(center?:h.pin,axis)
        }else null
        val w=edge?.wrist?:h.wrist
        val index=when{
            pinch->pad(h.index,center!!+normal*(dir*gap))
            desk.beat==Beat.INK&&h.index.near(desk.ink,.19f,.09f,.19f)->pad(h.index,h.index.copy(y=.219f))
            else->h.index
        }
        val thumb=if(pinch)pad(h.thumb,center!!-normal*(dir*(gap+.005f)))else h.thumb
        val curl=if(path==Beat.MOOR)((.34f-span.length())/.246f).coerceIn(0f,1f) else 0f
        val spread=edge?.spread?:if(points!=null)points[3]-points[0] else h.rot*(if(paper)V(0f,.11f,.334f) else V(s*.289f,.039f,-.061f))
        val knuckles=edge?.palm?:if(points!=null)(points[0]+points[3])*.5f else
            h.pin+h.rot*(if(paper)V(s*.40f,.285f,.16f) else V(s*.258f,.356f,.206f))
        val dorsal=(knuckles-w).cross(spread)*s
        val top=if(path==Beat.CHANT)h.rot*V(z=1f) else if(points!=null)dorsal else h.rot*V(.04f*s,1f,.25f)
        val elbow=w+V(s*.93f,-.45f,1.86f)
        val forearm=elbow-w
        arm.segment(w-forearm*.037f,w+forearm*.355f,.165f,top,.152f)
        sleeve.segment(w+forearm*.255f,elbow,.273f,top,.248f,.045f)
        thread.segment(w+forearm*.022f,w+forearm*.071f,.155f,top,.144f,0f)
        palm.segment(w-forearm*.011f,knuckles+(knuckles-w)*.11f,.224f,top,.109f,.06f)
        val handWidth=if(points!=null)spread.length().coerceIn(.26f,.44f) else .348f
        val width=handWidth*.154f
        fun finger(j:Int,a:V,b:V,c:V,d:V,r:Float,up:V){
            val f=bones[j]
            f[0].segment(a,b,r*1.12f,up,overlap=.31f)
            f[1].segment(b,c,r,up,overlap=.31f)
            f[2].segment(c,d,r*.925f,up,overlap=.21f)
        }
        val metacarpal=points?.get(16)?:w+(knuckles-w)*.46f-spread*.24f
        val joint=points?.get(17)?:when{
            edge!=null->edge.thumbJoint
            path==Beat.MOOR->thumb+V(.245f*s,-.101f,.131f)
            paper->thumb+h.rot*V(.31f*s,-.078f,.098f)
            else->(knuckles+thumb)*.5f-spread*.45f
        }
        val knuckle=points?.get(18)?:edge?.tipJoint(thumb,-1f)?:joint+(thumb-joint)*.58f-h.rot*V(0f,.048f)
        finger(4,metacarpal,joint,knuckle,thumb,.065f,if(paper)top*-1f else top)
        for(j in 0..3){
            val a=points?.get(j)?:knuckles+spread*(j/3f-.5f)
            val d=when{
                j==0->index
                points!=null->points[12+j]
                edge!=null->a+edge.out*(.09f-.02f*j)+V(z=.126f)
                path==Beat.MOOR->a+V(-s*(.211f-.039f*j-.115f*curl),-.157f-.072f*curl,.024f+.072f*curl)
                paper->a+h.rot*V(-s*(.11f-.024f*j),-.203f+.021f*j,.02f)
                else->a+h.rot*V(-s*(.084f-.012f*j),-.18f+.02f*j,.025f)
            }
            val b=points?.get(4+j)?:when{
                edge!=null->if(j==0)edge.indexJoint else a+edge.out*.136f+V(z=-.025f)
                j==0->a+(d-a)*.42f+h.rot*V(-.055f*s,.062f,if(mooring)-.078f else -.026f)
                else->a+h.rot*V(-s*(.187f-.021f*j),-.036f,-.035f)
            }
            val c=points?.get(8+j)?:when{
                edge!=null->if(j==0)edge.tipJoint(index,1f) else b+edge.out*.038f+V(z=.111f)
                j==0->b+(d-b)*.54f+h.rot*V(-.022f*s,.025f)
                else->d+h.rot*V(-s*.084f,.051f,-.033f)
            }
            finger(j,a,b,c,d,width*(if(j==3).79f else if(j==2).93f else 1f),top)
        }
        fun cast(e:Entity,p:V,r:Float){
            val y=when{
                desk.beat.roots->.18f
                desk.beat.bridge->if(desk.beat>=Beat.SISTER).432f else waterLevel
                desk.beat>=Beat.LEAF->.105f
                desk.beat.screen->.237f
                desk.beat.pool->.261f
                desk.beat<=Beat.OPEN->.354f
                else->.191f
            }
            val height=p.y-y
            val x=p.x-height*.31f
            e.enabled=height in -.09f.. .75f&&abs(x)<1.18f&&abs(p.z)<.68f&&(desk.turn>.96f||x>0)
            if(e.enabled){
                val size=r*(1f-.79f*height).coerceIn(.22f,1f)
                e.at(V(x,y,p.z-.05f*height),s=size,sy=1f,sz=size*.74f)
            }
        }
        cast(shadow,knuckles,.41f)
        cast(padShadow,index,.133f)
    }
    var waterLevel=.39f
}
