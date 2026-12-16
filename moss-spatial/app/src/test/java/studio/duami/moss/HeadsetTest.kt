package studio.duami.moss

import org.junit.Assert.*
import org.junit.Test

class HeadsetTest {
    private fun finger(side:Int,p:V,pinch:Boolean):Hand {
        val gap=V(y=if(pinch).04f else .15f)
        return Hand(side,p+gap,p-gap,p+V(y=.47f),Q())
    }
    private fun pass(d:Desk,separation:Float=.8f):List<Hand>{
        fun pair(hold:Boolean)=List(2){finger(it,d.rest+V(if(it==0)-.4f else separation-.4f),hold)}
        d.sample(10,pair(false))
        d.sample(28,listOf(pair(true)[0],pair(false)[1]))
        assertEquals(0,d.owner)
        return pair(true).also{d.sample(46,it)}
    }
    @Test fun occludedReceiverLeavesThePaperOnTheOtherFingers(){
        val d=Desk(Beat.READ)
        val pair=pass(d)
        assertEquals(1,d.owner)
        val before=d.paper
        d.sample(63,listOf(pair[0]))
        assertEquals(0,d.owner)
        assertTrue((before-d.paper).length()<.001f)
        d.sample(80,pair)
        assertEquals(0,d.owner)
        d.sample(97,emptyList())
        assertFalse(d.holding)
        assertEquals(Beat.READ,d.beat)
    }
    @Test fun neitherCloselyOverlappingTipsNorEarlyPinchMoveTheGrip(){
        for(k in listOf(Beat.READ,Beat.TAKE)){
            val d=Desk(k)
            pass(d,if(k==Beat.READ).04f else .8f)
            assertEquals(0,d.owner)
            assertTrue((d.rest-d.paper).length()<.0001f)
        }
    }
    @Test fun staleSupportCannotCatchTheTicketFromFarAway(){
        val d=Desk(Beat.READ)
        pass(d)
        d.sample(64,listOf(finger(0,V(-1.82f,.9f),true)))
        assertFalse(d.holding)
    }
    @Test fun trackingResumesOnlyAfterOpeningAndPinchingAgain(){
        val d=Desk(Beat.READ)
        val pair=pass(d)
        d.tick(10149,.04f)
        d.sample(10150,pair)
        assertFalse(d.holding)
        d.sample(10166,listOf(finger(1,d.rest,false)))
        d.sample(10183,listOf(finger(1,d.rest,true)))
        assertEquals(1,d.owner)
    }
    @Test fun silentWindowCannotConfirmARelease(){
        // 6.3.1 log, 12:15:43.248 .. 12:15:53.351, same cumulative hand count.
        // Only the duration was measured. Finger positions are synthetic.
        val samples=mapOf(Beat.OFFER to 1400,Beat.OPEN to 2060,Beat.PEEL to 1960,
            Beat.FIT to 2220,Beat.JOIN to 2400,Beat.MOOR to 3840,Beat.LANTERN to 4630,
            Beat.TOLL to 3100,Beat.STAMP to 3240,Beat.DROP to 3220,Beat.DIVIDE to 1910)
        for((k,stop) in samples)for(hz in listOf(20,30,60,90)){
            val d=Desk(k)
            val path=Motion(k)
            var hands:List<Hand>
            do{
                hands=path.next(1f/hz)
                d.sample(path.stamp,hands)
                d.tick(path.stamp,1f/hz)
            }while(path.stamp<stop)
            val label="$k at $hz"
            assertTrue(label,d.holding)
            d.tick(path.stamp+181L,.02f)
            assertFalse(label,d.holding)
            d.sample(path.stamp+10103,hands)
            assertFalse(label,d.holding)
            d.sample(path.stamp+10120,hands.map{finger(it.side,it.pin,false)})
            assertEquals(label,k,d.beat)
        }
    }
}
