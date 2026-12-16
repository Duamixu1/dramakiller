package studio.duami.moss

import org.junit.Assert.*
import org.junit.Test
import kotlin.math.abs

class WitnessFaceTest {
    @Test fun liaoLooksUpAtTheFerrymanAfterTheLedgerPasses(){
        val liao=Acting(2)
        val ferryman=Acting(3)
        repeat(166){
            for(actor in listOf(liao,ferryman))actor.tick(Beat.OFFER,it/60f,it/60f,1f/60f,null)
        }
        assertTrue(liao.yaw>.8f && ferryman.yaw<-.75f)
        assertTrue(WitnessFace(2).headPitch(liao.pitch)<0f)
        assertTrue(WitnessFace(3).headPitch(.4f)<.08f)
    }

    @Test fun ferrymanLooksAlongTheSameLineUnderBothLids(){
        val face=WitnessFace(3)
        val a=Acting(3)
        for(lid in listOf(.01f,.5f,1f,1.25f))for(gaze in listOf(-1f,0f,1f)){
            a.lid=lid
            a.gaze=gaze
            a.down=.35f*gaze
            val p=face.pose(a,Beat.ALONE,1f,0f)
            val offsets=listOf(p.eye to p.white!!,p.otherEye to p.otherWhite!!).map{(eye,white)->
                white.q.inv()*(eye.at-white.at)
            }
            assertEquals(offsets[0].x,offsets[1].x,.0001f)
            assertEquals(offsets[0].y,offsets[1].y,.0001f)
            for(delta in offsets){
                assertTrue(delta.z>0f&&abs(delta.x)<.055f)
                assertTrue(delta.y<0f&&delta.y>-.04f*p.eye.scale.y)
            }
        }
    }

    @Test fun liaoRaisesOneBrowBeforeMakingHerOffer(){
        val face=WitnessFace(2)
        val actor=Acting(2)
        val check=face.pose(actor,Beat.INVITE,0f,0f)
        val settle=face.pose(actor,Beat.INVITE,1.5f,0f)
        assertTrue(check.otherBrow.at.y>settle.otherBrow.at.y+.012f)
        assertTrue(check.brow.at.y<settle.brow.at.y)
        assertEquals(check.mouth.at,settle.mouth.at)
    }

    @Test fun lidsAndGazeStayAttachedToTheirOwnPlanes(){
        for(id in 2..3){
            val face=WitnessFace(id)
            val a=Acting(id)
            for(direction in listOf(-1f,1f))for(lid in listOf(0f,1.24f)){
                a.down=.35f*direction
                // Compare at the same elevation. The carved pupil is tilted on the cheek.
                a.gaze=0f
                val neutral=face.pose(a,Beat.OFFER,0f,0f)
                a.gaze=direction
                a.lid=lid
                a.lift=-direction
                val pose=face.pose(a,Beat.CUT,.16f,1f)
                assertEquals(id==2,pose.leaf!=null)
                assertEquals(id==3,pose.white!=null&&pose.otherWhite!=null)
                for((start,current) in listOf(neutral.eye to pose.eye,neutral.otherEye to pose.otherEye)){
                    val delta=start.q.inv()*(current.at-start.at)
                    assertTrue(delta.x*direction>.02f&&abs(delta.z)<.006f)
                    assertTrue(current.scale.y>0f)
                }
                pose.white?.let{assertEquals(it.scale.y,pose.eye.scale.y,0f)}
                pose.otherWhite?.let{assertEquals(it.scale.y,pose.otherEye.scale.y,0f)}
            }
        }
    }

    @Test fun speechOpensAtCenterAndAWhisperStaysQuiet(){
        fun pose(id:Int,k:Beat):WitnessFace.Pose{
            val a=Acting(id)
            repeat(50){a.tick(k,it/60f,it/60f,1f/60f,null,recorded=1f)}
            return WitnessFace(id).pose(a,k,.82f,0f)
        }
        val whisper=pose(2,Beat.INVITE)
        val publicLine=pose(2,Beat.CAUGHT)
        assertTrue(whisper.mouth.scale.y<publicLine.mouth.scale.y)
        assertEquals(whisper.mouth.at,publicLine.mouth.at)
        assertEquals(whisper.mouth.q,publicLine.mouth.q)
        val listening=pose(3,Beat.INVITE)
        val speaking=pose(3,Beat.ALONE)
        assertEquals(listening.mouth.at,speaking.mouth.at)
        assertTrue(speaking.mouth.scale.y>listening.mouth.scale.y*2)
        assertEquals(listening.mouth.q,speaking.mouth.q)
    }
}
