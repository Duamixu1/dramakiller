package studio.duami.moss

import kotlin.math.*

// Tangent frames on the fitted head. Moving in the local XY plane keeps
// the pupils on the cheeks, behind the spectacles even during a glance.
internal data class Carving(val at:V,val q:Q,val scale:V=V(1f,1f,1f))
internal class Plane(val origin:V,dx:Float,dy:Float){
    val frame=ry(-atan(dx))*rx(atan(dy/sqrt(1f+dx*dx)))
    fun place(x:Float,y:Float,z:Float,angle:Float,scale:V=V(1f,1f,1f))=
        Carving(origin+frame*V(x,y,z),frame*rz(angle),scale)
}
internal class HuaiFace {
    // The new carved chin is lower than the old mouth pivot. A nod rolls
    // forward from the collar so the lower lip clears the dark lining.
    fun neck(a:Acting,nod:Float,lean:Float,startle:Float):Carving{
        val dip=max(0f,a.pitch+nod+a.breath)
        val lift=.038f+.22f*dip
        val forward=.036f+.15f*dip+.048f*a.arm-.06f*startle
        return Carving(V(lean,lift+a.breath-nod*.18f,forward),
            ry(a.yaw+a.breath)*rx(a.pitch+nod+a.breath)*rz(a.cant+a.breath))
    }
    private val left=Plane(V(-.219f,.109f,.332f),.14f,-.23f)
    private val right=Plane(V(.118f,.113f,.307f),-.32f,-.22f)
    private val leftArch=Plane(V(-.152f,.278f,.297f),.14f,-.26f)
    private val rightArch=Plane(V(.105f,.265f,.273f),-.27f,-.26f)
    private val chin=Plane(V(-.041f,-.185f,.383f),0f,-.06f)
    data class Pose(val eye:Carving,val otherEye:Carving,val brow:Carving,
                    val otherBrow:Carving,val mouth:Carving,val lip:Carving)

    fun pose(a:Acting,key:Beat,age:Float):Pose{
        val dx=a.gaze.coerceIn(-1f,1f)*.023f
        val dy=-a.down.coerceIn(-.35f,.35f)*.048f
        val lid=a.lid.coerceIn(.135f,1.3f)
        val eyeSize=V(1f+.22f*max(0f,1f-lid),lid,.5f+.5f*min(lid,1f))
        val lift=a.lift.coerceIn(-1f,1f)
        val tilt=a.cant.coerceIn(-.25f,.25f)
        val stopped=key==Beat.CUT
        val voice=if(stopped)0f else a.speech.coerceIn(0f,1f)
        // Head cant is already inherited. Only the evasive smile after
        // “左袋？” raises one corner, then the mouth returns to level.
        val smirk=if(key==Beat.HIDE&&age in .47f..1.25f)
            sin((age-.47f)*HALF_TURN/.78f).let{it*it} else 0f
        val angle=.19f*smirk
        val rise=.011f*smirk
        return Pose(
            left.place(dx,dy,.007f,-.04f,eyeSize),
            right.place(dx,dy,.007f,.04f,eyeSize),
            leftArch.place(0f,.037f*lift-.036f*tilt,.008f,-.09f+.25f*lift),
            rightArch.place(0f,.034f*lift+.036f*tilt,.008f,-.32f-.26f*lift),
            chin.place(0f,rise,.005f,angle,V(1f-.09f*voice,.045f+.95f*voice,1f)),
            chin.place(0f,rise,.007f,angle,V(1f,if(stopped).62f else 1f,1f)))
    }
}
