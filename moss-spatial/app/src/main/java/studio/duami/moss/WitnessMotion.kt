package studio.duami.moss

import kotlin.math.*

// The woodcuts have one working elbow. Keep the wrist on its tenon and
// make the fingers close around the palm from the little finger inward.
internal class WitnessMotion(private val id:Int){
    init { require(id==2||id==3) }
    private val sailor=id==3
    private val wrist=if(sailor)V(.338f,.551f,.283f) else V(-.19f,-.024f,.213f)
    private val size=if(sailor)1.13f else .74f
    private val neck=if(sailor)V(0f,.095f,.222f) else V(0f,.067f,.082f)
    private val face=WitnessFace(id)
    private var hush=0f
    private var reach=0f
    private var protect=0f
    private var drawBack=0f
    private var point=0f
    private var tap=0f
    private var tend=0f
    private var showLeaf=0f
    private var relax=0f
    private val curl=FloatArray(4){.28f}
    data class Pose(val head:Carving,val features:WitnessFace.Pose,val arm:Q,val palm:Carving,val digits:List<Carving>,
                    val sprig:Carving?)

    private fun ease(x:Float):Float{
        val v=x.coerceIn(0f,1f)
        return v*v*(3f-2f*v)
    }
    private fun beat(x:Float,width:Float)=if(x in 0f..width)sin(HALF_TURN*x/width) else 0f

