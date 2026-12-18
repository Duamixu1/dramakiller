package studio.duami.moss

import java.io.File
import kotlin.math.abs
import org.junit.Assert.*
import org.junit.Test

class HuaiFaceTest {
    @Test fun gazeAndBlinkStayOnTheTwoCheekPlanes(){
        val face=HuaiFace()
        val a=Acting(1)
        for(direction in listOf(-1f,0f,1f))for(down in listOf(-.35f,.35f)){
            a.gaze=direction
            a.down=down
            a.lid=0f
            a.lift=direction
            val p=face.pose(a,Beat.HIDE,.02f)
            for((i,c) in listOf(p.eye,p.otherEye).withIndex()){
                val origin=if(i==0)V(-.219f,.109f,.332f)else V(.118f,.113f,.307f)
                val local=c.q.inv()*(c.at-origin)
                assertEquals(.007f,local.z,.0001f)
                assertTrue(abs(local.x)<.025f&&abs(local.y)<.02f)
                assertTrue(c.scale.y in .1f.. .16f)
            }
            assertTrue(p.brow.at.y>.23f&&p.otherBrow.at.y>.225f)
        }
    }

    @Test fun existingRecordingsPauseAndTheInterruptedSingerClosesImmediately(){
        val face=HuaiFace()
        val a=Acting(1)
        assertNull(VoiceCurve.read(ByteArray(24)))
        for(beat in listOf(Beat.CHANT,Beat.HIDE,Beat.GIVE)){
            val recording=File("src/main/assets/voice-${beat.name.lowercase()}.wav")
            org.junit.Assume.assumeTrue("Optional local voice recording is absent", recording.isFile)
            val curve=requireNotNull(VoiceCurve.read(recording.readBytes()))
            val levels=(0 until 300).map{curve.at(it/60f)}
            assertTrue(levels.max()>.8f)
            assertEquals(0f,curve.at(20f),0f)
            repeat(12){a.tick(beat,it/60f,it/60f,1f/60,null,recorded=1f)}
            val open=face.pose(a,beat,.1f)
            assertTrue(open.mouth.scale.y>.9f)
            a.tick(Beat.CUT,0f,.21f,1f/60,null,recorded=1f)
            val stopped=face.pose(a,Beat.CUT,1f/60)
            assertEquals(.045f,stopped.mouth.scale.y,0f)
            assertEquals(.62f,stopped.lip.scale.y,0f)
        }
    }

    @Test fun onlyTheFeignedSmileTiltsTheMouth(){
        val face=HuaiFace()
        val a=Acting(1).apply{cant=.23f;speech=.9f}
        for(k in Beat.entries)for(age in listOf(0f,.86f,1.5f)){
            val p=face.pose(a,k,age)
            val corner=(p.lip.q*V(x=1f)).y
            if(k==Beat.HIDE&&age==.86f)assertTrue(corner>.15f)
            else assertEquals(0f,corner,.0001f)
            assertEquals(p.lip.q,p.mouth.q)
        }
    }
}
