package studio.duami.moss

import com.pico.spatial.core.ecs.Entity
import kotlin.math.*

internal class PoolStage(
    private val models:Map<String,Entity>,private val watch:Entity,
    private val glow:Entity,private val cast:Entity,private val moon:Entity,
    private val lantern:Entity,private val spill:Entity
){
    companion object{
        val props=setOf("silk","silhouette","lamp","chest","clasp","tassel","seal","slip")
        private val daylight=listOf("harbour","boat","water","sparkle","dapple")
    }
    private var last:Beat?=null
    private var x=0f
    private var velocity=0f
    private var swing=0f
    private var entrance=0f
    private var settling=false
    private fun obj(name:String)=models.getValue(name)
    fun draw(d:Desk,t:Float,age:Float,dt:Float,dawn:Boolean){
        val k=if(dawn)Beat.CLOCK else d.beat
        if(k!=last){
            val sameSet=last?.pool==k.pool&&last?.screen==k.screen
            settling=last==Beat.LOCK&&k==Beat.TRUST||last==Beat.WAX&&k==Beat.SLIP
            if(!sameSet)entrance=1f
            last=k
            watch.enabled=k.pool
            for(name in daylight)obj(name).enabled=!k.pool
            obj("night").enabled=k.pool
            obj("ripples").enabled=k.pool
            moon.enabled=k.pool
            lantern.enabled=k.pool
            spill.enabled=k.pool
            for(name in props)obj(name).enabled=k.screen==(name=="silk"||name=="silhouette"||name=="lamp")
            if(!sameSet||k.physical){x=0f;velocity=0f;swing=0f}
        }
        if(!k.pool)return
        obj("ripples").at(V(.15f*sin(t*.82f),.007f*sin(1.3f*t),.062f*cos(t)))
        moon.at(V(6.88f,1.95f,-7.72f),rx(HALF_TURN*.5f),2.21f+.06f*sin(t))
        val warmth=.91f+.041f*sin(4.3f*t)+.026f*sin(11.5f*t)
        lantern.at(V(-2.063f,.876f,1.12f),rx(HALF_TURN*.5f),warmth*.81f)
        spill.at(V(-1.94f,.013f,1.04f+.045f*sin(t)),s=1.32f*warmth,sy=1f,sz=warmth*1.18f)
        entrance*=exp(-dt*8)
        val exit=if(dawn)age*age else 0f
        watch.at(V(0f,-.17f*entrance-.31f*exit,-.15f*entrance-.52f*exit),rx(.15f*entrance+.18f*exit))
        val target=when{
            d.holding->d.progress
            k==Beat.WITNESS||k>=Beat.NAME->1f
            else->0f
        }
        val old=x
        x+=(target-x)*(if(d.holding)1f else 1-exp(-dt*10))
        velocity+=(x-old)*2.3f
        velocity=(velocity-swing*dt*42)*exp(-dt*5)
        swing=(swing+dt*velocity).coerceIn(-.32f,.32f)
        if(k.screen){
            val lamp=watchPoint(Beat.SIGHT,x)!!
            val pull=((x-.13f)/.76f).coerceIn(0f,1f)
            val u=pull*pull*(3-2*pull)
            obj("silk").at(V(y=.156f))
            obj("lamp").at(lamp,ry(.035f*sin(2*t)-swing))
            obj("silhouette").at(V(.205f-.082f*u,.283f,.354f-.523f*u),ry(-.064f*u))
            glow.at(V(lamp.x*.79f,.202f,.055f+.04f*sin(2*t)),s=.86f+.03f*sin(5*t),sy=1f,sz=.69f)
            cast.at(V(lamp.x-.041f,.214f,.489f),s=.261f,sy=1f,sz=.21f)
            return
        }
        val lift=if(k==Beat.LOCK)x else 0f
        val settle=if(k==Beat.TRUST&&settling)exp(-age*7) else 0f
        val turn=rx((lift+settle)*.49f)*ry(.24f+swing-.52f*(lift+settle))
        val pin=watchPoint(Beat.LOCK,lift+settle)!!
        val ring=if(k==Beat.LOCK)pin-turn*V(-.138f) else
            V(-.671f,.322f,-.174f)*(1-settle)+(watchPoint(Beat.LOCK,1f)!!-turn*V(-.138f))*settle
        obj("clasp").at(ring,turn)
        obj("tassel").at(ring+turn*V(-.131f,.033f,.015f),
            turn*ry(-.23f-.62f*swing)*rx(.77f*(lift+settle)+.043f*sin(4*t)*lift))
        val peel=if(k==Beat.WAX)x else 0f
        val free=if(k==Beat.SLIP&&settling)exp(-age*6) else 0f
        val seal=if(k<=Beat.WAX)watchPoint(Beat.WAX,peel)!! else
            V(.76f,.235f,-.364f)+V(-.646f,.556f,.304f)*free
        obj("seal").at(seal,rx(.72f*(peel+free))*rz(-.27f*peel))
        val slide=if(k==Beat.SLIP)x else if(k>=Beat.NAME)1f else 0f
        obj("slip").at(watchPoint(Beat.SLIP,slide)!!)
        val focus=when(k){
            Beat.LOCK,Beat.TRUST->ring
            Beat.SLIP->watchPoint(Beat.SLIP,slide)!!
            else->if(k>=Beat.NAME)V(.55f,.205f,.085f) else seal
        }
        glow.at(V(focus.x,.318f,focus.z),s=.48f+.022f*sin(4*t),sy=1f,sz=.37f)
        val p=if(k<=Beat.TRUST)ring else seal
        cast.at(V(p.x-p.y*.097f,.278f,p.z+.048f),s=.32f-.145f*p.y,sy=1f,sz=.201f)
    }
}
