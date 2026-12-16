package studio.duami.moss

import kotlin.math.*

// Both witnesses use independent tangent frames. The eye on the far cheek
// has its own depth and normal, including when the actor turns to listen.
internal class WitnessFace(private val id:Int){
    init { require(id==2||id==3) }
    private val sailor=id==3
    private val left=if(sailor)Plane(V(-.168f,.113f,.291f),.76f,.06f) else Plane(V(-.128f,.056f,.267f),1.19f,-.49f)
    private val right=if(sailor)Plane(V(.185f,.113f,.285f),-.942f,.04f) else Plane(V(.135f,.056f,.339f),-.745f,-.138f)
    private val leftArch=Plane(V(-.125f,.127f,.239f),1.16f,-.49f)
    private val rightArch=Plane(V(.136f,.16f,.319f),-.639f,-.245f)
    private val chin=if(sailor)Plane(V(.001f,-.334f,.484f),-.027f,-.28f) else Plane(V(.011f,-.185f,.419f),.02f,.14f)
    data class Pose(val eye:Carving,val otherEye:Carving,val brow:Carving,val otherBrow:Carving,
                    val mouth:Carving,val leaf:Carving?,val white:Carving?,val otherWhite:Carving?)

    // Let the eyes finish the downward look under the low brim.
    fun headPitch(pitch:Float)=if(sailor)min(.078f,.67f*pitch-.104f) else pitch-.065f

    fun pose(a:Acting,key:Beat,age:Float,startle:Float):Pose{
        val lid=a.lid.coerceIn(.115f,1.20f)
        val lift=a.lift.coerceIn(-1f,1f)
        val lean=a.cant.coerceIn(-.25f,.25f)
        val gaze=a.gaze.coerceIn(-1f,1f)
        val down=a.down.coerceIn(-.35f,.35f)
        val speech=a.speech.coerceIn(0f,1f)
        val opening=(if(sailor).32f else .26f)+speech*.90f+.22f*startle
        val lips=chin.place(0f,0f,if(sailor).037f else .008f,0f,V(1f-.15f*speech,opening,1f))
        if(sailor){
            // Keep the gaze inside the crescent even as the eyelid shuts.
            val dx=.033f*gaze-.012f
            val dy=(-.022f-.017f*down)*lid
            val whiteSize=V(1f,lid,1f)
            val pupilSize=V(1f,lid,.8f)
            val depth=.023f-.002f*gaze*gaze
            val line=.012f+.006f*lift
            val slant=.055f-.15f*lift
            return Pose(
                left.place(dx,dy,depth,0f,pupilSize),right.place(dx,dy,depth,0f,pupilSize),
                left.place(0f,line,.028f,-slant-.12f*lean),
                right.place(0f,line,.028f,slant-.12f*lean),lips,null,
                left.place(0f,0f,.016f,0f,whiteSize),
                right.place(0f,0f,.016f,0f,whiteSize))
        }
        // Liao checks the other seats before offering her private bargain.
        // Lift just one brow, then soften it as she draws near.
        val listen=when(key){
            Beat.INVITE,Beat.BARGAIN,Beat.CONFIDE->exp(-1.45f*age)
            Beat.CUT,Beat.ECHO->-startle
            Beat.RING->sin(age*2.9f)*exp(-.54f*age)
            Beat.HELLO->.92f*exp(-1.58f*age)
            else->.22f
        }
        val rise=.027f*lift
        val dx=.024f*gaze
        val dy=.006f-.044f*down
        val pupilSize=V(1f+.38f*max(0f,1f-lid),lid,.6f+.4f*min(1f,lid))
        val recoil=if(key==Beat.RING)max(0f,age-.24f) else age
        val tremble=if(key==Beat.CUT||key==Beat.ECHO||key==Beat.RING).32f*sin(recoil*16)*exp(-recoil*2) else 0f
        return Pose(
            left.place(dx,dy,.007f,.235f,pupilSize),right.place(dx,dy,.007f,-.09f,pupilSize),
            leftArch.place(0f,rise-.034f*lean-.008f*listen,.008f,-.15f+.34f*lift),
            rightArch.place(0f,rise+.034f*lean+.024f*listen,.008f,.26f-.33f*lift+.14f*listen),
            lips,Carving(V(-.342f,.163f,-.05f),rz(.116f*gaze+a.breath+tremble)*ry(-.17f*gaze)),null,null)
    }
}
