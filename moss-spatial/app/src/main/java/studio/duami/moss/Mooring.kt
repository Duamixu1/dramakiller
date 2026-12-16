package studio.duami.moss

import kotlin.math.*

// Shared local coordinates for the model pivots, contact tests and accessible paths.
internal val handle=V(-.57f,.75f,.035f)
internal val loopTip=V(.556f,.55f,.145f)
internal val seamPivot=V(.09f,.486f,-.275f)
internal val silver=V(.09f,.453f,.048f)
internal fun hoist(f:Float)=handle+V(-.052f,.416f,-.044f)*f
internal fun stretch(f:Float)=loopTip+V(.15f,.116f,.442f)*f
internal fun hem(f:Float)=seamPivot+rx(-2.01f*f)*V(0f,.05f,.59f)

internal class Mooring{
    private val open=BooleanArray(2)
    private val shut=BooleanArray(2)
    private var carrier=-1
    private var puller=-1
    private var listener=-1
    private var start=V()
    private var grip=V()
    var ring:V?=null;private set
    var knot:V?=null;private set
    private var highAt:Long?=null
    private var touchedAt:Long?=null
    var lift=0f;private set
    var tension=0f;private set
    var fold=0f;private set
    var contact=0f;private set
    var stable=false;private set
    var latched=false;private set
    val busy get()=carrier>=0||puller>=0||listener>=0
    val listening get()=listener>=0
    val unfolding get()=puller>=0
    val hint get()=when{
        listening->"别挪开，听第二下"
        puller>=0&&!stable->if(fold>.82f)"松手，让毡翻过去" else "把红线头翻向对岸"
        tension>.84f->"稳住船，松开绳耳"
        puller>=0->"往身前拉，别往旁边拽"
        latched->"船已扣稳。捏住红绳耳，往身前拉"
        stable->"保持提船，另一手把红绳耳拉向自己"
        else->"向上提起黄环，稳住船"
    }
    fun pad(i:Int)=when(i){
        carrier->ring
        puller->knot?:hem(fold)
        else->null
    }
    private fun slack(){puller=-1;knot=null;tension=0f;fold=0f}
    fun cancel(){
        slack();carrier=-1;ring=null;listener=-1;lift=0f;contact=0f
        stable=false;latched=false;highAt=null;touchedAt=null
        shut.fill(false);open.fill(false)
    }
    fun step(k:Beat,now:Long,hands:List<Hand>,help:Boolean):Boolean{
        if(k==Beat.PULSE){
            val h=hands.firstOrNull{(listener<0||it.side==listener)&&it.index.near(silver,.158f,.079f,.136f)
                &&it.strength<.45f&&(it.index-it.thumb).length()>.157f}
            if(h==null){listener=-1;touchedAt=null;contact=0f;return false}
            if(listener<0){listener=h.side;touchedAt=now}
            contact=(now-touchedAt!!)/1190f
            return contact>=1f
        }
        val previous0=shut[0];val previous1=shut[1]
        for(i in 0..1){
            val h=hands.firstOrNull{it.side==i}
            if(h==null){open[i]=false;shut[i]=false;continue}
            val gap=(h.index-h.thumb).length()*UNIT
            if(gap>.033f&&h.strength<.38f)open[i]=true
            shut[i]=open[i]&&if(shut[i])gap<.033f||h.strength>.44f else gap<.02f||h.strength>.72f
            if(!shut[i]||(if(i==0)previous0 else previous1))continue
            val p=h.pin
            if(k==Beat.MOOR&&!latched&&carrier<0&&p.near(handle,.15f,.13f,.137f)){
                carrier=i;start=p
            }else if(i!=carrier&&puller<0&&
                ((k==Beat.MOOR&&stable&&p.near(loopTip,.142f,.112f,.138f))||
                 (k==Beat.FELT&&p.near(hem(0f),.144f,.123f,.126f)))){
                puller=i;grip=p
            }
        }
        if(carrier>=0){
            val h=hands.firstOrNull{it.side==carrier}
            if(h==null||!shut[carrier]||!h.pin.near(start,.269f,.75f,.272f)){
                carrier=-1;ring=null
                if(!latched){lift=0f;stable=false;highAt=null;slack()}
            }else if(!latched){
                // The hinge follows the pinch, including lateral travel. Lift
                // is still measured from first contact, never from the mesh.
                ring=h.pin
                lift=((h.pin.y-start.y)/.416f).coerceIn(0f,1f)
                if(lift<if(stable).69f else .87f){
                    highAt=null;stable=false;slack()
                }else{
                    if(highAt==null)highAt=now
                    if(now-highAt!!>=160){stable=true;if(help){latched=true;lift=1f}}
                }
            }else if((h.pin-ring!!).length()>.10f){
                // A caught ring stays in the ferryman's clasp as we withdraw.
                carrier=-1;ring=null
            }
        }
        if(puller<0)return false
        val h=hands.firstOrNull{it.side==puller}
        if(h==null){slack();return false}
        val delta=h.pin-grip
        if(!shut[puller]){
            val ok=if(k==Beat.MOOR)stable&&tension>.84f&&delta.z>.31f else fold>.82f&&delta.z<-.45f
            slack();return ok
        }
        if(k==Beat.MOOR){
            val f=(delta.z/.442f).coerceIn(0f,1f)
            if(!stable||abs(delta.x-.15f*f)>.235f||abs(delta.y-.116f*f)>.213f||delta.z !in -.13f.. .71f)slack()
            else {tension=f;knot=h.pin}
        }else{
            // Follow the arc of the sewn edge. A flat drag across the plate cannot lift it.
            val p=hem(0f)+delta-seamPivot
            val a=((atan2(p.y,p.z)-.0845f)/2.01f).coerceIn(0f,1f)
            if(abs(p.x)>.22f||hypot(p.y,p.z) !in .32f.. .85f||p.y<-.09f||a-fold>.34f)slack()
            else fold=a
        }
        return false
    }
}
