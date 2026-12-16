package studio.duami.moss

import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.*

// Follow the recorded pauses. Unvoiced lines still use Acting's text beats.
internal class VoiceCurve private constructor(private val levels:FloatArray){
    fun at(seconds:Float):Float{
        val frame=seconds*40f
        val i=frame.toInt()
        if(frame<0f||i !in levels.indices)return 0f
        val next=levels.getOrNull(i+1)?:0f
        return levels[i]+(next-levels[i])*(frame-i)
    }
    companion object{
        fun read(wav:ByteArray):VoiceCurve?{
            val buf=ByteBuffer.wrap(wav).order(ByteOrder.LITTLE_ENDIAN)
            if(wav.size<12||buf.getInt(0)!=0x46464952||buf.getInt(8)!=0x45564157)return null
            var step=0
            var offset=12
            while(offset<=wav.size-8){
                val id=buf.getInt(offset)
                val size=buf.getInt(offset+4)
                offset+=8
                if(size !in 0..wav.size-offset)return null
                when(id){
                    0x20746d66->{ // fmt, PCM16 mono
                        if(size<16||buf.getInt(offset)!=0x00010001||buf.getShort(offset+14).toInt()!=16)return null
                        step=buf.getInt(offset+4)/40
                    }
                    0x61746164->{ // data
                        if(step !in 100..4800||size<step*2)return null
                        val levels=FloatArray(size/(step*2)){i->
                            var sum=0f
                            for(j in 0 until step)sum+=abs(buf.getShort(offset+2*(i*step+j)).toInt())
                            sum/step
                        }
                        val peak=levels.sortedArray()[(levels.size*.94f).toInt()].coerceAtLeast(100f)
                        for(i in levels.indices)levels[i]=sqrt((levels[i]/peak-.035f).coerceIn(0f,1f))
                        return VoiceCurve(levels)
                    }
                }
                offset+=size+(size and 1)
            }
            return null
        }
    }
}
