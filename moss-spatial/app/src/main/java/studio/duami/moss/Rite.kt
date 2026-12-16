package studio.duami.moss

import kotlin.math.*

internal val hinge=V(.49f,1.035f,-.14f)
internal val bellRest=rx(-.48f)
internal fun bead(angle:Float)=hinge+bellRest*rz(angle)*V(y=-.51f)

internal fun chantText(tenth:Int)=when{
    tenth<13->"梨山婆婆，"
    tenth<22->"梨山婆婆，今年……"
    tenth<35->"梨山婆婆，今年还肯不肯……"
    else->Beat.CHANT.line
}

// Separate the fixed ritual deadline from sample time. Tracking loss
// disarms a gesture but never buys a second chance inside the same line.
internal class Rite{
    var begin=0L
        private set
    var deadline=0L
        private set
    var swing=0f
        private set
    var lift=0f
        private set
    var side=1
        private set
    private class Palm{
        var base=Float.POSITIVE_INFINITY
        var since:Long?=null
        var contact:V?=null
        var previous:V?=null
        fun reset(){base=Float.POSITIVE_INFINITY;since=null;contact=null;previous=null}
    }
    private val palms=Array(2){Palm()}
    fun resetHands(){palms.forEach{it.reset()};lift=0f;swing=0f}
    fun enter(k:Beat,now:Long){
        begin=now
        deadline=when(k){
            Beat.RISE->now+2100
            Beat.STAIRS->now+4700
            Beat.EBB->now+4270
            Beat.DESCEND->now+6100
            Beat.RING->now+3440
            Beat.SHORE->now+4680
            Beat.CHANT->now+5500
            Beat.CUT->max(deadline,now+3210)
            Beat.ECHO->now+1760
            else->0L
        }
        resetHands()
    }
    fun due(k:Beat,now:Long)=k.timed&&deadline!=0L&&now>=deadline
    private fun present(hands:List<Hand>){
        for(i in 0..1)if(hands.none{it.side==i})palms[i].reset()
    }
    fun ring(hands:List<Hand>):Boolean{
        present(hands)
        swing=0f
        for(h in hands){
            val p=palms[h.side]
            val tip=h.index
            val before=p.previous
            p.previous=tip
            if(h.strength>.5f||(h.index-h.thumb).length()<.14f||
                before!=null&&(tip-before).length()>.25f){p.contact=null;continue}
            if(p.contact==null&&tip.near(bead(0f),.105f,.125f,.135f))p.contact=tip
            val from=p.contact?:continue
            val angle=((from.x-tip.x)/.51f).coerceIn(0f,.55f)
            if(!tip.near(bead(-angle),.157f,.16f,.16f)){p.contact=null;continue}
            swing=min(swing,-angle)
            if(angle>=.38f)return true
        }
        return false
    }
    fun raised(hands:List<Hand>,now:Long):Boolean{
        present(hands)
        lift=0f
        for(h in hands){
            val palm=palms[h.side]
            val pts=h.joints
            val wrist=bellRest.inv()*h.wrist // world vertical in the inclined book frame
            if(pts==null||pts.size<19||abs(wrist.x)>1.94f||wrist.z !in -1.24f..1.48f){
                palm.reset();continue
            }
            val extended=(0..3).count{
                val tip=bellRest.inv()*(pts[12+it]-pts[it])
                tip.y>.17f&&tip.length()>.267f
            }
            val upright=extended>=3&&h.strength<.43f&&(h.index-h.thumb).length()>.28f
            val previous=palm.previous
            if(previous!=null&&(previous-wrist).length()>.39f)palm.reset()
            palm.previous=wrist
            if(!upright){palm.since=null;palm.base=wrist.y;continue}
            palm.base=min(palm.base,wrist.y)
            val rise=((wrist.y-palm.base)/.46f).coerceIn(0f,1f)
            lift=max(lift,rise)
            if(rise<.98f||wrist.y<.65f){palm.since=null;continue}
            if(palm.since==null)palm.since=now
            if(now-palm.since!!>=100){side=h.side;return true}
        }
        return false
    }
}

// Interrupted lines cannot be resumed halfway through a sound sample.
internal fun resumeAt(k:Beat)=when(k){
    Beat.CHANT,Beat.RISE->Beat.DAWN
    Beat.CUT->Beat.ECHO
    else->k
}
