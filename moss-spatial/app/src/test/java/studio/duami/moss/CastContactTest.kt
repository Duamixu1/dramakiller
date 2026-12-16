package studio.duami.moss

import kotlin.math.*
import org.junit.Assert.*
import org.junit.Test

class CastContactTest {
    @Test fun fingersFollowTheBoardAndTheLastFreeSeam(){
        for(rate in listOf(20,30,60,90))for(k in listOf(Beat.OPEN,Beat.PEEL)){
            val d=Desk(k)
            val path=Motion(k)
            var samples=0
            while(!path.finished){
                val hands=path.next(1f/rate)
                d.sample(path.stamp,hands)
                val at=d.heldPoint(1)?:continue
                assertNull(d.heldPoint(0))
                val axis=when(k){
                    Beat.OPEN->{
                        val local=rz((1-d.turn)*HALF_TURN)*(at-V(y=.179f))
                        assertEquals(-1.13f,local.x,.001f)
                        assertEquals(-.082f,local.y,.001f)
                        rz(d.turn*HALF_TURN)
                    }
                    else->{
                        var p=V(.191f,.198f,.31f)
                        for(j in 0..6)p+=rz(d.curl.angle(j))*V(.583f/8)
                        assertTrue((p-at).length()<.001f)
                        rz(d.curl.angle(6))
                    }
                }
                val normal=axis*V(y=1f)
                val edge=EdgeGrip(at,normal)
                for((joint,sign) in listOf(edge.thumbJoint to -1f,edge.indexJoint to 1f)){
                    val local=axis.inv()*(joint-at)
                    assertTrue(local.x>.19f&&local.y*sign>.12f)
                }
                assertTrue(edge.wrist.z-at.z>.62f)
                samples++
            }
            assertTrue(samples>rate)
            assertNull(d.heldPoint(1))
        }
    }

    @Test fun sideOfThePinchStaysConsistentDuringThePress(){
        for(k in listOf(Beat.STAMP,Beat.DROP)){
            val path=Motion(k)
            val axis=if(k==Beat.STAMP)stampAxis else seedAxis
            while(!path.finished){
                val h=path.next(1/60f).firstOrNull()?:continue
                val span=h.index-h.thumb
                assertTrue(span.cross(axis).length()<.001f)
                assertTrue(abs(span.x)<.02f)
            }
        }
        assertEquals(.009f,stampKnob(stampSpot,0f).y-stampKnob(stampSpot,1f).y,.0001f)
    }

    @Test fun grandmotherKeepsHerMouthAboveTheLiningDuringSpeech(){
        val huai=HuaiFace()
        for(k in listOf(Beat.HIDE,Beat.GRANNY,Beat.DENY,Beat.TOLD,Beat.SCAR,Beat.TRUST)){
            val a=Acting(1)
            for(i in 0..235){
                val t=i/60f
                a.tick(k,t,t,1/60f,null,recorded=.95f)
                val neck=huai.neck(a,.045f*a.speech,0f,0f)
                val lip=neck.at+neck.q*huai.pose(a,k,t).lip.at
                assertTrue("$k at $t",1.159f+lip.y>.914f)
            }
        }
    }

    @Test fun speakersAndListenersMeetThenBreakEyeContact(){
        for(rate in listOf(30,72,90)){
            fun yaw(id:Int,k:Beat,t:Float):Float{
                val a=Acting(id)
                for(i in 0..(rate*t).toInt())a.tick(k,i.toFloat()/rate,i.toFloat()/rate,1f/rate,null)
                return a.yaw
            }
            assertTrue(yaw(2,Beat.REBUT,.61f)>.79f)
            assertTrue(yaw(3,Beat.REBUT,.61f)<-.88f)
            assertTrue(yaw(2,Beat.REBUT,1.67f)<.33f)
            assertTrue(yaw(1,Beat.SCOLD,1.21f)>.79f)
            assertTrue(yaw(2,Beat.SILENT,1.54f)>.7f)
            assertTrue(yaw(2,Beat.SONG,1.1f)>.79f)
            assertTrue(yaw(2,Beat.MAIL,1.6f)<-.7f)
            assertTrue(yaw(3,Beat.GIRL,1.6f)<-.84f)
        }
    }
}
