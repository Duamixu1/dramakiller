package studio.duami.moss

import kotlin.math.*

private fun ramp(x:Float):Float{
    val u=x.coerceIn(0f,1f)
    return u*u*(3-2*u)
}

// Line-relative timings. Positions of the face, cuff and pear are in stage
// space so the lip contact survives recentering and different head poses.
internal class SisterMotion(val k:Beat,private val t:Float,val age:Float,wake:Float,arrival:Float,
                            val voice:Float,fruit:V?){
    private fun beat(key:Beat,start:Float,top:Float,hold:Float,end:Float)=
        if(k!=key)0f else ramp((age-start)/(top-start))*(1-ramp((age-hold)/(end-hold)))
    private val shore=k>=Beat.DIVIDE
    private val stir=beat(Beat.RING,.71f,1.12f,1.21f,1.76f)
    private val peek=beat(Beat.RING,1.02f,1.32f,1.43f,1.57f)
    private val seek=beat(Beat.RING,1.62f,2.13f,2.27f,3.37f)
    private val recognise=beat(Beat.HELLO,0f,.37f,.61f,1.33f)
    private val blinkName=beat(Beat.HELLO,.56f,.65f,.72f,.87f)
    private val height=beat(Beat.HELLO,.84f,1.84f,2.29f,2.99f)
    private val ask=beat(Beat.DIVIDE,2.72f,3.27f,3.82f,4.63f)
    private val eyePear=beat(Beat.BITE,0f,.22f,.5f,.98f)
    val bite=beat(Beat.BITE,.66f,.886f,.97f,1.26f)
    private val chew=beat(Beat.BITE,.92f,1.067f,1.14f,1.42f)
    private val tease=beat(Beat.BITE,1.78f,2.37f,2.59f,3.32f)
    private val wink=beat(Beat.BITE,2.28f,2.39f,2.56f,2.71f)
    val open=if(shore)1f else wake
    private val watch=if(k==Beat.DIVIDE)max(ask,if(fruit!=null)1f else 0f) else 0f
    private val glance=when(k){
        Beat.MAIL,Beat.MISSING->-.23f
        Beat.GIRL->.22f
        Beat.SONG->-.26f
        else->0f
    }
    val look=glance*ramp(age/.55f)*(1-ramp((age-2.48f)/.74f))-.246f*seek+
        .11f*recognise+.23f*height+.16f*eyePear+.22f*watch*(fruit?.x?:0f)
    private val breath=.026f*sin(t*1.32f)
    val scale=if(shore).85f else .87f
    val anchor=if(shore)V(.918f,-1.84f+3.22f*arrival,-5.81f) else
        V(1.275f,1.275f+.16f*open,-6.31f+.48f*open)
    private val cant=-.19f+.098f*open+.022f*sin(t*.86f)-.117f*stir+.195f*seek-
        .19f*recognise+.13f*height+.143f*bite-.176f*tease
    val yaw=(if(shore)-.246f else -.32f)+.76f*look+.027f*sin(t*.68f)
    private val pitch=-.14f+.159f*(1-open)+.036f*voice+.102f*stir-.095f*seek+
        .093f*recognise-.107f*height+.185f*watch+.21f*eyePear+.19f*bite-.091f*chew
    val q=ry(yaw)*rx(pitch)*rz(cant)
    val base=anchor+V(.074f*height,breath+.081f*seek-.126f*bite+.046f*chew,
        .23f*recognise+.14f*height+.182f*bite)
    fun offset(p:V)=base+q*p*scale
    val mouth=offset(V(.004f,-.622f-.027f*voice+.019f*chew,1.115f))
    val smile=open*(.81f+.48f*height+.89f*tease+.45f*chew-.52f*seek-.49f*recognise)
    val aperture=max(voice,.82f*bite+.29f*seek)
    val bellAngle:Float get(){
        val lag=if(k==Beat.RING)max(0f,age-.78f) else 0f
        return -cant+.062f*sin(3.1f*t)+.29f*look+.58f*sin(9*lag)*exp(-1.65f*lag)+.24f*(bite-chew)
    }
    private val idleBlink=if(k==Beat.RING||k==Beat.HELLO&&age<3f||k==Beat.BITE&&age<3.34f)0f
        else abs(sin(t*.793f)).pow(203f)
    val down=.056f*watch+.057f*eyePear-.034f*height
    fun lid(i:Int):Float{
        val first=if(k==Beat.RING)ramp((age-1.63f-.128f*i)/.71f)+peek*(.52f-.22f*i)
            else open
        return first*(1-maxOf(idleBlink,blinkName,bite,if(i==1)wink else 0f))*
            (1+.17f*recognise-.2f*height-.24f*chew)
    }
    fun brow(side:Float)=.208f+.061f*open+.031f*side*open+.028f*voice-.066f*bite+
        .061f*peek+.077f*seek+.081f*recognise*(1-side)-.059f*tease*side

    // The wrist is below the collar between gestures. The large half sits
    // on the palm until the head and wrist meet on the pause after “归我”.
    val hand:Carving? get(){
        val resting=anchor+V(1.05f,-2.26f,1.4f)
        if(k==Beat.HELLO&&height>0f){
            val target=offset(V(1.13f,.264f,1.38f))
            return Carving(resting+(target-resting)*height,rz(-.56f*(1-height))*ry(-.29f)*rx(.25f))
        }
        if(!shore)return null
        val request=anchor+V(.49f,-.89f+.047f*sin(age*2f),1.84f)
        if(k==Beat.DIVIDE){
            val lift=ramp((age-2.41f)/.89f)
            return Carving(resting+(request-resting)*lift,rz(-.49f*(1-lift)))
        }
        val raise=ramp((age-.49f)/.39f)
        val lower=ramp((age-.977f)/.49f)
        val contact=mouth+V(.164f,-.069f,.306f)
        val keep=anchor+V(.63f,-.68f+.127f*tease+.025f*sin(age*1.84f),1.59f)
        return Carving(request+(contact-request)*raise+(keep-contact)*lower,
            rz(-.59f*(raise-lower)+.17f*tease)*rx(-.14f*(raise-lower)))
    }
}

// Convert the moving wrist back to book coordinates only after the split.
// The left half stays by the player. No second fruit appears in the set.
internal fun passPear(age:Float,from:Carving,hand:Carving,base:V,tilt:Q,ratio:Float):Carving{
    val f=ramp((age-.095f)/.53f)
    val dest=tilt.inv()*(hand.at-base)*(1f/ratio)
    val arc=tilt.inv()*V(.19f,.47f,0f)*sin(f*HALF_TURN)
    val size=1+(1/ratio-1)*f
    val turn=1.17f-.31f*ramp((age-1f)/.52f)
    return Carving(from.at+(dest-from.at)*f+arc,from.q.mix(tilt.inv()*hand.q*ry(turn),f),V(size,size,size))
}
