package studio.duami.moss

import org.junit.Assert.*
import org.junit.Test

class BargainTest {
    private data class Play(
        val swap:Boolean=true,val sign:Int=0,val cite:Int=0,val lend:Boolean=true,
        val offer:Int=1,val breakPact:Boolean=false,val expose:Boolean=false,
        val breakSong:Boolean=false,val tell:Boolean=true,val letters:Boolean=true,
        val helper:Boolean=true,val otherTrade:Boolean=false,val bargain:Boolean=false,val reneged:Boolean=false
    )
    // Walk the real story reducer without injecting a checkpoint or flags.
    // Contact, timers and media are exercised separately by the emulator pass.
    private fun play(p:Play):Council{
        val d=Desk()
        var n=0
        while(d.beat!=Beat.BITE){
            check(++n<150)
            val k=d.beat
            when(k){
                Beat.READ,Beat.CHANT,Beat.HIDE->d.advance(ask=true)
                Beat.STANCE->d.advance(ask=p.breakPact)
                Beat.BROKE->d.advance(decision=p.expose)
                Beat.CRADLE->d.advance(ask=!p.lend)
                Beat.FERRY->d.advance(decision=p.helper)
                Beat.GRANNY->d.advance(decision=p.tell)
                Beat.LEAFASK->d.advance(decision=true)
                Beat.INKMAIL->d.advance(decision=p.letters)
                Beat.FIRST->d.advance(ask=p.breakSong,decline=!p.breakSong)
                Beat.HOLDWORD->d.advance(ask=true)
                Beat.SWAP->d.advance(pick=if(p.swap)0 else 1)
                Beat.COVER->{
                    if(!p.otherTrade)assertTrue(d.council.submit(k,1,0))
                    d.advance()
                }
                Beat.SIGN->d.advance(pick=p.sign)
                Beat.PAGEWHO->d.advance(pick=3)
                Beat.PAGEWHY->d.advance(pick=p.cite)
                Beat.ECHOWHO,Beat.ECHOWHY,Beat.PICK->d.advance(pick=1)
                Beat.BIDS->d.advance(pick=if(d.council.second&&p.bargain)3 else p.offer)
                Beat.DUTY->d.advance(pick=if(d.council.pledgedBed&&p.reneged)1 else 0)
                else->d.advance()
            }
        }
        return d.council
    }
    @Test fun ticketSecrecyAndExposure(){
        val common=Play()
        val kept=play(common)
        val cited=play(common.copy(cite=2))
        assertTrue(kept.traded(0)&&cited.traded(0))
        assertEquals(2,kept.score(0));assertEquals(2,cited.score(0))
        assertEquals(3,kept.fruit);assertEquals(2,cited.fruit)
        assertTrue(kept.deed(3));assertFalse(cited.deed(3))
        assertTrue(cited.disclosed(0,false))
        assertFalse(cited.disclosed(0,true))
        assertEquals(1,play(common.copy(swap=false,cite=2)).score(0))
        assertFalse(play(common.copy(breakPact=true,expose=true)).orchard)
        assertTrue(play(common.copy(breakPact=true)).orchard)
        assertFalse(play(common.copy(breakSong=true)).song)
        assertTrue(kept.song)
    }
    @Test fun privacyAndCompatibility(){
        val d=Desk(Beat.SWAP)
        d.advance(pick=0)
        val c=d.council
        val waiting=c.message(Beat.COVER,3)
        assertFalse(c.submit(Beat.COVER,1,2))
        for(i in 1..3)assertTrue(c.submit(Beat.COVER,i,if(i==2)0 else 1))
        assertEquals(waiting,c.message(Beat.COVER,3))
        d.advance()
        val saved=c.save()
        assertTrue(Desk(Beat.SIGN,0,saved).council.traded(3))
        assertFalse(Desk(Beat.SIGN,0,saved.split(',').take(30).joinToString(",")).council.traded(3))
        assertFalse(c.traded(1));assertFalse(c.traded(2))
        assertFalse(c.message(Beat.SIGN,2).contains("蓝线"))
        assertTrue(c.message(Beat.SIGN,3).contains("蓝线"))
        val cited=play(Play(cite=2))
        for(id in 1..3){
            assertFalse(cited.message(Beat.SEALED,id).contains("二更补"))
            assertTrue(cited.message(Beat.PAGEOPEN,id).contains("二更补"))
        }
    }
    @Test fun isolatedChanges(){
        val unsigned=Play(swap=false,sign=2)
        assertEquals(2,play(unsigned).fruit)
        assertEquals(3,play(unsigned.copy(swap=true)).fruit)
        assertEquals(3,play(unsigned.copy(sign=0)).fruit)
        assertEquals(2,play(unsigned.copy(swap=true,lend=false)).fruit)
        assertEquals(2,play(Play(offer=2)).fruit)
        // A family memory changes the grandmother's vote, not the forgery verdict.
        val knots=Play(sign=1,letters=false,helper=false,lend=false)
        assertEquals(1,play(knots).vote(1))
        assertEquals(0,play(knots.copy(tell=false)).vote(1))
    }
    @Test fun pledgeAndSecretPaymentAreDifferent(){
        val p=Play(sign=2,swap=false)
        val original=play(p)
        val pledged=play(p.copy(bargain=true))
        val reneged=play(p.copy(bargain=true,reneged=true))
        assertEquals(0,original.vote(1));assertEquals(1,pledged.vote(1))
        assertTrue(pledged.gaveBed);assertFalse(reneged.gaveBed)
        assertFalse(pledged.broken(0));assertTrue(reneged.broken(0))
        for(i in 1..3){
            assertEquals(pledged.message(Beat.COUNT,i),reneged.message(Beat.COUNT,i))
            assertEquals(pledged.vote(i),reneged.vote(i))
        }
        assertNotEquals(pledged.caption(Beat.SCHOOL),reneged.caption(Beat.SCHOOL))
        // Even a second pledge cannot secure a boat after a betrayed confidence.
        assertFalse(play(p.copy(swap=true,cite=2,bargain=true)).orchard)
    }
    @Test fun fixedOrchardBallotSensitivity(){
        val counts=IntArray(5)
        val alternate=IntArray(5)
        var newlySaved=0;var lost=0
        var cargo=0;var songs=0
        for(bits in 0..63)for(sign in 0..2)for(offer in 0..2)for(cite in 0..2){
            fun bit(n:Int)=bits and (1 shl n)!=0
            val p=Play(swap=bit(0),lend=bit(1),breakPact=bit(2),expose=bit(2),breakSong=bit(3),
                letters=bit(4),otherTrade=bit(5),sign=sign,offer=offer,cite=cite)
            val c=play(p)
            val bed=play(p.copy(bargain=true))
            alternate[bed.fruit]++
            if(bed.orchard&&!c.orchard)newlySaved++
            if(c.orchard&&!bed.orchard)lost++
            counts[c.fruit]++
            if(c.deed(3))cargo++
            if(c.song)songs++
            if(p.breakSong)assertFalse(c.song)
            if(c.disclosed(0,false))assertFalse(c.deed(3))
            assertEquals(c.fruit>=3,c.orchard)
        }
        println("orchard votes="+counts.toList()+" school="+cargo+" song="+songs)
        println("bed votes="+alternate.toList()+" added="+newlySaved+" lost="+lost)
        assertTrue(newlySaved>0&&lost>0)
        assertTrue(counts[2]>0&&counts[3]>0)
    }
}
