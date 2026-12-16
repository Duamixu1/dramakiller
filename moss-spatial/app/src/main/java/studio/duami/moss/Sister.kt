package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

// The two sets share the same puppet. Eye motion stays in the tangent
// plane of each cheek, so a blink never translates a feature to the chin.
internal class Sister(models:Map<String,Entity>,copy:(String)->Entity){
    private val head=models.getValue("dream")
    private val mantle=models.getValue("ridge")
    private val mouth=models.getValue("smile")
    private val bell=models.getValue("charm4")
    private val eyes=listOf(models.getValue("awake"),copy("awake"))
    private val lids=listOf(models.getValue("lashes"),copy("lashes"))
    private val brows=listOf(models.getValue("arch4"),copy("arch4"))
    private val vowel=models.getValue("vowel4")
    private val palm=models.getValue("hand4")
    private val sleeve=models.getValue("sleeve4")
    private val parts=eyes+lids+brows+listOf(head,mantle,mouth,bell,vowel,palm,sleeve)
    private var visible=true
    private var speech=0f
    private var reach=0f
    private var wrist=Carving(V(),Q())

    fun draw(k:Beat,t:Float,age:Float,dt:Float,deep:Boolean,wake:Float,arrival:Float,
             recorded:Float?,fruit:V?):Carving?{
        if(visible!=(deep||k>=Beat.DIVIDE)){
            visible=deep||k>=Beat.DIVIDE
            parts.forEach{it.enabled=visible}
            speech=0f
            reach=0f
        }
        if(!visible)return null
        speech+=((recorded?:sisterVoice(k,age))-speech)*(1-exp(-dt*29f))
        val a=SisterMotion(k,t,age,wake,arrival,speech,fruit)
        val scale=a.scale
        mantle.at(a.anchor+V(y=.106f+.009f*sin(t*1.32f)),ry(a.yaw*.31f),scale)
        head.at(a.base,a.q,scale)
        bell.at(a.offset(V(1.408f,-.384f,.49f)),a.q*rz(a.bellAngle),scale)
        for(i in 0..1){
            val s=2f*i-1f
            val f=a.lid(i)
            val plane=ry(s*.33f)
            val pin=V(s*.558f,0f,1.066f)
            val gaze=plane*V(.16f*a.look-.018f,-.035f+.017f*a.open-a.down,.015f)
            val axis=a.q*plane
            eyes[i].enabled=f>.19f
            eyes[i].at(a.offset(pin+gaze),axis,scale,scale*max(f,.08f),scale)
            lids[i].enabled=f<=.19f
            lids[i].at(a.offset(pin),axis,scale)
            brows[i].at(a.offset(pin+V(y=a.brow(s),z=.004f)),axis*rz(-s*(.167f-.13f*a.open)+.58f*a.look),scale)
        }
        val lips=a.q*rx(.27f)
        mouth.at(a.mouth,lips,scale*(.86f+.18f*a.smile),scale*(.32f+a.smile),scale)
        vowel.enabled=a.aperture>.09f
        vowel.at(a.mouth+lips*V(0f,-.013f,.013f),lips,scale,scale*max(.07f,a.aperture),scale)
        // If the next question arrives mid-gesture, lower the wrist first.
        val target=a.hand
        if(target!=null){
            wrist=target
            reach=1f
        }else reach=max(0f,reach-dt*3.7f)
        palm.enabled=reach>0f
        sleeve.enabled=reach>0f
        if(reach>0f){
            val elbow=a.anchor+V(1.24f,-1.86f,1.09f)
            val at=elbow+(wrist.at-elbow)*reach
            palm.at(at,wrist.q)
            val v=at+wrist.q*V(.42f,-.33f,-.108f)-elbow
            val axis=Q(v.z,0f,-v.x,v.length()+v.y).unit()
            sleeve.at(elbow,axis,1f,v.length(),1f)
        }
        return if(k==Beat.BITE)target else null
    }
}
