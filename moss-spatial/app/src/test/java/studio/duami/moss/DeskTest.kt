package studio.duami.moss

import org.junit.Test
import org.junit.Assert.*

class DeskTest {
    private var now=10L
    private fun sample(d:Desk,p:V?,hold:Boolean=false,q:Q=Q()){
        now+=20
        d.sample(now,if(p==null)emptyList() else {
            val off=V(if(hold).025f else .18f)
            listOf(Hand(1,p+off,p-off,p+V(0f,.5f,.5f),q))
        })
    }
    private fun grab(d:Desk,p:V){sample(d,p);sample(d,p,true)}
    private fun run(d:Desk,rate:Int=30){
        val move=Motion(d.beat)
        while(!move.finished){
            val hands=move.next(1f/rate)
            now+=1000/rate;d.sample(now,hands);d.tick(now,1f/rate)
        }
        d.pause()
    }
    @Test fun assistanceUsesPhysicalPath(){
        for(rate in listOf(20,30,60,90)){
            val d=Desk()
            for(k in listOf(Beat.OPEN,Beat.INK,Beat.TAKE,Beat.READ)){
                run(d,rate);assertEquals(k,d.beat)
            }
            d.advance();run(d,rate);assertEquals(Beat.PEEL,d.beat)
            run(d,rate);assertEquals(Beat.PROOF,d.beat)
            d.advance();d.advance();assertEquals(Beat.POOL,d.beat)
        }
    }
    @Test fun halfTurnsRevert(){
        val d=Desk(Beat.OPEN)
        grab(d,V(.95f,.26f,.15f))
        sample(d,V(.28f,.88f,.15f),true);sample(d,V(.28f,.88f,.15f))
        assertEquals(Beat.OPEN,d.beat);assertEquals(0f,d.turn,0f)
        val s=Desk(Beat.PEEL)
        grab(s,V(.7f,.23f,.3f))
        sample(s,V(.38f,.39f,.32f),true);sample(s,V(.38f,.39f,.32f))
        assertEquals(Beat.PEEL,s.beat);assertEquals(0f,s.peel,0f)
    }
    @Test fun onlyMovingOnInkCounts(){
        val d=Desk(Beat.INK)
        repeat(22){sample(d,d.ink-V(.18f))}
        assertEquals(Beat.INK,d.beat)
        sample(d,d.ink-V(.069f));assertEquals(Beat.TAKE,d.beat)
    }
    @Test fun faceDownFlickAndTrackingLossCannotJoin(){
        val d=Desk(Beat.FIT)
        grab(d,d.rest);sample(d,d.socket,true,rz(HALF_TURN))
        assertFalse(d.aligned);sample(d,d.socket,false,rz(HALF_TURN))
        repeat(32){d.tick(now,.023f)}
        grab(d,d.rest);sample(d,d.socket,true)
        assertTrue(d.aligned);sample(d,d.rest)
        assertEquals(Beat.FIT,d.beat)
        repeat(32){d.tick(now,.023f)}
        grab(d,d.rest);sample(d,d.socket,true);assertTrue(d.aligned)
        sample(d,null);sample(d,d.socket,true)
        assertFalse(d.holding);assertEquals(Beat.FIT,d.beat)
    }
    @Test fun staleFrameIsNotARelease(){
        val d=Desk(Beat.FIT)
        grab(d,d.rest);sample(d,d.socket,true);assertTrue(d.aligned)
        now+=235;sample(d,d.socket)
        assertEquals(Beat.FIT,d.beat);assertFalse(d.holding)
    }
    @Test fun flipHandoffAndPrivacy(){
        val d=Desk(Beat.TAKE);val move=Motion(d.beat)
        var reverse=false;var transferred=false
        while(!move.finished){
            now+=20;d.sample(now,move.next(.02f))
            if(d.owner==0&&(d.rotation*V(y=1f)).y<-.95f)reverse=true
            if(reverse&&d.owner==1)transferred=true
        }
        assertTrue(transferred);assertEquals(Beat.READ,d.beat)
        d.advance(true);assertEquals(Beat.ASK,d.beat)
        d.advance();assertEquals(Beat.FIT,d.beat)
    }
    @Test fun resumeDoesNotSeparateTheStar(){
        for(k in listOf(Beat.PEEL,Beat.PROOF,Beat.END)){
            val d=Desk(k)
            assertEquals(d.socket,d.paper)
            assertEquals(if(k==Beat.PEEL)0f else 1f,d.peel,0f)
        }
    }
    @Test fun releasingTheReceivingHandKeepsTheFirstGrip(){
        val d=Desk(Beat.READ)
        fun frame(left:Boolean,right:Boolean){
            val hands=listOf(left,right).mapIndexed{i,held->
                val p=d.rest+V(if(i==0)-.4f else .4f)
                val gap=V(y=if(held).042f else .15f)
                Hand(i,p+gap,p-gap,p+V(y=.38f),Q())
            }
            now+=16;d.sample(now,hands)
        }
        frame(false,false);frame(true,false);assertEquals(0,d.owner)
        frame(true,true);assertEquals(1,d.owner)
        frame(true,false);assertEquals(0,d.owner)
        frame(false,false);assertFalse(d.holding)
        assertEquals(Beat.READ,d.beat)
    }
    @Test fun curledPaperMeetsThePinch(){
        val strip=Curl()
        val grip=V(.18f,.392f)
        strip.fit(grip-V(.583f*7/8,0f))
        var edge=V()
        for(i in 0..6)edge+=rz(strip.angle(i))*V(.583f/8)
        assertTrue((edge-grip).length()<.002f)
    }
    @Test fun stalledDemoIsSeparateFromLiveTracking(){
        val d=Desk(Beat.FIT)
        val move=Motion(d.beat)
        var j=0
        while(!move.finished){
            val dt=if(j++%8==0).25f else .025f
            val hands=move.next(dt)
            d.sample(move.stamp,hands);d.tick(move.stamp,dt)
        }
        assertEquals(Beat.PEEL,d.beat)
    }
    @Test fun listenersFollowOnlyPublicMovement(){
        fun watch(beat:Beat,x:Float):Float{
            val a=Acting(2)
            for(i in 0..100)a.tick(beat,i*.03f,i*.03f,.03f,if(beat==Beat.FIT)V(x,.4f) else null)
            return a.yaw
        }
        assertEquals(watch(Beat.READ,.5f),watch(Beat.READ,-.5f),.001f)
        assertTrue(watch(Beat.FIT,.5f)>watch(Beat.FIT,-.5f)+.18f)
    }
    @Test fun bothPoolOrdersSurviveReentry(){
        for(keyFirst in listOf(true,false))for(rate in listOf(20,30,60,90)){
            var d=Desk(Beat.POOL)
            d.advance(keyFirst)
            for(k in if(keyFirst)listOf(Beat.LOCK,Beat.SIGHT) else listOf(Beat.SIGHT,Beat.LOCK)){
                assertEquals(k,d.beat)
                run(d,rate)
                assertEquals(if(k==Beat.LOCK)Beat.TRUST else Beat.WITNESS,d.beat)
                d=Desk(d.beat,d.found)
                d.advance()
            }
            assertTrue(d.witnessed&&d.entrusted)
            assertEquals(Beat.COMPARE,d.beat)
            d.advance();assertEquals(Beat.WAX,d.beat)
            run(d,rate);assertEquals(Beat.SLIP,d.beat)
            run(d,rate);assertEquals(Beat.NAME,d.beat)
            d.advance();assertEquals(Beat.QUESTION,d.beat)
            d.advance(true);assertEquals(Beat.REBUT,d.beat)
            d.advance();assertEquals(Beat.QUESTION,d.beat)
            d.advance();assertEquals(Beat.CLOCK,d.beat)
            d.advance(true);run(d,rate)
            d=Desk(d.beat,d.found)
            d.advance();assertEquals(Beat.CLOCK,d.beat)
            d.advance();assertEquals(Beat.RISE,d.beat)
            d.rite.enter(d.beat,now);d.clock(now+2100)
            assertEquals(Beat.DAWN,d.beat)
            run(d,rate);assertEquals(Beat.CHANT,d.beat)
            d.rite.enter(d.beat,now);d.clock(now+5500)
            assertEquals(Beat.ECHO,d.beat)
            d.rite.enter(d.beat,now);d.clock(now+1760)
            assertEquals(Beat.HEARD,d.beat)
            d.advance();d.advance();assertEquals(Beat.INVITE,d.beat)
            assertTrue(d.witnessed&&d.entrusted)
        }
    }
    @Test fun missedGripWrongDirectionAndEarlyReleaseAreReversible(){
        for(k in listOf(Beat.SIGHT,Beat.LOCK,Beat.WAX,Beat.SLIP)){
            val d=Desk(k)
            val base=watchPoint(k,0f)!!
            grab(d,base+V(z=.52f));assertFalse(d.holding)
            for(p in listOf(watchPoint(k,.49f)!!,watchPoint(k,1f)!!+V(z=.62f),base-V(.71f))){
                grab(d,base);assertTrue(d.holding)
                sample(d,p,true);sample(d,p)
                assertEquals(k,d.beat);assertEquals(0,d.found)
                assertFalse(d.holding);assertEquals(0f,d.progress,0f)
            }
        }
    }
    @Test fun lossAtEndOfTravelDoesNotRevealEvidence(){
        for(k in listOf(Beat.SIGHT,Beat.LOCK,Beat.WAX,Beat.SLIP)){
            val d=Desk(k)
            grab(d,watchPoint(k,0f)!!)
            val end=watchPoint(k,1f)!!
            sample(d,end,true);assertTrue(d.progress>.97f)
            sample(d,null);sample(d,end)
            assertEquals(k,d.beat);assertFalse(d.holding)
            assertEquals(0,d.found)
        }
    }
    @Test fun watchPerformanceCoversEveryRoleAndLine(){
        for(id in 1..3)for(k in Beat.entries){
            val a=Acting(id)
            var spoke=false
            for(j in 0..150){
                a.tick(k,j*.03f,j*.03f,.03f,null)
                assertTrue(a.yaw.isFinite()&&a.lid>0f)
                spoke=spoke||a.speech>.04f
            }
            assertEquals(k.name,k.actor==id,spoke)
        }
    }
    @Test fun airPinchDoesNotGrabOnEntry(){
        val d=Desk(Beat.TAKE)
        grab(d,V(.9f,.78f))
        sample(d,d.rest,true);sample(d,d.rest+V(y=.68f),true)
        assertEquals(Beat.TAKE,d.beat);assertFalse(d.holding)
    }
}
