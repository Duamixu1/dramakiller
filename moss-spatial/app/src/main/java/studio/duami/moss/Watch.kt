package studio.duami.moss

import kotlin.math.*

// Coordinates on the near side of the rack. The lamp and paper travel in
// grooves. A lifting seal turns around its back edge and the key hangs free.
internal fun watchPoint(k:Beat,u:Float):V?=when(k){
    Beat.SIGHT->V(-.77f+1.54f*u,.49f,.49f)
    Beat.LOCK->V(-.443f-.20f*u,.336f+.63f*u,-.10f+.07f*u)
    Beat.WAX->V(.114f,.361f+.43f*u,.08f-.14f*u*u)
    Beat.SLIP->V(.161f+.864f*u,.208f,.085f)
    else->null
}
internal fun watchGrip(k:Beat,p:V):Boolean{
    val center=watchPoint(k,0f)?:return false
    return when(k){
        Beat.LOCK->p.near(center,.212f,.135f,.206f)
        Beat.SLIP->p.near(center,.107f,.117f,.205f)
        else->p.near(center,.185f,.151f,.19f)
    }
}
internal fun watchTravel(k:Beat,d:V):Float{
    val a=watchPoint(k,0f)?:return 0f
    val b=watchPoint(k,1f)!!
    val u=if(k==Beat.SIGHT||k==Beat.SLIP)d.x/(b.x-a.x) else d.y/(b.y-a.y)
    // A sideways sweep through the ring or lifting away from the track
    // cannot count as carrying an object to its destination.
    val miss=d-(watchPoint(k,u.coerceIn(0f,1f))!!-a)
    return if(miss.near(V(),.36f,.3f,.306f))u.coerceIn(0f,1f) else 0f
}
