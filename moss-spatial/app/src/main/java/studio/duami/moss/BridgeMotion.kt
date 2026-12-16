package studio.duami.moss

import kotlin.math.*

// Swing about the yellow loop. Keep the hand and rope ends kinematic,
// and integrate only the suspended hull, in bounded steps even at 20 Hz.
internal class SkiffMotion {
    var ring=handle;private set
    var knot=loopTip;private set
    var swing=V();private set
    private var velocity=V()
    private var previous=handle

    fun step(m:Mooring,lift:Float,tension:Float,bob:Float,slip:Float,dt:Float):Q{
        val damping=1-exp(-dt*13)
        val rest=hoist(lift)+V(y=bob*(1-lift))
        ring=m.ring?:ring+(rest-ring)*damping
        knot=m.knot?:knot+(stretch(tension)-knot)*damping
        val speed=(ring-previous)*(1f/max(.012f,dt))
        previous=ring
        // Drag in the water resists roll. When clear of it, the stern
        // follows the pull towards the player and the bow dips in reply.
        val aim=V(-.15f*tension+.13f*speed.z,
            -.22f*tension, .115f*tension-.16f*speed.x-.044f*speed.y)
        val target=aim*lift
        val drag=if(m.latched)15f else 8f+8f*(1-lift)
        var remaining=dt.coerceIn(0f,.15f)
        while(remaining>0f){
            val h=min(remaining,1f/120)
            velocity=velocity+((target-swing)*95f-velocity*drag)*h
            swing+=velocity*h
            remaining-=h
        }
        val a=swing*(1-slip)
        return ry(.36f*slip+a.y.coerceIn(-.32f,.32f))*rx(a.x.coerceIn(-.23f,.23f))*
            rz(3.42f*bob*(1-lift)+.06f*sin(slip*HALF_TURN)+a.z.coerceIn(-.19f,.19f))
    }
}

internal fun cradleKnock(age:Float):Float{
    fun ring(t:Float)=if(t<0f)0f else sin(t*14)*exp(-t*4.6f)
    return ring(age-1.74f)+ring(age-2.32f)
}

internal class ShawlMotion {
    var tuck=0f;private set
    var cloth=0f;private set
    fun step(key:Beat,age:Float,dt:Float,letters:Boolean=true){
        val want=when(key){
            Beat.RING->if(age>.56f)1f else 0f
            Beat.HELLO->if(age<(if(letters).52f else 2.36f))1f else 0f
            Beat.CRADLE->if(age in 1.96f..4.47f).82f else 0f
            Beat.EBB->if(age>.95f)1f else 0f
            Beat.SISTER,Beat.GRANNY,Beat.DENY->1f
            Beat.TOLD->if(age<.54f)1f else 0f
            else->0f
        }
        tuck+=(want-tuck)*(1-exp(-dt*if(want>tuck)5f else 3.5f))
        // The fingers must reach the embroidered edge before it moves.
        val pull=((tuck-.58f)/.42f).coerceIn(0f,1f)
        cloth+=(pull-cloth)*(1-exp(-dt*11f))
    }
    fun arm(rest:Q)=rest.mix(ry(-1.32f)*rz(.62f)*rx(-.20f),tuck)
    fun drape(seat:V,breath:Float):Carving{
        val q=rz(.081f*cloth)*rx(-.035f*cloth)
        val neck=V(y=.78f)
        return Carving(seat+neck-q*neck+V(-.033f*cloth,.034f*cloth+.55f*breath,-.016f*cloth),q,
            V(1-.026f*cloth,1f,1f))
    }
}
