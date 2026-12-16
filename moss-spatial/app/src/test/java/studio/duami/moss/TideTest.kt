package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class TideTest {
    private val trial=2869651
    private fun hand(p:V,id:Int=0,closed:Boolean=true):Hand{
        val r=V(y=if(closed).04f else .17f)
        return Hand(id,p+r,p-r,p+V(z=.44f),Q())
    }
    private fun Desk.go(k:Beat,n:Int=-1){
        advance(pick=n)
        assertEquals(k,beat)
    }
    private fun Desk.seats(vararg votes:Int){
        votes.forEachIndexed{i,a->assertTrue(council.submit(beat,i+1,a))}
    }
    private fun cases(flags:Int=trial,first:Int=0,src:Int=0,echo:Int=1,who:Int=3,pair:Int=-1):Desk{
        val d=Desk(Beat.WISH,flags)
        d.go(Beat.SHORE)
        d.rite.enter(d.beat,20)
        d.clock(4699);assertEquals(Beat.SHORE,d.beat)
        d.clock(4700);assertEquals(Beat.SWAP,d.beat)
        d.go(Beat.COVER,1);d.seats(0,0,0);d.go(Beat.SIGN)
        d.go(Beat.DEPOSE,first)
        if(pair>=0)d.seats(pair,pair,0)
        d.go(Beat.SIGNED);d.go(Beat.PAGEWHO)
        d.go(Beat.PAGEWHY,who);d.go(Beat.ECHOWHO,src)
        d.go(Beat.ECHOWHY,1);d.go(Beat.STAMP,echo);d.go(Beat.SEALED)
        return d
    }
    private fun Desk.talk(){
        if(beat==Beat.SEALED){
            go(Beat.PAGEOPEN);go(Beat.SLIPS);go(Beat.ECHOOPEN);go(Beat.VOICES)
        }
        go(Beat.BIDS)
        go(Beat.OFFERS,1);go(Beat.TERMS);go(Beat.DUTY);go(Beat.PICK,0)
        advance(pick=1)
        if(beat==Beat.WARN)go(Beat.DROP)
        assertEquals(Beat.DROP,beat)
        go(Beat.COUNT)
    }
    @Test fun sealedCasesNeedForeignSourcesAndCannotBeChanged(){
        val d=cases()
        val c=d.council
        for(invalid in listOf(0,111,12345,1023,4223,4322,4523)){
            assertFalse(c.submit(Beat.SEALED,1,invalid))
        }
        assertTrue(c.submit(Beat.SEALED,1,4323))
        assertFalse(c.submit(Beat.SEALED,1,1323))
        val resumed=Desk(d.beat,d.found,c.save())
        assertEquals(listOf(2,3),resumed.council.pending(d.beat))
        assertEquals(3,resumed.council.suspect(1,false))
        assertEquals(c.save(),resumed.council.save())
    }
    @Test fun publicFindingsNeedTwoSignaturesAndCorrectNameIsIndependent(){
        val weak=cases(flags=3,src=2,echo=2,pair=2)
        assertEquals(0,weak.council.score(0))
        assertEquals(3,weak.council.suspect(0,false))
        assertTrue(weak.council.hint(Beat.SLIPS).contains("依据不足"))
        val joint=cases(src=1,echo=2,pair=0)
        assertTrue(joint.council.sound(0,false))
        assertFalse(joint.council.sound(0,true))
        val other=cases(src=2,echo=0,pair=1)
        assertFalse(other.council.sound(0,false))
        assertTrue(other.council.sound(0,true))
        val wrong=cases(who=0)
        assertTrue(wrong.council.supported(0,false))
        assertFalse(wrong.council.sound(0,false))
    }
    @Test fun votesStaySecretUntilUnanimousCompletionAndTieShowsOnlyYourOwnSlip(){
        val d=cases()
        val msg=d.council.message(d.beat,2)
        d.seats(4323,4222,4223)
        assertEquals(msg,d.council.message(d.beat,2))
        d.talk()
        val pending=d.council.message(d.beat,2)
        d.seats(0,3,2)
        assertEquals(pending,d.council.message(d.beat,2))
        assertFalse(d.council.submit(d.beat,1,2))
        d.go(Beat.TIE)
        assertTrue(d.council.message(d.beat,2).contains("你投了果园"))
        assertTrue(d.council.message(d.beat,1).contains("你投了老街"))
        val r=Desk(d.beat,d.found,d.council.save())
        assertTrue(r.council.second)
        r.talk();r.seats(0,1,0);r.go(Beat.LANE)
        assertEquals(2,r.council.fruit)
        assertTrue(r.council.tally.contains("仍平票"))
        assertFalse(r.council.song)
    }
    @Test fun majorityAlwaysWinsAndNoPrivateReadingChangesOtherBallots(){
        for(mask in 0..15){
            val d=cases();d.talk()
            val council=d.council
            d.seats(mask shr 1 and 1,mask shr 2 and 1,mask shr 3 and 1)
            // The home vote is fruit in talk(). Rebuild the same public choices for a street vote.
            if(mask and 1==0){
                val other=cases()
                repeat(5){other.advance()}
                other.go(Beat.OFFERS,1);other.go(Beat.TERMS);other.go(Beat.DUTY)
                other.go(Beat.PICK,0);other.go(Beat.WARN,0);other.go(Beat.DROP);other.go(Beat.COUNT)
                assertEquals(council.message(Beat.COUNT,1),other.council.message(Beat.COUNT,1))
                other.seats(mask shr 1 and 1,mask shr 2 and 1,mask shr 3 and 1)
                other.go(when(Integer.bitCount(mask)){2->Beat.TIE;3->Beat.ISLAND;else->Beat.LANE})
            }else d.go(when(Integer.bitCount(mask)){2->Beat.TIE;1->Beat.LANE;else->Beat.ISLAND})
        }
    }
    @Test fun testimonyAndBrokenPromisesChangeTheSecondRound(){
        val full=cases();full.talk();full.go(Beat.TIE);full.talk();full.go(Beat.ISLAND)
        assertEquals(3,full.council.fruit)
        assertTrue(full.council.broken(3))
        assertTrue(full.council.song)
        val quiet=cases(first=2);quiet.talk();quiet.go(Beat.TIE);quiet.talk();quiet.go(Beat.LANE)
        val breach=cases(flags=trial or 64 or 1024)
        breach.talk();breach.go(Beat.TIE);breach.talk();breach.go(Beat.LANE)
        assertEquals(2,breach.council.fruit)
        // The two witnesses jointly acknowledged the scar and the lost voice.
        // Liao may still save the song for the children, even after exposure.
        assertTrue(breach.council.song)
        val apart=cases(flags=trial or 64 or 1024,pair=2,first=2)
        apart.talk();apart.go(Beat.TIE);apart.talk();apart.go(Beat.LANE)
        assertFalse(apart.council.song)
        val weak=cases(src=2,who=1);weak.talk();weak.go(Beat.TIE);weak.talk();weak.go(Beat.LANE)
        assertEquals(2,weak.council.fruit)
    }
    @Test fun noOneCanInventPermissionOrEraseTheirEarlierDeal(){
        val d=cases(flags=(trial and 524288.inv()) or 4096)
        repeat(5){d.advance()}
        d.go(Beat.OFFERS,1)
        assertFalse(d.council.submit(d.beat,2,1))
        d.go(Beat.TERMS);d.go(Beat.DUTY);d.go(Beat.PICK,1)
        d.go(Beat.WARN,0)
        assertTrue(d.council.hint(d.beat).contains("借腕"))
        d.advance(ask=true);d.go(Beat.PICK,1);d.go(Beat.WARN,0);d.go(Beat.DROP);d.go(Beat.COUNT)
        assertFalse(d.council.submit(d.beat,2,3))
        d.seats(0,1,0);d.go(Beat.LANE)
        assertTrue(d.council.broken(0))
        assertFalse(d.council.song)
        assertFalse(d.council.message(Beat.SONGEND,3).contains("答应先问"))
        val saved=d.council.save()
        repeat(8){d.advance()}
        assertEquals(Beat.LANE,d.beat)
        assertEquals(saved,d.council.save())
    }
    @Test fun physicalActionsSupportEitherHandAtFourRates(){
        for(k in listOf(Beat.STAMP,Beat.DROP,Beat.DIVIDE))for(rate in listOf(20,30,60,90))for(swap in listOf(false,true)){
            val d=if(k==Beat.DROP){
                val p=cases();repeat(5){p.advance()};p.advance(pick=1);p.advance();p.advance();p.advance(pick=0);p.advance(pick=1);p
            }else if(k==Beat.STAMP){
                val p=cases();Desk(k,p.found,p.council.save())
            }else Desk(k)
            val m=Motion(k,d.council.orchardPick)
            var held=false
            while(!m.finished){
                val seq=m.next(1f/rate).map{if(swap)it.copy(side=1-it.side) else it}
                d.sample(m.stamp,seq);d.tick(m.stamp,1f/rate);held=held||d.holding
            }
            assertTrue(held)
            assertEquals("$rate $k $swap",when(k){Beat.STAMP->Beat.SEALED;Beat.DROP->Beat.COUNT;else->Beat.BITE},d.beat)
            assertFalse(d.holding)
        }
    }
    @Test fun trackingLossFlatDragWrongBoatAndEarlyReleaseCannotSeal(){
        for(k in listOf(Beat.STAMP,Beat.DROP))for(mode in 0..4){
            val d=Desk(k)
            val path=Motion(k,k==Beat.DROP&&mode==0)
            while(!path.finished){
                val samples=path.next(.04f)
                if(mode==1&&d.token.aligned)break
                if(mode==2&&path.time>3.24f)break
                d.sample(path.stamp,when{
                    mode==3&&path.time>3.2f->emptyList()
                    mode==4||mode==0&&k==Beat.STAMP->samples.map{it.copy(index=it.index.copy(y=.55f),thumb=it.thumb.copy(y=.47f))}
                    else->samples
                })
            }
            if(mode==1){
                assertTrue(d.token.aligned);assertFalse(d.token.ready)
                d.sample(path.stamp,listOf(hand(if(k==Beat.STAMP)stampSpot else deckSpot(false),1,false)))
            }
            if(mode==2)d.tick(path.stamp+211,.04f)
            assertEquals(k,d.beat);assertFalse(d.holding)
        }
    }
    @Test fun pearDoesNotTearIfOneHandDisappears(){
        val d=Desk(Beat.DIVIDE)
        val path=Motion(d.beat)
        while(!path.finished){
            val seq=path.next(.03f)
            d.sample(path.stamp,if(path.time>2.1f)seq.take(1) else seq)
        }
        assertEquals(Beat.DIVIDE,d.beat)
        assertFalse(d.holding)
    }
}
