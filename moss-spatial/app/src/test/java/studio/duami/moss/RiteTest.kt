package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class RiteTest{
    private fun chanting():Desk=Desk(Beat.CHANT,3).apply{rite.enter(beat,1000L)}
    @Test fun openHandsBothWorkAndCanNeverInterruptTwice(){
        for(side in 0..1)for(rate in listOf(20,30,60,90)){
            val d=chanting()
            for(i in 0..rate){
                val ms=1000L+i*1000/rate
                d.sample(ms,listOf(stopHand(i.toFloat()/rate,side)))
                if(d.beat==Beat.CUT)break
            }
            assertEquals(Beat.CUT,d.beat)
            assertEquals(side,d.rite.side)
            d.rite.enter(d.beat,1800)
            assertEquals(6500L,d.rite.deadline)
            for(i in 0..30)d.sample(1900L+i*25,listOf(stopHand(i/40f)))
            assertEquals(Beat.CUT,d.beat)
            d.clock(6499);assertEquals(Beat.CUT,d.beat)
            d.clock(6500);assertEquals(Beat.ECHO,d.beat)
            val restored=Desk(resumeAt(d.beat),d.found)
            restored.rite.enter(restored.beat,6600)
            restored.clock(8360);assertEquals(Beat.CAUGHT,restored.beat)
            restored.advance(true);assertEquals(Beat.DAWN,restored.beat)
            restored.advance();assertFalse(restored.interrupted)
            assertTrue(restored.entrusted&&restored.witnessed)
        }
    }
    @Test fun noCutForStationaryPinchedOrInterruptedTracking(){
        repeat(5){kind->
            val d=chanting()
            for(i in 0..45){
                val h=stopHand(i/45f)
                val frame=when(kind){
                    0->listOf(stopHand(.9f))
                    1->listOf(h.copy(strength=.87f))
                    2->listOf(h.copy(joints=null))
                    3->if(i==15)emptyList() else listOf(h)
                    else->listOf(h.copy(joints=h.joints!!.mapIndexed{j,v->if(j in 13..15)h.wrist else v}))
                }
                d.sample(1000L+20*i,frame)
            }
            assertEquals("case $kind",Beat.CHANT,d.beat)
            d.clock(6500);assertEquals(Beat.ECHO,d.beat)
            d.advance();assertEquals(Beat.HEARD,d.beat)
        }
    }
    @Test fun cutoffUsesRealDeadlineAndProtectsLateQuestion(){
        val probe=chanting()
        var at=0L
        for(i in 0..50){
            at=i*20L
            probe.sample(1000+at,listOf(stopHand(at*.001f)))
            if(probe.interrupted)break
        }
        assertTrue(probe.interrupted)
        for(delta in listOf(-1L,0L,1L)){
            val d=chanting()
            for(i in 0..at step 20L)d.sample(i+1,listOf(stopHand(i*.001f)),6500-at+i+delta)
            if(delta<0){
                assertEquals(Beat.CUT,d.beat)
                d.rite.enter(d.beat,6499);d.clock(6500)
                assertEquals(Beat.CUT,d.beat)
                d.clock(9709);assertEquals(Beat.ECHO,d.beat)
            }else assertEquals(Beat.ECHO,d.beat)
        }
    }
    @Test fun beadNeedsContactThenLeftTravel(){
        val d=Desk(Beat.DAWN)
        fun finger(p:V)=Hand(0,p,p+V(.33f),V(),Q())
        for(i in 0..15)d.sample(10L+i*20,listOf(finger(bead(.022f*i))))
        assertEquals(Beat.DAWN,d.beat)
        d.pause()
        for(i in 0..12)d.sample(400L+i*20,listOf(finger(bead(-.04f*i)+V(y=.4f))))
        assertEquals(Beat.DAWN,d.beat)
        d.pause()
        for(i in 0..12)d.sample(900L+i*20,listOf(finger(bead(-.04f*i))))
        assertEquals(Beat.CHANT,d.beat)
    }
    @Test fun responseWaitsForTheCorrectCharacter(){
        val actors=List(3){Acting(it+1)}
        repeat(12){i->actors.forEach{it.tick(Beat.CHANT,i*.02f,0f,.02f,null)}}
        val prior=actors.map{it.yaw}
        for(a in actors)a.tick(Beat.CUT,.1f,1f,.02f,null)
        assertEquals(0f,actors[0].speech,0f)
        assertNotEquals(prior[0],actors[0].yaw)
        assertEquals(prior[1],actors[1].yaw,0f)
        assertEquals(prior[2],actors[2].yaw,0f)
        repeat(50){i->actors.forEach{it.tick(Beat.CUT,.1f+i*.02f,1f,.02f,null)}}
        assertTrue(actors[0].arm<0f)
        assertTrue(actors[1].yaw<-.77f)
        assertTrue(actors[2].yaw>-.4f)
        assertEquals(Beat.DAWN,resumeAt(Beat.CHANT))
        assertEquals(Beat.ECHO,resumeAt(Beat.CUT))
    }
}
