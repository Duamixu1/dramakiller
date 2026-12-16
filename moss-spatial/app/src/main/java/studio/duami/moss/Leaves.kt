package studio.duami.moss

import kotlin.math.*

// The model origin is in the blade. The contact point for the join is
// the incision across the half pear, 4.7 cm below the base of the blade.
internal class Blade(val sign:Float){
    val incision=V(-sign*.408f,.066f,.274f)
    val home=V(sign*.717f,.161f,-.07f)
    val rest=ry(sign*.36f)
    var p=home
    var q=rest
    var side=-1
    var lifted=false
    private var grab=V()
    private var relative=Q()
    val seam get()=p+q*incision
    val pad get()=p+q*grab
    fun take(h:Hand):Boolean{
        if(side>=0)return false
        val local=q.inv()*(h.pin-p)
        val x=local.x*sign
        if(abs(local.y)>.121f||x !in -.305f.. .434f||abs(local.z+.073f+.24f*x)>.258f)return false
        grab=V(local.x.coerceIn(-.323f,.323f),.02f,local.z.coerceIn(-.213f,.116f))
        relative=h.rot.inv()*q
        side=h.side
        lifted=false
        return true
    }
    fun follow(h:Hand){
        q=(h.rot*relative).unit()
        val want=h.pin-q*grab
        // Support the lowest corner against the cloth while turning a wrist.
        val low=.126f+abs((q*V(.42f)).y)+abs((q*V(z=.43f)).y)
        p=want.copy(y=max(low,want.y))
        if(want.y>.304f)lifted=true
    }
    fun ease(dt:Float,joined:Boolean){
        if(side>=0)return
        val f=1-exp(-dt*12f)
        val target=if(joined)V(.409f*sign,.173f,-.053f) else home
        p+=(target-p)*f
        q=q.mix(if(joined)Q() else rest,f)
    }
}

internal class Leaves{
    val blades=listOf(Blade(-1f),Blade(1f))
    private val open=BooleanArray(2)
    private val pinch=BooleanArray(2)
    private var since:Long?=null
    private var anchor=V()
    var ready=false
        private set
    val count get()=blades.count{it.side>=0}
    val close get()=count==2&&(blades[0].seam-blades[1].seam).length()<.22f
    val hint get()=when{
        ready->"刀痕合成一线。松开任一只手"
        count<2->"另一手捏起剩下的叶片"
        blades.any{!it.lifted}->"两手往上提，离开祭席"
        blades.any{(it.q*V(y=1f)).y<.69f}->"翻转手腕，让两片叶脉都朝上"
        close->"把两片叶子转平，稳住一下"
        else->"向内转腕，让两道斜痕接上"
    }
    fun held(i:Int)=blades.firstOrNull{it.side==i}
    private fun clearJoin(){ready=false;since=null}
    fun cancel(){
        blades.forEach{it.side=-1;it.lifted=false}
        clearJoin();open.fill(false);pinch.fill(false)
    }
    fun step(now:Long,hands:List<Hand>):Boolean{
        var release=false
        for(i in 0..1){
            val h=hands.firstOrNull{it.side==i}
            val leaf=held(i)
            if(h==null){
                if(leaf!=null){leaf.side=-1;clearJoin()}
                open[i]=false;pinch[i]=false;continue
            }
            val gap=(h.index-h.thumb).length()*UNIT
            if(gap>.033f&&h.strength<.38f)open[i]=true
            val shut=open[i]&&if(pinch[i])gap<.033f||h.strength>.44f else gap<.020f||h.strength>.72f
            if(shut&&!pinch[i]&&leaf==null){
                blades.sortedBy{(it.p-h.pin).length()}.firstOrNull{it.take(h)}
            }
            pinch[i]=shut
            held(i)?.let{
                if(!shut)release=true
                it.follow(h)
            }
        }
        val (a,b)=blades
        val centre=(a.seam+b.seam)*.5f
        val aligned=count==2&&a.lifted&&b.lifted&&
            (a.seam-b.seam).length()<(if(ready).134f else .095f)&&
            abs((a.q.inv()*b.q).w)>(if(ready).988f else .994f)&&
            blades.all{(it.q*V(y=1f)).y>.69f&&it.p.y>.272f}&&a.p.x<b.p.x
        if(!aligned||(since!=null&&(centre-anchor).length()>.134f))clearJoin()
        if(aligned){
            if(since==null){since=now;anchor=centre}
            if(now-since!!>=160&&!release)ready=true
            if(ready){
                val common=a.q.mix(b.q,.5f)
                for(blade in blades){
                    blade.q=common
                    blade.p=centre-common*blade.incision
                }
            }
        }
        if(!release)return false
        if(ready){cancel();return true}
        for(blade in blades)if(blade.side>=0&&!pinch[blade.side])blade.side=-1
        clearJoin()
        return false
    }
}
