package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class RootsTest {
    private fun hand(p:V,i:Int=0,closed:Boolean=true):Hand{
        val r=V(y=if(closed).04f else .17f)
        return Hand(i,p+r,p-r,p+V(z=.45f),Q())
    }
    @Test fun rehearsalUsesActualPinchReleaseAndBothHandAssignments(){
        for(rate in listOf(20,30,60,90))for(swap in listOf(false,true))for(helper in listOf(false,true)){
            for((a,b) in listOf(Beat.LANTERN to Beat.LEAFASK,Beat.UNWRAP to Beat.CALLNAME,Beat.TOLL to Beat.RING)){
                val d=Desk(a,if(helper)262144 else 0)
                val m=Motion(a,helper)
                var held=false
                while(!m.finished){
                    val samples=m.next(1f/rate).map{if(swap)it.copy(side=1-it.side) else it}
                    d.sample(m.stamp,samples)
                    held=held||d.ear.pulled
                    d.tick(m.stamp,1f/rate)
                }
                assertTrue(held)
                assertEquals("$a $rate swap=$swap helper=$helper",b,d.beat)
                assertFalse(d.holding)
            }
        }
    }
    @Test fun lampMustPauseAboveFlowerBeforeHook(){
        for(visit in listOf(false,true)){
            val d=Desk(Beat.LANTERN)
            var ms=1L
            fun feed(p:V,closed:Boolean=true){d.sample(ms,listOf(hand(p,0,closed)));ms+=50}
            feed(lampHome);assertFalse(d.holding)
            feed(lampHome,false);feed(lampHome)
            val middle=if(visit)rootFlower else rootFlower+V(z=.42f)
            for(j in 1..6)feed(lampHome+(middle-lampHome)*(j/6f))
            assertFalse(d.ear.trail)
            repeat(3){feed(middle)}
            assertEquals(visit,d.ear.trail)
            for(j in 1..7)feed(middle+(lampHook-middle)*(j/7f))
            repeat(4){feed(lampHook)}
            assertEquals(visit,d.ear.docked)
            feed(lampHook,false)
            assertEquals(if(visit)Beat.LEAFASK else Beat.LANTERN,d.beat)
        }
    }
    @Test fun sidewaysPeelCannotBeBypassedByPullingOutOrDropping(){
        for(mode in 0..2){
            val d=Desk(Beat.UNWRAP)
            d.sample(1,listOf(hand(ribbon(0f),0,false)))
            d.sample(50,listOf(hand(ribbon(0f))))
            for(i in 1..5)d.sample(50+i*50L,listOf(hand(ribbon(i*.2f)+V(z=if(mode==1)i*.095f else 0f))))
            d.sample(350,if(mode==2)emptyList() else listOf(hand(ribbon(1f),0,false)))
            assertEquals(if(mode==0)Beat.CALLNAME else Beat.UNWRAP,d.beat)
        }
    }
    @Test fun onlyARealReleaseWithTensionRings(){
        for(mode in 0..6){
            val d=Desk(Beat.TOLL)
            val left=hand(stay-V(y=.222f))
            fun feed(t:Long,right:Hand?,hold:Hand?=left){
                d.sample(t,listOfNotNull(if(mode==1)null else hold,right))
            }
            feed(1,hand(tassel(0f),1,false),hand(stay,0,false))
            feed(50,hand(tassel(0f),1,false),hand(stay))
            feed(100,hand(tassel(0f),1))
            for(i in 1..4)feed(100+i*50L,hand(tassel((if(mode==2)-.24f else .24f)*i),1))
            assertEquals(Beat.TOLL,d.beat)
            feed(if(mode==3)500 else 355,if(mode==4)null else hand(tassel(.96f),1,false),
                when(mode){5->null;6->hand(stay);else->left})
            assertEquals("mode=$mode",if(mode==0)Beat.RING else Beat.TOLL,d.beat)
        }
    }
    @Test fun actorsHaveIndependentMemoriesAndLivePlayersCanDisagree(){
        for(flags in listOf(16,80,1104,1104 or 2048,8192,4096,16384)){
            val d=Desk(Beat.LEAFASK,flags)
            assertEquals(2,d.witness);d.advance()
            assertEquals(flags==16||flags and 2048!=0,d.beat==Beat.OATH)
            d.advance()
            assertEquals(1,d.witness);d.advance()
            assertEquals(flags==16384,d.letters)
            d.advance();assertEquals(3,d.witness);d.advance()
            assertEquals(flags==8192||flags==4096,d.braced)
        }
        val d=Desk(Beat.LEAFASK,1104 or 16384)
        d.advance(decision=true);d.advance();d.advance(decision=false);d.advance();d.advance(decision=true)
        assertTrue(d.songPact&&!d.letters&&d.braced)
    }
    @Test fun reconsiderRehearAndReplayDoNotRewriteBridge(){
        val previous=16 or 256 or 32768
        for(mail in listOf(false,true))for(girl in listOf(false,true))for(keep in listOf(false,true)){
            val d=Desk(Beat.FIRST,previous or 65536 or (if(mail)131072 else 0))
            d.advance(ask=girl);assertEquals(Beat.HOLDWORD,d.beat)
            d.advance(ask=!keep)
            val answer=when{keep->Beat.SONG;girl->Beat.GIRL;mail->Beat.MAIL;else->Beat.MISSING}
            assertEquals(answer,d.beat);d.advance()
            if(!keep){assertEquals(Beat.DISMAY,d.beat);d.advance()}
            assertEquals(Beat.WHEN,d.beat);d.advance()
            val saved=d.found
            assertEquals(Beat.WISH,d.beat);d.advance(decline=true);assertEquals(answer,d.beat);d.advance()
            assertEquals(Beat.WHEN,d.beat);d.advance();assertEquals(saved,d.found)
            d.advance(ask=true);assertEquals(Beat.CROSSING,d.beat);assertEquals(previous,d.found)
        }
    }
}
