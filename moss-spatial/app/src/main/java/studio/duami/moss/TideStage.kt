package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

internal class TideStage(private val models:Map<String,Entity>,private val seeds:List<Entity>,
    private val lights:List<Entity>,private val shadow:Entity,private val flecks:List<Entity>){
    companion object{
        val props=setOf("docket","chop","waxmark","lagoon","spindrift","pip","laneBoat","treeBoat","schoolCargo","pearL","pearR","seedNest","cradle","lastLeaf")
    }
    private fun obj(n:String)=models.getValue(n)
    private fun smooth(v:Float):Float{val x=v.coerceIn(0f,1f);return x*x*(3-2*x)}
    private var last:Beat?=null
    private var sun=0f
    private var tide=0f
    private var pivot=chopHome
    private var destination=0f
    private var parting=0f
    private val halves=Array(2){pearGrip(it)}
    fun draw(d:Desk,t:Float,age:Float,dt:Float){
        val k=d.beat
        if(k!=last){
            if(!k.finale&&(last==null||last!!.finale)){
                for(n in props+listOf("quay","lowSun"))obj(n).enabled=false
                for(e in seeds+lights+shadow+flecks)e.enabled=false
            }
            if(k==Beat.SHORE){tide=0f;sun=0f}
            if(k==Beat.DROP)pivot=seedHome
            if(k==Beat.STAMP)pivot=chopHome
            if(k==Beat.ISLAND||k==Beat.LANE){
                destination=0f;parting=0f
                for(i in 0..1)halves[i]=pearGrip(i)
                for(n in listOf("dream","awake","smile"))obj(n).enabled=false
            }
            last=k
        }
        if(!k.finale)return
        val c=d.council
        val token=d.token
        val final=k>=Beat.ISLAND
        val split=k>=Beat.DIVIDE
        if(split)parting=min(1f,parting+dt*.68f)
        val away=smooth(parting)
        val out=if(k==Beat.SHORE)smooth((age-2.62f)/1.84f)else 1f
        val f=1-exp(-dt*11)
        sun+=((if(final)1f else .27f)-sun)*(1-exp(-dt*.61f))
        tide+=((if(k>=Beat.BIDS)1f else 0f)-tide)*(1-exp(-dt*2.8f))
        if(k>=Beat.DEBTS)destination=min(1f,destination+dt*.47f)
        else if(final)destination=smooth((age-.77f)/3.35f)
        val travel=smooth(destination)
        obj("quay").enabled=out>0f
        obj("quay").at(V(y=-3.55f*(1-out)))
        obj("lowSun").enabled=out>0f
        obj("lowSun").at(V(-6.34f+sun*.19f,3.81f-1.43f*sun-4*(1-out),-6.42f),s=1.38f)
        for((i,e) in flecks.withIndex()){
            e.enabled=out>.1f
            e.at(V(4.9f-((.43f*t+i*1.42f)%9.8f),.13f+(i%8)*.46f+.13f*sin(i+t),-.69f-i%5),
                ry(t+i)*rx(i+2*t),.56f+.31f*sun)
        }
        for(n in props)obj(n).enabled=false
        for(e in seeds+lights+shadow)e.enabled=false
        val book=V(y=-.84f*(1-out)-.86f*tide,z=-.14f*tide)
        obj("docket").enabled=out>.01f&&tide<.97f
        obj("docket").at(book)
        obj("waxmark").enabled=k in Beat.SEALED..Beat.VOICES||k==Beat.STAMP&&token.ready
        obj("waxmark").at(book)
        if(k in Beat.SWAP..Beat.SEALED){
            val p=token.item()
            val b=if(k==Beat.SEALED)stampSpot+(chopHome-stampSpot)*smooth((age-.16f)/.67f)+V(y=.41f*sin(HALF_TURN*smooth(age/.83f))) else chopHome
            pivot=p?:pivot+(b-pivot)*f
            obj("chop").enabled=true
            val press=if(k==Beat.STAMP)token.pressure else 0f
            obj("chop").at(pivot-V(y=.009f*press),ry(.17f*(pivot.x-.1f)*(1-press)))
            shadow.enabled=true
            val height=max(0f,pivot.y-stampSpot.y)
            val contact=.26f/(1f+.95f*height)
            shadow.at(V(pivot.x+height*.35f,.224f,pivot.z+.071f*height),s=contact,sy=1f,sz=contact*.78f)
            lights[0].enabled=k==Beat.STAMP
            lights[0].at(stampSpot-V(y=.24f),s=if(token.aligned).46f-.22f*press else .281f+.05f*sin(t*5))
            if(k in Beat.SIGNED..Beat.VOICES)for((i,e) in seeds.withIndex()){
                // A seed marks a public signature only after all four hands open.
                e.enabled=c.signed(i)
                val a=if(k==Beat.SIGNED)smooth((age-.12f*i)/.46f)else 1f
                e.at(V(-.75f+i*.5f,.273f+.17f*sin(HALF_TURN*a),.44f-.76f*(1-a)),s=.48f*a+.01f)
            }
        }
        if(k<Beat.BIDS)return
        val base=V(y=-.79f*(1-tide))
        obj("seedNest").enabled=k<=Beat.DROP
        obj("seedNest").at(base)
        obj("lagoon").enabled=true;obj("lagoon").at(base)
        obj("spindrift").enabled=true;obj("spindrift").at(base+V(.127f*sin(t),.008f*sin(2*t),.025f*cos(t)))
        val ships=Array(2){i->
            val s=if(i==0)-1f else 1f
            val win=c.orchard==(i==1)
            val p=base+V(s*(.686f+travel*(if(win)-.59f else .29f)),.158f+.015f*sin(t*2.16f+i*2)+
                travel*(if(win).045f else -1.24f),-.183f-travel*.016f)
            val ship=obj(if(i==0)"laneBoat" else "treeBoat")
            ship.enabled=away<1f&&(win||travel<=.97f)
            ship.at(p+V(.32f*away,-.34f*away,-.61f*away),rz(.023f*sin(t*2+i)+if(win)0f else travel*.42f*s),
                (if(win)1+.134f*travel else 1f)*(1f-.91f*away))
            lights[i].enabled=if(final)win&&!split else k==Beat.DROP&&i==(if(c.orchardPick)1 else 0)
            lights[i].at(p+V(y=.146f,z=.29f),s=.59f+.071f*sin(t*3)+if(token.ready).31f else 0f,sy=1f,sz=.42f)
            p
        }
        obj("schoolCargo").enabled=k==Beat.SCHOOL&&c.deed(3)
        obj("schoolCargo").at(V(.892f,.173f,-.41f+smooth(age/2)*.76f),ry(.15f))
        obj("cradle").enabled=k==Beat.WRIST
        obj("cradle").at(V(.84f,.173f,.38f),rz(if(c.deed(0)).043f*sin(4.1f*t) else .125f))
        if(k==Beat.LETTEREND&&c.deed(1)){
            obj("letters").enabled=true
            obj("letters").at(V(-.91f,.18f,-.47f+smooth(age/1.58f)*.87f),ry(.24f),1.47f)
        }
        if(k==Beat.SONGEND){
            obj("letters").enabled=false
            obj("lastLeaf").enabled=true
            obj("lastLeaf").at(V(-.876f,.29f+if(c.song).294f*(1-smooth(age/2.2f)) else 0f,.331f),
                rx(-.65f)*rz(if(c.song)sin(t*2)*.32f else .73f),if(c.song)1f else .51f)
        }
        if(k in Beat.BIDS..Beat.DROP){
            pivot=token.item()?:pivot+(seedHome-pivot)*f
            obj("pip").enabled=true;obj("pip").at(pivot+base)
            shadow.enabled=true
            val h=max(0f,pivot.y-seedHome.y)
            shadow.at(V(pivot.x+.27f*h,.197f,pivot.z+.05f*h),s=.146f/(1+h),sy=1f,sz=.085f/(1+h))
        }
        if(k==Beat.COUNT){
            val p=deckSpot(c.orchardPick)+V(y=-.124f*smooth(age/.235f))
            obj("pip").enabled=true;obj("pip").at(p)
        }
        if(final&&!split)for((i,e) in seeds.withIndex()){
            e.enabled=travel<.84f
            val a=if(k>=Beat.DEBTS)1f else smooth((age-.23f*i)/.44f)
            val p=ships[c.vote(i)]+V((i-1.5f)*.182f,.34f,.35f)
            e.at(seedHome+(p-seedHome)*a+V(y=.41f*sin(a*HALF_TURN)),s=.74f)
        }
        if(split){
            val face=V(1.29f,-1.43f+2.56f*away+.056f*sin(t),-5.86f)
            val tilt=ry(-.14f)*rx(-.13f+.07f*away)*rz(.034f*sin(1.4f*t))
            val scale=.79f
            val voice=sisterVoice(k,age)
            for(n in listOf("dream","awake","smile"))obj(n).enabled=true
            obj("dream").at(face,tilt,scale)
            obj("awake").at(face,tilt,scale,scale*(1f-.94f*abs(sin(.86f*t)).pow(218)),scale)
            obj("smile").at(face+tilt*V(0f,-.616f-.036f*voice,.665f)*scale,tilt,scale,scale*(1+voice*1.72f),scale)
        }
        if(split)for(i in 0..1){
            val s=if(i==0)-1f else 1f
            val rest=pearGrip(i)+V(s*.321f,.29f)*if(k==Beat.BITE)1f else 0f
            halves[i]=token.item(i)?:halves[i]+(rest-halves[i])*f
        }
        if(split)for(i in 0..1){
            val s=if(i==0)-1f else 1f
            val bite=if(k==Beat.BITE)smooth(age/1.44f)else 0f
            val half=obj(if(i==0)"pearL" else "pearR")
            half.enabled=true
            // Moving both hands together must not turn one cut face out.
            val open=smooth(((halves[1].x-halves[0].x)-.731f)/.59f)
            val q=rx(-.59f*open)*ry(s*1.16f*open)*rz(-s*.195f*open)
            val ratio=if(i==1)1+.16f*bite else 1-.16f*bite
            half.at(halves[i]+V(y=if(i==1).21f*bite else -.17f*bite)-q*V(s*.358f,.193f,.123f)*ratio,q,ratio)
            lights[i].enabled=true;lights[i].at(V(halves[i].x,.193f,.146f),s=.41f)
        }
    }
}
