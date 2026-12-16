package studio.duami.moss

import kotlin.math.*

internal val chopHome=V(.827f,.564f,.198f)
internal val stampSpot=V(0f,.513f,.104f)
internal val stampAxis=V(.025f,.17f,-.985f)
internal val seedAxis=V(.02f,.981f,-.192f)
internal fun stampKnob(p:V,pressure:Float)=p+V(y=.035f-.009f*pressure)
internal val seedHome=V(0f,.344f,.496f)
// The buildings and pear trees occupy the aft half. Aim over the clear bow.
internal const val BOW=.255f
internal const val BOAT_Z=-.183f
internal fun deckSpot(fruit:Boolean)=V(if(fruit).686f else -.686f,.685f,BOAT_Z+BOW)
internal fun pearGrip(i:Int)=V(if(i==0)-.358f else .358f,.634f,.261f)

internal class TideHands{
    private val owner=IntArray(2){-1}
    private val open=BooleanArray(2)
    private val pinch=BooleanArray(2)
    private val delta=Array(2){V()}
    private val pos=Array(2){V()}
    private var start:Long?=null
    private var lifted=false
    private var above=false
    var aligned=false;private set
    var ready=false;private set
    var pressure=0f;private set
    private var lastContact=0L
    val busy get()=owner.any{it>=0}
    fun pad(i:Int)=owner.indexOf(i).takeIf{it>=0}?.let{pos[it]}
    fun item(i:Int=0)=pos[i].takeIf{owner[i]>=0}
    fun cancel(){
        owner.fill(-1);pinch.fill(false);open.fill(false)
        lifted=false;above=false;aligned=false;ready=false;start=null;pressure=0f;lastContact=0
    }
    fun guide(k:Beat)=when{
        k==Beat.DIVIDE&&owner.contains(-1)->"还差一只手，捏住另一边的梨柄"
        k==Beat.DIVIDE&&!lifted->"一起托起，别急着掰开"
        k==Beat.DIVIDE->"顺着中间的梨缝，向两边分开"
        ready->if(k==Beat.STAMP)"印泥吃透了，松手" else "船接住了，松开梨核"
        !lifted->"先向上提起，别沿着桌面拖"
        k==Beat.STAMP&&above->"对准红圈往下按，停一下"
        k==Beat.STAMP->"移到正中红圈上方"
        aligned->"等梨核停稳"
        else->"把梨核移到亮着的船上方"
    }
    fun step(k:Beat,now:Long,hands:List<Hand>,fruit:Boolean):Boolean{
        // A stale last sample followed by an open hand is not a deliberate release.
        if(busy&&(now<lastContact||now-lastContact>180)){cancel();return false}
        lastContact=now
        val pear=k==Beat.DIVIDE
        val stamp=k==Beat.STAMP
        val home=if(stamp)chopHome else seedHome
        val dest=if(stamp)stampSpot else deckSpot(fruit)
        val newly=BooleanArray(2)
        for(i in 0..1){
            val h=hands.firstOrNull{it.side==i}
            if(h==null){
                if(i in owner){cancel();return false}
                pinch[i]=false;open[i]=false;continue
            }
            val gap=(h.index-h.thumb).length()*UNIT
            val old=pinch[i]
            if(gap>.033f&&h.strength<.38f)open[i]=true
            pinch[i]=open[i]&&if(old)gap<.033f||h.strength>.44f else gap<.020f||h.strength>.72f
            newly[i]=pinch[i]&&!old
        }
        for(j in 0..(if(pear)1 else 0)){
            val grip=if(pear)pearGrip(j) else home
            if(owner[j]<0){
                val hand=hands.firstOrNull{newly[it.side]&&it.side !in owner&&it.pin.near(grip,.153f,.135f,.149f)}?:continue
                owner[j]=hand.side;delta[j]=grip-hand.pin;pos[j]=grip
            }
            val hand=hands.first{it.side==owner[j]}
            val p=hand.pin+delta[j]
            if((p-pos[j]).length()>.329f||p.y<grip.y-.183f||p.y>1.45f||
                abs(p.x)>1.49f||abs(p.z)>.95f){cancel();return false}
            if(!pinch[hand.side]){
                val ok=!pear&&ready&&p.near(dest,.16f,if(stamp).115f else .183f,.165f)
                cancel();return ok
            }
            pos[j]=p.copy(y=max(if(stamp)stampSpot.y else grip.y,p.y))
        }
        if(!busy)return false
        val p=pos[0]
        if(pear){
            if(owner.contains(-1)){
                for(j in 0..1)if(owner[j]>=0&&(pos[j]-pearGrip(j)).length()>.21f)cancel()
                return false
            }
            val r=pos[1]
            if(abs(p.y-r.y)>.255f||abs(p.z-r.z)>.236f||r.x-p.x<.226f){cancel();return false}
            if(!lifted&&r.x-p.x>.928f){cancel();return false}
            if(min(p.y,r.y)>.802f)lifted=true
            return lifted&&min(p.y,r.y)>.75f&&p.x<-.545f&&r.x>.545f&&r.x-p.x>1.243f
        }
        if(!lifted){
            if(abs(p.x-home.x)>.265f||abs(p.z-home.z)>.27f){cancel();return false}
            lifted=p.y>home.y+.194f
        }
        if(!lifted)return false
        val over=abs(p.x-dest.x)<.132f&&abs(p.z-dest.z)<.138f
        if(!over)above=false else if(p.y>dest.y+.155f)above=true
        aligned=over&&above&&abs(p.y-dest.y)<if(stamp).064f else .143f
        if(aligned){
            if(start==null)start=now
            pressure=((now-start!!)/(if(stamp)204f else 146f)).coerceIn(0f,1f)
            ready=pressure>=1f
        }else{start=null;ready=false;pressure=0f}
        return false
    }
}
