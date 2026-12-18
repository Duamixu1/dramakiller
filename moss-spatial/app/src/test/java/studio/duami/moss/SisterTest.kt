package studio.duami.moss

import kotlin.math.abs
import org.junit.Assert.*
import org.junit.Test

class SisterTest {
    @Test fun theRecordedPausesStillFitTheBlinkAndBite(){
        for((line,at) in listOf("hello" to .69f,"bite" to .91f)){
            val recording=java.io.File("src/main/assets/voice-$line.wav")
            org.junit.Assume.assumeTrue("Optional local voice recording is absent", recording.isFile)
            val wav=recording.readBytes()
            val curve=requireNotNull(VoiceCurve.read(wav))
            assertTrue(curve.at(at)<.15f)
            assertTrue((0..18).maxOf{curve.at(it*.025f)}>.4f)
            assertTrue((0..20).maxOf{curve.at(at+.25f+it*.025f)}>.4f)
        }
    }
    private fun pose(k:Beat,age:Float,fruit:V?=null,voice:Float=0f)=
        SisterMotion(k,4f,age,1f,1f,voice,fruit)

    @Test fun wakesTwiceThenMeasuresAtEyeLevel(){
        for(i in 0..1){
            assertEquals(0f,pose(Beat.RING,.88f).lid(i))
            assertTrue(pose(Beat.RING,1.36f).lid(i) in .21f.. .59f)
            assertEquals(0f,pose(Beat.RING,1.62f).lid(i))
            assertEquals(1f,pose(Beat.RING,2.58f).lid(i))
            assertEquals(0f,pose(Beat.HELLO,.68f).lid(i))
        }
        val a=pose(Beat.HELLO,2f)
        val hand=requireNotNull(a.hand)
        val fingertips=hand.at+hand.q*V(-.262f,-.251f,0f)
        val rightEye=a.offset(V(.558f,0f,1.066f))
        assertTrue(abs(fingertips.y-rightEye.y)<.12f)
        assertTrue(fingertips.z>rightEye.z)
        assertNull(pose(Beat.FIRST,0f).hand)
        assertTrue(pose(Beat.HELLO,1.3f,voice=.88f).aperture>.85f)
        assertEquals(0f,pose(Beat.HELLO,.68f).aperture)
    }

    @Test fun watchesHeldFruitAndBitesOnlyOnFirstPause(){
        val left=pose(Beat.DIVIDE,6.1f,pearGrip(0))
        val right=pose(Beat.DIVIDE,6.1f,pearGrip(1))
        assertTrue(right.look>left.look)
        assertTrue(left.down>pose(Beat.DIVIDE,6.1f).down)
        val touch=pose(Beat.BITE,.91f)
        assertEquals(0f,touch.lid(0))
        assertEquals(0f,touch.lid(1))
        assertEquals(1f,pose(Beat.BITE,2.48f).lid(0))
        assertEquals(0f,pose(Beat.BITE,2.48f).lid(1))
        assertEquals(0f,pose(Beat.BITE,8f).bite)
    }

    @Test fun rightHalfComesFromPlayerThenStaysOnPalm(){
        val base=V(0f,.51f,2.12f)
        val tilt=rx(.48f)
        val ratio=UNIT/.2f
        val start=Carving(V(.84f,.91f,.14f),rx(-.59f)*ry(1.16f))
        for(rate in listOf(20,60,90))for(frame in 0..4*rate){
            val t=frame.toFloat()/rate
            val a=pose(Beat.BITE,t)
            val palm=requireNotNull(a.hand)
            val half=passPear(t,start,palm,base,tilt,ratio)
            val center=base+tilt*half.at*ratio
            if(t<.09f)assertEquals(start.at,half.at)
            if(t>.63f){
                assertTrue((palm.at-center).length()<.001f)
                assertEquals(1f,half.scale.x*ratio,.001f)
                assertTrue((center-a.mouth).length() in .34f..1.65f)
            }
            if(t in .89f.. .97f)assertTrue((center-a.mouth).length()<.39f)
        }
    }

    @Test fun responsesStaggerAndShawlDependsOnPublicLetters(){
        val cast=(1..3).map(::Acting)
        val d=Desk(Beat.RING,0)
        for(i in 0..72)for(a in cast)a.tick(Beat.RING,i/60f,i/60f,1/60f,null,d=d)
        assertTrue(cast[1].yaw>.8f)
        assertTrue(cast[0].pitch>.18f)
        assertTrue(cast[2].pitch>.18f)
        for(i in 73..188)for(a in cast)a.tick(Beat.RING,i/60f,i/60f,1/60f,null,d=d)
        assertTrue(cast[2].yaw<-.7f&&cast[0].yaw>.68f)
        for(letters in listOf(true,false)){
            val cloth=ShawlMotion()
            for(i in 0..200)cloth.step(Beat.RING,i/60f,1/60f,letters)
            assertTrue(cloth.cloth>.9f)
            for(i in 0..85)cloth.step(Beat.HELLO,i/60f,1/60f,letters)
            assertEquals(!letters,cloth.cloth>.7f)
            for(i in 0..90)cloth.step(Beat.FIRST,i/60f,1/60f,letters)
            assertTrue(cloth.cloth<.01f)
        }
    }
}
