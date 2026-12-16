package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class BridgeTest{
    private fun hand(p:V,i:Int=0,pinch:Boolean=true):Hand{
        val d=V(y=if(pinch).04f else .17f)
        return Hand(i,p+d,p-d,p+V(z=.45f),Q())
    }
    private fun lifted(help:Boolean=false):Desk{
        val d=Desk(Beat.MOOR,if(help)8192 else 0)
        d.sample(10,listOf(hand(handle)))
        assertFalse(d.holding)
        d.sample(20,listOf(hand(handle,pinch=false)))
        d.sample(50,listOf(hand(handle)))
        d.sample(130,listOf(hand(hoist(1f))))
        d.sample(289,listOf(hand(hoist(1f))))
        assertFalse(d.rope.stable)
        d.sample(290,listOf(hand(hoist(1f))))
        assertTrue(d.rope.stable)
        assertEquals(help,d.rope.latched)
        return d
    }
    @Test fun committedSupportActuallyFreesOneHand(){
        for(help in listOf(false,true)){
            val d=lifted(help)
            d.sample(350,listOf(hand(hoist(1f),pinch=false)))
            d.sample(400,listOf(hand(loopTip)))
            d.sample(450,listOf(hand(stretch(1f))))
            d.sample(500,listOf(hand(stretch(1f),pinch=false)))
            assertEquals(if(help)Beat.EBB else Beat.MOOR,d.beat)
        }
    }
    @Test fun ringAndKnotFollowRealFingertipsWithoutMovingTheLiftThreshold(){
        val d=lifted()
        val ring=hoist(.93f)+V(.118f,0f,-.097f)
        val left=hand(ring)
        d.sample(345,listOf(left,hand(loopTip,1,false)))
        d.sample(389,listOf(left,hand(loopTip,1)))
        val knot=stretch(.85f)+V(-.043f,.056f,0f)
        d.sample(439,listOf(left,hand(knot,1)))
        assertTrue((d.heldPoint(0)!!-ring).length()<.0001f)
        assertTrue((d.heldPoint(1)!!-knot).length()<.0001f)
        assertEquals(.93f,d.rope.lift,.001f)
        assertEquals(.85f,d.rope.tension,.001f)
        val boat=SkiffMotion()
        boat.step(d.rope,.93f,.85f,0f,0f,.016f)
        assertEquals(d.heldPoint(0),boat.ring)
        assertEquals(d.heldPoint(1),boat.knot)
        d.pause()
        assertNull(d.rope.ring);assertNull(d.rope.knot)
    }
    @Test fun tensionTipsTheSternThenItSettlesAtAllRefreshRates(){
        for(rate in listOf(20,60,90)){
            val rig=SkiffMotion()
            val m=Mooring()
            repeat(rate){rig.step(m,1f,1f,0f,0f,1f/rate)}
            assertEquals(-.15f,rig.swing.x,.01f)
            assertEquals(.115f,rig.swing.z,.01f)
            repeat(rate*2){rig.step(m,0f,0f,0f,0f,1f/rate)}
            assertTrue(rig.swing.length()<.001f)
            assertTrue((rig.ring-handle).length()<.001f)
        }
    }
    @Test fun shawlFollowsTheHandAndLetsGoAfterAnInterruption(){
        val shawl=ShawlMotion()
        repeat(9){shawl.step(Beat.CRADLE,2f,1f/60)}
        assertTrue(shawl.tuck>.4f && shawl.cloth==0f)
        repeat(60){shawl.step(Beat.SISTER,2f,1f/60)}
        assertTrue(shawl.cloth>.95f)
        repeat(90){shawl.step(Beat.TOLD,1f,1f/60)}
        assertTrue(shawl.cloth<.01f && shawl.tuck<.01f)
    }
    @Test fun unstableBoatWrongDirectionAndMissingSamplesCannotOpenKnot(){
        for(mode in 0..4){
            val d=lifted()
            val held=hand(hoist(1f))
            d.sample(340,listOf(held,hand(loopTip,1,false)))
            d.sample(390,listOf(held,hand(loopTip,1)))
            d.sample(440,listOf(held,hand(if(mode==0)loopTip+V(.53f) else stretch(1f),1)))
            val release=hand(stretch(1f),1,false)
            when(mode){
                0->d.sample(490,listOf(held,release))
                1->d.sample(490,listOf(release))
                2->d.sample(490,listOf(held))
                3->d.sample(490,listOf(hand(handle),release))
                4->d.sample(630,listOf(held,release))
            }
            assertEquals(Beat.MOOR,d.beat)
            assertFalse(d.rope.unfolding)
        }
    }
    @Test fun proofSurvivesDifferentFrameRatesAndBothHandAssignments(){
        for(rate in listOf(20,30,60,90))for(help in listOf(false,true))for(swap in listOf(false,true)){
            for((a,b) in listOf(Beat.MOOR to Beat.EBB,Beat.FELT to Beat.PULSE,Beat.PULSE to Beat.EAR)){
                val d=Desk(a,if(help)8192 else 0)
                val path=Motion(a,help)
                var latched=false
                while(!path.finished){
                    val samples=path.next(1f/rate).map{if(swap)it.copy(side=1-it.side) else it}
                    d.sample(path.stamp,samples)
                    latched=latched||d.rope.latched
                    d.tick(path.stamp,1f/rate)
                }
                assertEquals("$rate $a $swap $help",b,d.beat)
                assertEquals(a==Beat.MOOR&&help,latched)
                assertFalse(d.holding)
            }
        }
    }
    @Test fun flatSwipeAndIntermittentTouchFail(){
        val d=Desk(Beat.FELT)
        d.sample(1,listOf(hand(hem(0f),pinch=false)))
        d.sample(50,listOf(hand(hem(0f))))
        for(j in 1..9)d.sample(50L+j*60,listOf(hand(hem(0f)+V(z=-.092f*j))))
        d.sample(660,listOf(hand(hem(1f),pinch=false)))
        assertEquals(Beat.FELT,d.beat)
        val pulse=Desk(Beat.PULSE)
        val finger=hand(silver,pinch=false).copy(index=silver)
        for(j in 1..19)pulse.sample(j*100L,if(j==10)emptyList()else listOf(finger))
        assertEquals(Beat.PULSE,pulse.beat)
        for(j in 20..24)pulse.sample(j*100L,listOf(finger))
        assertEquals(Beat.EAR,pulse.beat)
    }
    @Test fun promisesAffectBothWitnessesButOnlyPublicBreachCostsSupport(){
        for((flags,k) in listOf(0 to Beat.FREE,16 to Beat.FAITH,80 to Beat.DISTANCE,1104 to Beat.SCOLD)){
            val d=Desk(Beat.RESULT,flags or 256)
            d.advance();assertEquals(Beat.STAIRS,d.beat)
            d.rite.enter(d.beat,10);d.clock(4710)
            assertEquals(k,d.beat);assertEquals(2,d.witness)
            d.advance();assertEquals(k==Beat.FAITH||k==Beat.FREE,d.guideKnot)
            d.advance();d.advance(ask=true);assertEquals(3,d.witness)
            d.advance();assertEquals(k==Beat.DISTANCE,d.helper)
            assertFalse(d.lend)
        }
    }
    @Test fun humansCanOverruleDefaultsAndReplayCannotChangeTheirChoices(){
        val d=Desk(Beat.SCOLD,1104 or 256)
        d.advance(decision=true);d.advance();d.advance();d.advance(decision=false)
        assertTrue(d.guideKnot&&d.lend&&!d.helper)
        val r=Desk(Beat.GRANNY,d.found)
        assertEquals(1,r.witness);r.advance(decision=false)
        assertEquals(Beat.DENY,r.beat)
        val e=Desk(Beat.EAR,r.found)
        e.advance();val flags=e.found
        e.advance(decline=true);assertEquals(Beat.EBB,e.beat)
        e.advance();e.advance()
        assertEquals(Beat.CROSSING,e.beat);assertEquals(flags,e.found)
        e.advance(ask=true);assertEquals(Beat.OFFER,e.beat);assertEquals(0,e.found)
    }
}
