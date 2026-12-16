package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class LeavesTest{
    private fun hand(i:Int,p:V,q:Q=Q(),shut:Boolean=true):Hand{
        val gap=V(y=if(shut).04f else .16f)
        return Hand(i,p+gap,p-gap,p+V(z=.7f),q)
    }
    private fun take(d:Desk=Desk(Beat.JOIN)):Desk{
        val blades=d.leaves.blades
        fun hands(shut:Boolean)=blades.mapIndexed{i,b->hand(i,b.home,shut=shut)}
        d.sample(1,hands(true))
        assertFalse(d.holding)
        d.sample(30,hands(false));d.sample(60,hands(true))
        assertEquals(2,d.leaves.count)
        return d
    }
    private fun pair(q:Q=Q(),y:Float=.8f,drop:Int=-1)=listOf(-1f,1f).mapIndexed{i,s->
        hand(i,V(0f,y,0f)+q*V(.408f*s,.02f,0f),q*ry(-s*.36f),i!=drop)
    }
    @Test fun bothWristsCarryLeavesUntilRelease(){
        for(rate in listOf(20,30,60,90)){
            val d=Desk(Beat.JOIN)
            val motion=Motion(d.beat)
            var snapped=false
            while(!motion.finished){
                val samples=motion.next(1f/rate)
                d.sample(motion.stamp,samples)
                if(d.leaves.ready){
                    assertEquals(Beat.JOIN,d.beat)
                    val (a,b)=d.leaves.blades
                    assertTrue((a.seam-b.seam).length()<.001f)
                    snapped=true
                }
                d.tick(motion.stamp,1f/rate)
            }
            assertTrue(snapped);assertEquals(Beat.PAST,d.beat)
            assertFalse(d.holding)
        }
    }
    @Test fun requireLiftOrientationIncisionAndDwell(){
        for(hands in listOf(pair(rx(3.14f)),pair(ry(3.14f)),pair(y=.17f),
            (0..1).map{hand(it,V(y=.8f))},listOf(pair()[0],pair(ry(.6f))[1]))) {
            val d=take()
            for(t in 100L..500L step 50)d.sample(t,hands)
            assertFalse(d.leaves.ready)
        }
        for(i in 0..1){
            val d=take()
            d.sample(100,pair());d.sample(200,pair());d.sample(259,pair(drop=i))
            assertEquals(Beat.JOIN,d.beat)
            assertNotNull(d.leaves.held(1-i));assertNull(d.leaves.held(i))
        }
    }
    @Test fun trackingLossIsNeverARelease(){
        for(i in 0..1){
            for(mode in 0..2){
                val d=take()
                d.sample(100,pair());d.sample(260,pair())
                assertTrue(d.leaves.ready)
                when(mode){
                    0->d.sample(290,listOf(pair()[i]))
                    1->d.tick(450,.01f)
                    else->d.sample(290,pair(drop=i))
                }
                assertFalse(d.leaves.ready)
                assertEquals(if(mode==2)Beat.PAST else Beat.JOIN,d.beat)
            }
        }
    }
    @Test fun refusalAndPublicPathsPreserveTheProof(){
        for(mode in 0..3){
            val d=Desk(Beat.LEAF)
            d.advance(decline=mode==0)
            if(mode>0){
                d.advance(decision=mode!=1)
                if(mode==2)d.advance(decline=true)
                if(mode==3){d.advance(ask=true);d.advance()}
                assertEquals(Beat.REFUSED,d.beat)
                d.advance()
            }
            assertNull(d.pact);assertEquals(Beat.BLOW,d.beat)
            d.advance();d.advance()
            d.advance(decision=false);d.advance(ask=true)
            assertEquals(Beat.GIVE,d.beat);assertFalse(d.checkedScar)
            d.advance();assertEquals(Beat.JOIN,d.beat)
        }
    }
    @Test fun onlyLiaoCanChooseToAdmitTrespassAfterBreach(){
        val d=Desk(Beat.BROKE,16 or 64 or 256)
        assertEquals(2,d.witness)
        assertFalse(d.exposed)
        d.advance(decision=true)
        assertEquals(Beat.EXPOSE,d.beat)
        d.advance()
        assertEquals(Beat.RESULT,d.beat)
        assertTrue(Desk(d.beat,d.found).exposed)
        assertEquals("果园",d.pact)
    }
    @Test fun witnessAgencyAndPrivatePactSurviveReplay(){
        for(street in listOf(false,true))for(confirm in listOf(false,true)){
            val d=Desk(Beat.INVITE)
            assertEquals(2,d.witness)
            d.advance(decision=true);d.advance(ask=street)
            if(street)d.advance(decision=true)
            assertEquals(Beat.CONFIDE,d.beat)
            val r=Desk(resumeAt(d.beat),d.found)
            assertEquals(if(street)"老街" else "果园",r.pact)
            repeat(3){r.advance()}
            assertEquals(1,r.witness)
            r.advance(decision=true);assertEquals(Beat.GIVE,r.beat)
            r.advance();take(r);r.sample(100,pair());r.sample(260,pair());r.sample(300,pair(drop=0))
            r.advance();r.advance()
            assertEquals(3,r.witness)
            r.advance(decision=true);assertEquals(Beat.ORCHARD,r.beat)
            r.advance();r.advance(ask=!street)
            assertEquals(Beat.RECONSIDER,r.beat);assertFalse(r.committed)
            r.advance(ask=!confirm);assertEquals(if(confirm)Beat.BROKE else Beat.KEPT,r.beat)
            assertEquals(!confirm,r.position==r.pact)
            r.advance();val flags=r.found
            r.advance(ask=true);r.advance();r.advance()
            assertEquals(Beat.RESULT,r.beat);assertEquals(flags,r.found)
            r.advance(decline=true);assertEquals(0,r.found)
        }
    }
}