    // All positions are relative to the original neck and elbow anchors.
    fun step(a:Acting,key:Beat,age:Float,dt:Float,d:Desk?=null):Pose{
        val startle=if(key==Beat.CUT)beat(age-(id-1)*.148f,.44f) else 0f
        val f=1-exp(-dt*10f)
        val whisper=!sailor&&key in Beat.INVITE..Beat.CONFIDE
        hush+=((if(whisper)1f else 0f)-hush)*(1-exp(-dt*4.8f))
        val gazeAtChild=when{
            !sailor->0f
            key==Beat.CRADLE->ease(age*2.6f)*(1-ease((age-3.53f)*1.17f))
            key==Beat.FERRY->ease((age-.89f)*2.3f)
            key==Beat.ALONE->1f-.92f*beat(age-.91f,1.69f)
            key==Beat.MOOR&&d!=null&&!d.helper->if(d.rope.busy).22f else .91f
            else->0f
        }
        tend+=(gazeAtChild-tend)*(1-exp(-dt*6.2f))
        val knot=when{
            sailor->0f
            key==Beat.SEED->ease((age-.31f)*2.9f)
            key==Beat.MOOR&&d?.guideKnot==true->if(d.rope.stable)1f else .34f
            else->0f
        }
        showLeaf+=(knot-showLeaf)*f
        relax+=(showLeaf-relax)*(1-exp(-dt*4))
        val open=when{
            key==Beat.HELLO&&sailor->.86f*beat(age-(if(d?.braced==true).36f else 1.13f),1.96f)
            key==Beat.HELLO->.91f*beat(age-.12f,1.67f)
            !sailor&&key==Beat.FAITH->ease((age-.52f)*2.4f)
            !sailor&&key==Beat.KEPT->.56f*beat(age-.37f,2.72f)
            sailor&&key==Beat.HELP->ease(age*2.9f)
            sailor&&key==Beat.MOOR&&d?.helper==true->if(d.rope.latched).15f else .97f
            else->0f
        }
        reach+=(open-reach)*f
        val retreat=when{
            sailor->0f
            key==Beat.RING->.91f*beat(age-.23f,1.43f)
            key==Beat.DISTANCE->ease((age-.43f)*2.2f)
            key==Beat.BROKE->ease((age-.96f)*1.8f)
            key==Beat.SCOLD->ease((age-1.73f)*2.1f)
            else->0f
        }
        drawBack+=(retreat-drawBack)*f
        val hold=when{
            !sailor->0f
            key==Beat.RING->ease((age-.75f)*2.8f)*(if(d?.braced==true).57f else .94f)
            key==Beat.HELLO->if(d?.braced==true).57f*(1-ease(age*2.9f)) else .94f*(1-ease((age-.62f)*2.4f))
            key==Beat.ALONE->.92f-.24f*beat(age-1.5f,2.3f)
            key==Beat.MOOR&&d!=null->if(!d.helper).91f else if(d.rope.latched).69f else 0f
            key==Beat.CRADLE->.55f+.29f*beat(age-3.2f,2.8f)
            key==Beat.FERRY->.78f*ease((age-2.99f)*2.6f)
            key==Beat.GIRL->.64f*beat(age-.24f,3.25f)
            else->0f
        }
        protect+=(hold-protect)*(1-exp(-dt*6.8f))
        val indicate=when{
            !sailor&&key==Beat.SEED->beat(age-.55f,2.8f)
            !sailor&&key==Beat.CONFIDE->beat(age-.28f,1.9f)
            sailor&&key==Beat.ALONE->beat(age-1.08f,1.31f)
            else->0f
        }
        point+=(indicate-point)*f
        // Two audible beats in the line about his daughter, then silence.
        tap=if(sailor&&key==Beat.CRADLE)beat(age-1.69f,.26f)+beat(age-2.27f,.26f) else tap*exp(-dt*20f)

        val nod=.045f*a.speech-.107f*startle
        val lean=if(key==Beat.CUT||key==Beat.ECHO){
            if(sailor).061f*startle else -.068f*a.arm
        }else .098f*hush
        val head=Carving(neck+V(lean,a.breath-nod*.26f-.037f*hush,
            .088f*a.arm-.086f*startle+.107f*hush-.075f*drawBack+.068f*tend)+V(y=-.053f*tend),
            ry(a.yaw*(1-.92f*tend)+a.breath)*rx(face.headPitch(a.pitch)+nod+a.breath+.185f*tend)*rz(a.cant+a.breath-.053f*tend))
        val lift=a.arm.coerceIn(-1f,1f)
        val arm=if(sailor)
            rx(.31f*lift-.13f*reach+.43f*protect)*ry(-.14f*lift)*rz(-.11f+.39f*lift+.24f*reach-.12f*protect+a.breath)
        else
            rx(-.81f*lift+a.breath*2-.25f*hush+.14f*reach-.36f*showLeaf)*ry(.48f*lift-.17f*drawBack+.42f*showLeaf)*rz(-.22f*lift+.12f*drawBack-.32f*showLeaf)
        val turn=if(sailor)
            rx(-1.13f+.62f*lift+.16f*reach-.24f*protect+.11f*tap)*ry(.24f-.43f*lift-.34f*reach)*rz(-.17f+1.37f*lift+.62f*reach-.43f*protect)
        else
            rx(-.45f*lift-.42f*hush+.45f*point)*ry(-.83f+.42f*lift+.31f*reach-.46f*drawBack)*rz(.58f*lift+1.87f*reach+.86f*hush-.51f*drawBack)
        val palm=Carving(arm*wrist,arm*turn)
        val grip=(.32f+.51f*protect+.75f*drawBack+.38f*point-.29f*reach-.22f*hush+.55f*startle).coerceIn(.04f,1.1f)
        val leafInHand=!sailor&&key.bridge
        val digits=List(4){i->
            val target=if(leafInHand&&i==0).32f+.19f*(1-showLeaf) else grip*(.73f+.136f*i)*(if(i==0)1f-point else 1f)
            val speed=if(target>curl[i])8f+3*i else 17f-3*i
            curl[i]+=(target-curl[i])*(1-exp(-speed*dt))
            val local=V((i-1.5f)*.052f,.002f,.09f)*size
            val bend=curl[i]+when(i){0->.46f*tap;1->.28f*tap;else->0f}
            val length=1f-.104f*abs(i-1)
            Carving(palm.at+palm.q*local,palm.q*ry((i-1.5f)*(.058f+.04f*reach))*rx(bend),V(1f,1f,length))
        }
        val leaf=if(leafInHand){
            val pinch=palm.at+palm.q*V(-.085f,-.009f,.116f)
            // Hold the stem while the tip lags a quick wrist turn.
            val angle=1.27f-1.59f*showLeaf+.58f*(relax-showLeaf)+a.breath*2
            Carving(pinch,rz(angle)*ry(-.48f+.81f*relax)*rx(.32f+.52f*showLeaf))
        }else null
        return Pose(head,face.pose(a,key,age,startle),arm,palm,digits,leaf)
    }
}
