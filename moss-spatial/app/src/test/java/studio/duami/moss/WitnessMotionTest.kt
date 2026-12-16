package studio.duami.moss

import kotlin.math.*
import org.junit.Assert.*
import org.junit.Test

class WitnessMotionTest{
    private fun pose(id:Int,k:Beat,seconds:Float,hz:Int=60):WitnessMotion.Pose{
        val a=Acting(id)
        val rig=WitnessMotion(id)
        val dt=1f/hz
        var p=rig.step(a,k,0f,0f)
        for(i in 0..(seconds*hz).roundToInt()){
            a.tick(k,i*dt,i*dt,dt,null)
            p=rig.step(a,k,i*dt,dt)
        }
        return p
    }
    private fun bend(p:WitnessMotion.Pose,index:Int):Float{
        val dir=(p.palm.q.inv()*p.digits[index].q)*V(z=1f)
        return asin(-dir.y)
    }

    @Test fun wristAndFingersStayOnTheirPins(){
        for(id in 2..3)for(k in listOf(Beat.INVITE,Beat.CUT,Beat.HELP,Beat.ALONE,Beat.DISTANCE)){
            val p=pose(id,k,if(k==Beat.CUT).42f else 1.7f)
            val wrist=if(id==2)V(-.19f,-.024f,.213f) else V(.338f,.551f,.283f)
            assertTrue((p.arm.inv()*p.palm.at-wrist).length()<.0001f)
            assertEquals(4,p.digits.size)
            for((i,joint) in p.digits.withIndex()){
                val local=p.palm.q.inv()*(joint.at-p.palm.at)
                val anchor=V((i-1.5f)*.052f,.002f,.09f)*(if(id==2).74f else 1.13f)
                assertTrue((local-anchor).length()<.0001f)
            }
        }
    }
    @Test fun liaoWaitsWithAnOpenHandOnlyWhenTrusted(){
        for(hz in listOf(30,72,90))for(t in listOf(1.8f,8f)){
            val open=pose(2,Beat.FAITH,t,hz)
            val closed=pose(2,Beat.DISTANCE,t,hz)
            assertTrue(bend(open,3)<.09f)
            assertTrue(bend(closed,3)>.9f)
            assertTrue(open.head.at.z>closed.head.at.z)
        }
    }
    @Test fun ferrymanTapsTwiceThenWaits(){
        val bends=listOf(1.53f,1.82f,2.1f,2.4f,2.75f).map{bend(pose(3,Beat.CRADLE,it),0)}
        assertTrue(bends[1]>bends[0]+.3f && bends[1]>bends[2]+.3f)
        assertTrue(bends[3]>bends[2]+.3f && bends[3]>bends[4]+.3f)
    }
    @Test fun atTheBellLiaoOpensFirstAndTheFerrymanRemembersWhoHeldIt(){
        for(hz in listOf(30,72,90)){
            assertTrue(bend(pose(2,Beat.RING,.98f,hz),3)>.85f)
            assertTrue(bend(pose(2,Beat.HELLO,1.04f,hz),3)<.15f)
            for(braced in listOf(true,false)){
                val actor=Acting(3)
                val rig=WitnessMotion(3)
                val d=Desk(Beat.RING,if(braced)262144 else 0)
                val dt=1f/hz
                fun frame(k:Beat,i:Int):Float{
                    actor.tick(k,i*dt,i*dt,dt,null,d=d)
                    return bend(rig.step(actor,k,i*dt,dt,d),3)
                }
                for(i in 0..3*hz)frame(Beat.RING,i)
                for(i in 0..2*hz){
                    val curl=frame(Beat.HELLO,i)
                    if(i==hz*2/3)assertEquals(braced,curl<.5f)
                    if(i==hz*2)assertTrue(curl<.28f)
                }
            }
        }
    }
    @Test fun openWristClearsTheWaterAndClosedPalmClearsBeard(){
        for(time in listOf(.87f,1.85f,3.64f)){
            val hold=pose(3,Beat.ALONE,time)
            val open=pose(3,Beat.HELP,time)
            assertTrue(open.palm.at.y>.51f)
            assertTrue(hold.palm.at.z>.32f)
            assertTrue(open.palm.at.x<hold.palm.at.x-.15f)
            assertTrue(bend(open,2)<bend(hold,2)-.4f)
        }
    }
    @Test fun bystandersCannotReadAPrivatePromiseFromTheFerryman(){
        for(i in 1..9)assertEquals(pose(3,Beat.FAITH,i*.37f),pose(3,Beat.DISTANCE,i*.37f))
    }
    @Test fun leafStaysInsideThePinchAndNeverBecomesAnEvidencePiece(){
        for(k in listOf(Beat.SEED,Beat.SILENT,Beat.MOOR,Beat.DISTANCE)){
            val p=pose(2,k,1.55f)
            val local=p.palm.q.inv()*(p.sprig!!.at-p.palm.at)
            assertTrue((local-V(-.085f,-.009f,.116f)).length()<.0001f)
        }
        assertNull(pose(2,Beat.JOIN,1f).sprig)
        assertNull(pose(3,Beat.SEED,2f).sprig)
        assertNull(pose(2,Beat.DESCEND,1f).sprig)
    }
    @Test fun fatherChecksChildBeforeLookingUpForAnAnswer(){
        val lowered=pose(3,Beat.CRADLE,2.1f).head.q*V(z=1f)
        val raised=pose(3,Beat.CRADLE,5.7f).head.q*V(z=1f)
        assertTrue(lowered.y<raised.y-.24f)
        assertTrue(abs(lowered.x)<.12f)
    }
}
