package studio.duami.moss

import kotlin.math.*

// Eye-line, chin, raised brow, hand, head cant and hesitation. Time is
// relative to each line, so a quick player can interrupt any performance.
private data class Cue(val at:Float,val yaw:Float,val pitch:Float,val brow:Float=0f,
                       val arm:Float=0f,val cant:Float=0f,val blink:Boolean=false)
private typealias C=Cue
private val score=mapOf(
    // Granny offers the book; the ferryman checks whether she saw the thread.
    Beat.OFFER to listOf(
        listOf(C(0f,.29f,0f,.14f),C(.56f,.62f,.27f,-.2f,.42f),C(1.51f,.29f,.03f,.26f,.18f,-.10f,true)),
        listOf(C(.22f,-.82f,.05f,.24f),C(.94f,.16f,.3f,.38f,.29f,.13f),
            C(2.05f,.99f,-.105f,.48f,.06f,-.08f,true),C(3.45f,.84f,-.062f,.23f)),
        listOf(C(.37f,-.23f,.26f,-.2f),C(1.26f,-.91f,.01f,-.41f,.11f),
            C(2.28f,-1.04f,.085f,-.12f,blink=true),C(3.22f,-.56f,.18f))),
    Beat.OPEN to listOf(
        listOf(C(0f,.46f,.23f),C(1.02f,.31f,-.05f,.37f,.4f,-.12f)),
        listOf(C(.16f,-.64f,.02f),C(.98f,.09f,.35f,.53f,.35f,.16f)),
        listOf(C(.45f,-.89f,.13f,-.48f,.17f),C(1.35f,.24f,.17f,-.25f,blink=true))),
    Beat.INK to listOf(
        listOf(C(.1f,.58f,.21f,.48f),C(.9f,.77f,-.04f,.24f,.28f,.094f),C(1.91f,.38f,.27f)),
        listOf(C(0f,.05f,-.03f,.25f),C(.75f,.29f,.31f,.58f,.91f,.16f),C(1.6f,.04f,-.06f,.51f,.24f,-.14f,true)),
        listOf(C(.31f,-.46f,.18f,-.24f),C(1.1f,.23f,.04f,-.51f,.38f,.09f,true))),
    Beat.TAKE to listOf(
        listOf(C(.05f,.18f,.26f,.21f),C(1.24f,.42f,.02f,-.12f)),
        listOf(C(.26f,.01f,.12f,.24f,.15f,-.06f)),
        listOf(C(.68f,-.36f,.04f,.31f,.3f),C(1.8f,-.23f,.22f,-.35f))),
    // Nobody else gets to see the face of the privately held ticket.
    Beat.READ to listOf(
        listOf(C(.04f,.31f,0f,.35f),C(1.18f,.91f,.02f,-.05f,.19f,-.11f,true),C(3.6f,.38f,.08f)),
        listOf(C(.26f,.06f,-.01f,.36f),C(1.44f,.93f,.047f,.56f,.21f,.13f),C(4.4f,.18f,.16f)),
        listOf(C(.17f,-.34f,-.06f,.42f),C(.72f,.41f,.11f,-.65f,.41f,-.06f,true),C(2.14f,.26f,.32f,-.55f),C(4.25f,-.33f,.05f,.05f))),
    Beat.ASK to listOf(
        listOf(C(.15f,.37f,.25f,.12f,blink=true)),
        listOf(C(.42f,.92f,-.09f,.34f,0f,-.13f),C(2.12f,.27f,.21f,-.16f,blink=true)),
        listOf(C(0f,-.36f,.02f,-.38f),C(.77f,-.13f,.27f,.22f,.3f,-.12f,true),C(2.32f,-.42f,.06f,.27f,.1f))),
    Beat.FIT to listOf(
        listOf(C(0f,.98f,.02f,-.28f),C(.96f,.28f,.31f,.4f,.67f,.12f)),
        listOf(C(.18f,.85f,.12f,.4f),C(1.35f,-.14f,.29f,.17f,.61f,-.14f)),
        listOf(C(0f,-.4f,.07f,-.21f),C(.86f,-.65f,.24f,-.34f,.59f,.08f),C(2.51f,-.35f,.11f,blink=true))),
    Beat.PEEL to listOf(
        listOf(C(.08f,.58f,.27f,.62f,.34f),C(1.39f,.94f,.01f,-.32f,blink=true)),
        listOf(C(0f,.18f,.28f,.31f,.31f),C(.73f,.03f,-.045f,.5f,.24f,-.19f),C(1.46f,.25f,.34f,.42f,.91f,.07f)),
        listOf(C(.22f,-.29f,.18f,-.63f,.38f),C(.84f,-.91f,.02f,-.3f,blink=true))),
    Beat.PROOF to listOf(
        listOf(C(0f,.51f,.32f,-.29f),C(.96f,.97f,.03f,.54f,.25f,-.05f)),
        listOf(C(.18f,.12f,.23f,.41f),C(1.26f,1.02f,.04f,.65f,.28f,.12f)),
        listOf(C(.31f,-.32f,.28f,-.32f,.29f,.08f,true),C(1.62f,-.34f,-.01f,-.65f))),
    Beat.END to listOf(
        listOf(C(0f,.95f,0f,.14f),C(2.1f,.57f,.23f,-.5f,.08f,.055f,true)),
        listOf(C(.15f,.88f,0f),C(2.14f,-.88f,.07f,.49f,.22f,-.12f)),
        listOf(C(0f,-.32f,.01f,-.6f,.35f),C(1f,-.46f,-.13f,-.38f,.55f),C(2f,-1.03f,.03f,.28f,.25f,-.08f))),
    Beat.POOL to listOf(
        listOf(C(.2f,.87f,.02f,.16f),C(1.7f,.3f,.25f,blink=true)),
        listOf(C(0f,.07f,-.05f,.56f,.65f,-.16f),C(.84f,-.43f,.31f,.37f,.87f),C(2.14f,.03f,0f)),
        listOf(C(0f,-.83f,.06f,-.24f),C(1.18f,.26f,.23f,-.52f,.35f,blink=true))),
    Beat.SIGHT to listOf(
        listOf(C(0f,.79f,.09f),C(1.3f,.22f,.36f,.4f)),
        listOf(C(0f,-.21f,.29f,.24f,.16f),C(1f,.12f,.22f,.51f,.93f,.12f)),
        listOf(C(.15f,-.81f,.04f,-.45f),C(.99f,-.12f,.24f,-.63f,.21f,blink=true),C(2.12f,.3f,.08f,-.51f))),
    Beat.WITNESS to listOf(
        listOf(C(0f,.36f,.34f),C(.75f,1f,.01f,.52f,.4f,.07f)),
        listOf(C(0f,.12f,.34f,.28f,.41f),C(1.27f,.11f,.12f,.64f,.95f,-.18f),C(2.4f,-.89f,.05f,.39f)),
        listOf(C(0f,.21f,.21f,-.47f),C(1.41f,-.81f,.03f,-.16f,.6f,blink=true))),
    Beat.LOCK to listOf(
        listOf(C(0f,.28f,.03f,-.25f,.24f),C(.83f,.12f,.27f,.28f,.84f),C(1.93f,.94f,.04f,-.26f,.22f,blink=true)),
        listOf(C(0f,-.8f,.03f,.41f),C(1.32f,-.22f,.31f,.23f)),
        listOf(C(0f,-.94f,.02f,-.27f),C(1.3f,-.44f,.28f,-.48f,.24f))),
    Beat.TRUST to listOf(
        listOf(C(0f,.17f,.29f,-.31f,.55f,blink=true),C(.85f,.35f,0f,.42f),C(2.34f,.99f,.05f,.22f,.12f,.09f)),
        listOf(C(.16f,-.95f,.02f,.41f),C(2.5f,.88f,.08f,.33f,.41f,-.11f)),
        listOf(C(.23f,-.98f,.03f,-.55f),C(1.79f,.25f,.27f,-.37f,.48f,blink=true))),
    Beat.COMPARE to listOf(
        listOf(C(.19f,.42f,.38f),C(1.13f,.91f,.05f,-.37f)),
        listOf(C(0f,.08f,.31f,.53f,.56f,.18f),C(1.7f,-.67f,.02f,.42f)),
        listOf(C(.2f,-.29f,.31f,-.49f,.3f,blink=true))),
    Beat.WAX to listOf(
        listOf(C(0f,.32f,.23f,.26f,.77f),C(.92f,.47f,.38f,-.48f,.21f)),
        listOf(C(0f,-.68f,.03f),C(.68f,.12f,.31f,.66f,.58f,-.11f)),
        listOf(C(.18f,-.77f,.01f,-.53f),C(1.6f,-.27f,.26f,-.52f,.46f))),
    Beat.SLIP to listOf(
        listOf(C(0f,.48f,.31f,-.28f,blink=true),C(1.45f,.88f,.05f,.15f)),
        listOf(C(0f,.21f,.39f,.75f,.91f,-.18f),C(1.6f,.03f,.08f,.37f,.35f,.12f)),
        listOf(C(.16f,-.37f,.33f,-.38f),C(1.23f,-.83f,0f,-.64f,.62f))),
    Beat.NAME to listOf(
        listOf(C(0f,.51f,.34f,-.16f,.36f,blink=true),C(.86f,1f,.04f,.39f),C(2f,.24f,.06f,.18f,.22f)),
        listOf(C(0f,.3f,.23f),C(.52f,.89f,.01f,.61f,.48f,-.13f)),
        listOf(C(0f,-.25f,.32f,-.42f),C(.75f,-.96f,.06f,-.69f,.55f,blink=true),C(1.88f,-.24f,.01f))),
    Beat.QUESTION to listOf(
        listOf(C(0f,.9f,.04f,-.29f),C(1.18f,.29f,.08f)),
        listOf(C(0f,.87f,.06f,.5f),C(1.48f,-.13f,.26f,-.44f,.2f,blink=true)),
        listOf(C(0f,-.19f,-.03f,-.68f,.55f),C(1.01f,-.87f,.01f,.46f,.82f,.15f),C(2.6f,-.3f,.01f,-.4f))),
    Beat.REBUT to listOf(
        listOf(C(0f,.85f,.02f,-.11f),C(1.12f,.23f,.24f,.27f)),
        listOf(C(0f,.87f,-.06f,-.49f,.72f,.13f),C(.81f,.18f,.24f,.34f,.24f,-.13f,true),C(1.51f,.11f,.04f,.25f,.46f)),
        listOf(C(0f,-1.04f,-.025f,.46f,.38f),C(1.39f,-.12f,.22f,blink=true))),
    Beat.CLOCK to listOf(
        listOf(C(0f,.45f,.31f,.27f),C(1.73f,.86f,.02f)),
        listOf(C(.15f,.24f,.3f,.43f),C(1.2f,.83f,.06f,.34f,.33f)),
        listOf(C(0f,-.43f,.07f,-.2f,.41f),C(1.39f,-.34f,.28f,-.34f,blink=true))),
    Beat.RISE to listOf(
        listOf(C(0f,.31f,.04f,.28f,.58f),C(1.48f,.7f,-.16f,.17f)),
        listOf(C(0f,-.72f,.02f,.47f),C(1.15f,.27f,-.24f,.21f,.35f)),
        listOf(C(0f,-.69f,.05f,-.31f),C(1.48f,-.35f,.23f))),
    Beat.DAWN to listOf(
        listOf(C(0f,.39f,-.11f,.41f,.66f),C(1.24f,.64f,.24f,.27f,.57f),C(2.8f,.32f,.06f)),
        listOf(C(.18f,-.7f,.01f,.36f),C(1.48f,.38f,.28f,.62f,.45f,.12f)),
        listOf(C(.45f,-.82f,.06f,-.26f),C(1.96f,-.17f,.24f,.08f,.27f))),
    Beat.CHANT to listOf(
        listOf(C(0f,.49f,-.32f,.26f,.7f,-.08f),C(1.32f,.65f,-.24f,.57f,.51f),
            C(2.28f,.43f,-.3f,-.31f,.19f,-.03f,true),C(3.51f,.35f,-.21f,.25f,.38f),C(4.78f,.62f,-.12f,-.21f,.18f)),
        listOf(C(.28f,.23f,-.38f,.41f,.13f,.14f),C(1.42f,-.91f,.03f,.39f,.51f,-.1f),
            C(2.93f,-.74f,.17f,-.29f,.24f,blink=true),C(4.12f,-.89f,.06f,.53f,.28f)),
        listOf(C(.42f,-.31f,-.29f,.18f,.13f),C(2.49f,-.41f,-.06f,-.52f,.62f,.06f,true),
            C(3.99f,-.88f,.03f,.25f,.18f))),
    // The three listeners break at different times. Granny hides the cuff,
    // Liao follows the twitch, the ferryman checks the raised hand last.
    Beat.CUT to listOf(
        listOf(C(0f,.27f,-.06f,.91f,.81f,-.14f,true),C(.24f,.34f,.02f,-.56f,-.73f,.12f),
            C(.91f,.61f,.44f,-.51f,-.93f,-.09f),C(1.67f,.27f,.04f,.38f,-.44f),C(2.74f,.66f,.4f,-.39f,-.36f)),
        listOf(C(.11f,.08f,.01f,.88f,.67f,.17f),C(.67f,-1f,.14f,.54f,.41f,-.19f),
            C(1.73f,.16f,.17f,.25f,.34f,.11f,true),C(2.41f,-.93f,.24f,.67f,.59f,-.12f)),
        listOf(C(.35f,-.31f,-.04f,-.65f,.86f,.11f,true),C(.82f,-.24f,.1f,.64f,.31f,-.13f),
            C(1.56f,-.27f,.22f,.36f,-.24f,.09f),C(2.78f,-.84f,.02f,-.42f,.24f))),
    Beat.ECHO to listOf(
        listOf(C(0f,.56f,.42f,-.73f,-.82f,.11f),C(.57f,.68f,.46f,.64f,.43f,-.16f,true),C(1.13f,.35f,.33f,-.77f,-.5f)),
        listOf(C(.05f,-.94f,.18f,.86f,.71f,-.13f),C(.49f,-.56f,.29f,.63f,.98f,.17f),
            C(1.12f,-.19f,.39f,.49f,.45f,-.08f)),
        listOf(C(.21f,-1f,.11f,-.47f,.55f),C(.84f,-.76f,.22f,.51f,.88f,.17f,true),C(1.36f,-.49f,.34f,-.33f))),
    Beat.CAUGHT to listOf(
        listOf(C(0f,.43f,.32f,-.58f,-.47f),C(.92f,.97f,.01f,.31f,.26f),C(2.1f,.34f,.26f,-.28f,-.39f,blink=true)),
        listOf(C(0f,-.86f,.02f,.69f,.29f),C(1.53f,.11f,.02f,-.54f,.57f,-.15f),C(3.26f,-.75f,.28f,.75f,.95f,.07f)),
        listOf(C(0f,-.54f,.28f),C(.78f,-.97f,.03f,-.68f,.49f,-.16f),C(2.91f,-.22f,.09f,.44f))),
    Beat.HEARD to listOf(
        listOf(C(0f,.32f,.32f,-.43f,-.22f),C(1.17f,.84f,.04f,-.33f,.22f,blink=true)),
        listOf(C(0f,-.17f,.28f,.47f,.58f),C(1.38f,-.95f,.03f,-.41f,.47f,.15f),C(2.9f,.11f,.07f,.67f,.74f,-.09f)),
        listOf(C(.24f,-.74f,.02f,.47f,.28f),C(2.41f,-.46f,.28f,-.39f,.6f))),
    Beat.LEAF to listOf(
        listOf(C(0f,.44f,.29f,-.47f,-.29f,blink=true)),
        listOf(C(.11f,-.13f,.34f,.62f,.66f,.14f),C(1.17f,-.78f,.03f)),
        listOf(C(.16f,-.56f,.22f,.21f,.28f))))+leafScore()

// Private words do not cue the bystanders. They can see the exchange,
// but only follow the shared blades once they are laid out on the mat.
private fun leafScore():Map<Beat,List<List<C>>>{
    val sew=listOf(C(0f,.31f,.37f,-.16f,-.4f),C(1.3f,.56f,.3f,.15f,.08f,blink=true),C(2.7f,.2f,.27f,-.28f,-.47f))
    val rope=listOf(C(0f,-.11f,.31f,-.21f,.45f),C(1.55f,.24f,.11f,-.17f,.24f,blink=true),C(2.8f,-.19f,.31f,-.29f))
    val listen=listOf(C(0f,.04f,.03f,.42f,.38f,.13f),C(1.22f,-.19f,.22f,.07f,.15f,-.08f))
    val left=listOf(C(0f,-.92f,.04f,.42f,.39f),C(1.09f,-.62f,.28f,-.28f,.61f,-.18f),C(2.44f,-.94f,.02f,.6f))
    val suspicion=listOf(C(.16f,-.94f,.02f,-.46f,.22f),C(1.29f,-.7f,.24f,-.46f,.67f,.08f,true))
    val withhold=listOf(C(0f,.18f,.28f,-.43f,-.57f),C(.45f,-.39f,.03f,-.31f,-.92f,-.12f,true),
        C(1.61f,.29f,-.02f,.41f,-.52f,.06f),C(2.58f,.06f,.39f,-.59f,-.73f))
    fun aside(vararg track:C)=listOf(sew,track.toList(),rope)
    val watch=listOf(sew,listen,suspicion)
    return mapOf(
        Beat.INVITE to aside(C(0f,-.92f,.09f,.5f,.26f),C(.37f,.81f,.05f,.13f,.51f,blink=true),
            C(.72f,.07f,.07f,-.22f,.94f,-.23f),C(1.43f,-.15f,.03f,.61f,.45f)),
        Beat.BARGAIN to aside(C(0f,.34f,-.27f,.4f,.07f,.19f),C(1.34f,.11f,.07f,-.31f,.67f,-.12f),
            C(2.47f,.04f,-.05f,.68f,.99f,.12f),C(3.55f,.08f,.06f,.31f,.47f,-.09f,true)),
        Beat.COUNTER to aside(C(0f,.11f,.04f,.68f,.42f),C(.43f,.76f,.13f,-.61f,.07f,-.16f,true),
            C(1.91f,.09f,.12f,-.28f,.19f,.23f)),
        Beat.CONFIDE to aside(C(0f,.07f,.16f,-.2f,.85f,-.19f),C(.82f,-.94f,.26f,.34f,.43f),
            C(1.58f,.06f,.06f,.52f,.9f,-.22f,true),C(2.9f,-.52f,.21f,-.32f,.61f),C(3.85f,.09f,.04f,.41f)),
        Beat.REFUSED to aside(C(0f,-.38f,.13f,-.47f,.29f,-.17f,true),C(.97f,.72f,.22f,-.3f,-.17f),C(2.2f,.21f,.34f)),
        Beat.BLOW to listOf(sew,listOf(C(0f,.12f,.31f,.45f,.65f,.13f),C(.72f,.22f,.14f,.69f,.91f,-.13f)),rope),
        Beat.AGAIN to listOf(withhold,listOf(C(0f,.17f,.31f,.61f,.7f),C(.57f,-.91f,.01f,.54f,.59f,.14f,true)),suspicion),
        Beat.MOTHER to listOf(withhold,left,suspicion),
        Beat.HIDE to listOf(listOf(C(0f,.16f,.37f,.41f,-.87f,-.16f),C(.49f,.74f,.03f,-.68f,-.44f,.11f,true),
            C(1.39f,.28f,.05f,.47f,-.89f),C(2.33f,-.51f,.12f,-.41f,-.63f)),left,suspicion),
        Beat.SCAR to listOf(listOf(C(0f,.13f,.42f,-.53f,-.68f,blink=true),C(.81f,.52f,.34f,.18f,.71f,.16f),
            C(2.45f,.31f,.02f,.44f,.37f,-.15f),C(3.57f,.26f,.26f,-.38f)),left,suspicion),
        Beat.GIVE to listOf(listOf(C(0f,-.39f,.2f,-.47f,-.45f,blink=true),C(1.12f,.17f,.24f,.22f,.92f),
            C(2.73f,.38f,.02f,.45f,.18f,-.13f),C(4.45f,.44f,.36f,-.56f)),left,suspicion),
        Beat.JOIN to watch,
        Beat.PAST to listOf(listOf(C(0f,.29f,.35f,-.56f,-.62f,blink=true),C(1.49f,.36f,.04f,.17f,.26f),
            C(3.1f,.49f,.27f,-.46f,-.48f,.12f)),left,suspicion),
        Beat.ONCE to listOf(sew,left,suspicion),
        Beat.SAIL to listOf(sew,listen,listOf(C(0f,-.17f,.24f,-.62f,.89f),C(.81f,-.41f,.03f,.42f,.52f,-.11f))),
        Beat.STREET to listOf(sew,left,listOf(C(0f,-.38f,.04f,-.43f,.51f),C(1.18f,.22f,.24f,.23f,-.29f,blink=true),C(2.6f,-.26f,.03f,.45f,.59f))),
        Beat.ORCHARD to listOf(sew,listen,listOf(C(0f,-.92f,.02f,.14f,.58f),C(1.24f,-.41f,.04f,.51f,.27f,.12f,true))),
        Beat.STANCE to watch,
        Beat.RECONSIDER to aside(C(0f,.12f,-.04f,-.63f,.71f,.15f),C(.9f,.11f,.19f,-.36f,.1f,-.21f, true)),
        Beat.KEPT to aside(C(0f,.16f,.03f,.43f,.49f,.22f),C(.91f,.07f,-.19f,.63f,.69f,-.18f,true)),
        Beat.BROKE to aside(C(0f,.12f,.04f,-.52f,.65f),C(.96f,-.27f,.32f,-.62f,-.18f,-.23f,true),C(2.32f,.89f,.15f,-.43f)),
        Beat.EXPOSE to listOf(
            listOf(C(0f,.16f,.28f),C(.64f,.84f,-.08f,.79f,-.67f,blink=true),C(1.4f,.58f,.09f,-.52f,-.74f),C(3.6f,.1f,.17f,-.28f)),
            listOf(C(0f,-.41f,.28f,-.45f,-.42f),C(.44f,.03f,-.14f,.73f,.97f),C(1.93f,.84f,.03f,.22f,.48f),C(3.23f,.04f,.07f,-.69f,.87f,blink=true)),
            listOf(C(0f,-.24f,.21f),C(.88f,-.94f,.08f,-.44f,.36f),C(2.9f,-.13f,-.05f,.62f,.71f))),
        Beat.RESULT to watch,
        Beat.STAIRS to listOf(sew,left,listOf(C(0f,-.8f,.29f,.38f,.86f),C(2.5f,-.19f,.05f))),
        Beat.FAITH to aside(C(0f,.31f,.11f,.4f,.06f),C(.61f,.03f,-.1f,.63f,.95f,.18f),C(2.1f,.13f,.32f,.29f,.81f)),
        Beat.DISTANCE to aside(C(0f,.09f,.15f,.15f,.66f),C(.41f,-.73f,.26f,-.65f,-.34f,-.16f,true),C(2f,-.4f,.31f,-.46f,-.57f)),
        Beat.SCOLD to listOf(listOf(C(0f,.28f,.31f),C(.31f,.98f,-.13f,.67f,-.59f,.09f,true),C(1.57f,.36f,.05f,-.32f)),
            listOf(C(0f,.64f,.09f,.71f,.32f),C(.39f,.02f,-.13f,-.79f,.98f,-.08f),C(1.73f,-.07f,.04f,-.49f,.27f,blink=true)),suspicion),
        Beat.FREE to watch,Beat.SEED to listOf(sew,listOf(C(0f,.07f,.32f,.61f,.91f),C(1.28f,.43f,.42f,.28f,.71f)),rope),
        Beat.SILENT to listOf(sew,listOf(C(0f,.19f,.05f,-.51f,-.49f),C(.76f,.89f,.35f,-.19f,-.33f,.11f,true)),rope),
        // A tap, an echo, then he looks up to ask where she'll sleep tonight.
        Beat.CRADLE to listOf(
            listOf(C(.35f,.81f,.02f),C(2.61f,.37f,.31f,-.4f,-.41f,blink=true)),
            listOf(C(.17f,.96f,-.07f,.31f),C(1.96f,.26f,.27f,-.16f,.08f,-.16f),
                C(4.85f,.79f,-.04f,.33f,blink=true)),
            listOf(C(0f,-.52f,.29f,-.24f,.08f,-.09f),C(1.42f,-.31f,.32f,.27f,.22f),
                C(3.28f,-.67f,.21f,-.24f,-.15f,.06f,true),C(4.62f,-.28f,.01f,.52f,.17f,-.07f))),
        Beat.FERRY to listOf(sew,listen,listOf(C(0f,-.29f,.02f,-.15f,.26f),
            C(1.19f,-.63f,.27f,-.39f,.37f,blink=true),C(2.34f,-.41f,.23f,.35f,.6f),
            C(3.24f,-.27f,.33f,-.26f,-.14f,-.09f))),
        Beat.HELP to listOf(sew,listen,listOf(C(0f,-.5f,.26f,.58f,.94f),C(1.64f,-.32f,.05f,.25f,.55f))),
        Beat.ALONE to listOf(sew,listOf(C(.16f,.96f,-.1f,.45f,.12f,-.09f),
            C(1.44f,.64f,.28f,-.29f,blink=true),C(2.73f,.12f,.24f,-.18f)),
            listOf(C(0f,-.27f,.34f,-.38f,-.1f,-.08f),C(1.21f,-.36f,.03f,.24f,.23f,blink=true),
                C(2.44f,-.62f,.25f,-.2f,.12f),C(3.87f,-.31f,.06f,.34f,-.05f,-.12f))),
        Beat.MOOR to watch,
        Beat.EBB to listOf(withhold,listOf(C(0f,.04f,.31f),C(2f,.31f,.41f,.87f,.42f,.13f,true)),suspicion),
        Beat.SISTER to listOf(withhold,left,rope),Beat.GRANNY to listOf(withhold,left,suspicion),
        Beat.TOLD to listOf(listOf(C(0f,.26f,.24f,-.43f,-.42f),C(.97f,.43f,-.02f,.39f,.42f,.08f,true),
            C(2.86f,.58f,.22f,-.45f,-.17f)),left,suspicion),Beat.DENY to listOf(withhold,left,suspicion),
        Beat.FELT to listOf(withhold,left,rope),Beat.PULSE to watch,Beat.EAR to listOf(sew,listen,rope),
        Beat.CROSSING to watch)+rootScore()+tideScore()
}
private fun tideScore():Map<Beat,List<List<C>>> = Beat.entries.filter{it.finale}.associateWith{k->
    if(k==Beat.BITE)return@associateWith listOf(
        listOf(C(0f,.46f,.22f),C(.48f,.79f,-.19f,.39f,.23f),C(1.44f,.6f,.07f,.16f,.12f,-.09f,true)),
        listOf(C(0f,.3f,.29f),C(.18f,.82f,-.16f,.73f,.54f,.19f),C(1.05f,.75f,.05f,.22f,-.12f,-.16f,true),C(2.29f,.04f,.08f,.57f)),
        listOf(C(0f,-.46f,.31f),C(.71f,-.85f,-.14f,.52f,.13f),C(1.71f,-.56f,.23f,-.16f,.44f,.05f,true)))
    (1..3).map{id->
        val home=listOf(0f,.29f,.02f,-.35f)[id]
        val other=when(k){
            Beat.PAGEOPEN,Beat.WRIST,Beat.SCHOOL->.8f
            Beat.ECHOOPEN,Beat.LETTEREND->-.84f
            Beat.OFFERS,Beat.TERMS,Beat.SONGEND->when(id){1->.83f;else->-.52f}
            else->home
        }
        val speaking=id==k.actor
        val lag=if(speaking)0f else listOf(0f,.46f,.14f,.31f)[id]
        val confess=k==Beat.PAGEOPEN||k==Beat.ECHOOPEN
        listOf(C(0f,home,.26f,-.21f),C(lag+.08f,if(speaking)home else other,
            if(speaking&&confess).39f else .047f,if(speaking&&confess)-.56f else .39f,
            if(speaking).71f else -.16f,if(id==2).18f else -.08f,true),
            C(lag+1.18f,if(speaking)home else other,.05f,if(speaking).29f else -.13f,
                if(speaking&&confess)-.73f else .22f,-.08f),
            C(lag+2.57f,home,.19f,-.22f,.16f,blink=true))
    }
}
private fun rootScore():Map<Beat,List<List<C>>>{
    // The name on the rim reaches the three players at different times.
    val hem=listOf(C(0f,.34f,.35f,-.43f,-.74f),C(.86f,.17f,.23f,-.09f,-.32f,blink=true),C(2.41f,.64f,.16f,-.33f,-.69f))
    val child=listOf(C(0f,-.21f,.34f,-.32f,.23f),C(1.28f,-.5f,.15f,.21f,-.43f),C(3.13f,-.14f,.28f,.17f,.38f,blink=true))
    val flame=listOf(C(0f,-.41f,.33f,.45f,.54f),C(.74f,.15f,.23f,.23f,.19f,.16f),C(2.46f,.71f,.14f,.43f,.62f))
    val ask=listOf(C(0f,-.54f,.32f,-.26f,.27f),C(.52f,.06f,-.06f,.74f,.97f,.21f),C(2.44f,.03f,.02f,.38f,.59f,-.14f,true))
    val shrink=listOf(C(0f,.18f,.1f,.46f,.59f),C(.41f,-.38f,.24f,-.47f,-.42f,-.21f,true),C(1.45f,-.73f,.34f,-.64f,-.78f))
    val offer=listOf(C(0f,.32f,.38f,-.62f,-.78f),C(.66f,.26f,.2f,.18f,.22f,blink=true),C(1.51f,.21f,.21f,.48f,.97f),C(3.25f,.48f,.08f,.26f,.33f))
    val hold=listOf(C(0f,-.11f,.36f,-.35f,-.53f),C(1.08f,-.63f,.03f,.47f,.65f),C(1.88f,-.41f,.28f,.21f,.94f,.06f,true))
    val lift=listOf(
        listOf(C(0f,.42f,.38f,-.48f,-.66f),C(.79f,.73f,-.38f,.96f,-.83f,.16f,true),C(2.51f,.39f,-.22f,.61f,-.08f)),
        listOf(C(0f,.11f,.32f),C(.22f,-.67f,-.27f,.95f,.86f,.19f),C(1.35f,-.23f,-.47f,.39f,.62f,-.21f,true)),
        listOf(C(0f,-.36f,.24f,.32f,.52f),C(.63f,-.12f,.39f,-.49f,-.22f),C(1.37f,-.86f,-.36f,.82f,.15f,-.09f,true)))
    val lamp=listOf(hem,flame,child)
    // The sound comes from the bell in front. The reply comes from the
    // mountain behind them, then each checks a different person.
    val ringing=listOf(
        listOf(C(0f,.35f,.36f,-.32f,-.27f),C(.48f,.18f,.28f,-.45f,-.71f,.09f,true),
            C(1.48f,.86f,-.23f,.92f,-.81f,.13f),C(2.69f,.71f,-.13f,.48f,-.64f)),
        listOf(C(0f,.08f,.27f),C(.25f,.34f,.15f,.85f,-.6f,-.13f),
            C(.83f,.98f,-.29f,.97f,.71f,.18f),C(1.96f,.82f,-.08f,.43f,.37f,-.13f,true)),
        listOf(C(0f,-.37f,.27f),C(.74f,-.16f,.35f,-.51f,-.38f),
            C(1.87f,-.91f,-.26f,.75f,.24f,-.08f,true),C(2.82f,-.78f,-.11f,.44f,.4f)))
    val reply=listOf(
        listOf(C(0f,.71f,-.13f,.48f,-.64f),C(.56f,.34f,.19f,-.11f,-.37f,-.12f,true),
            C(1.53f,.22f,-.03f,.54f,.71f,.11f),C(2.68f,.73f,-.16f,.32f,.19f)),
        listOf(C(0f,.82f,-.08f,.43f,.37f,-.13f),C(.24f,.04f,.12f,.81f,.83f,.2f),
            C(1.11f,.11f,-.08f,.34f,.4f,-.17f,true),C(1.89f,.92f,-.22f,.53f,.12f,.14f)),
        listOf(C(0f,-.78f,-.11f,.44f,.4f),C(.81f,-.53f,.38f,-.23f,-.18f,.06f,true),
            C(1.49f,-.58f,.16f,.05f,.42f),C(2.28f,-.83f,-.17f,.37f,.12f,-.07f)))
    val hush=listOf(hem,ask,child)
    val checkGranny=listOf(C(0f,.89f,-.09f,.29f),C(.84f,-.89f,.09f,.54f,.28f,-.11f,true),C(2.51f,-.47f,.21f,-.38f))
    return mapOf(Beat.DESCEND to lamp,Beat.LANTERN to lamp,Beat.LEAFASK to hush,Beat.OATH to hush,
        Beat.FOLDED to listOf(hem,shrink,child),Beat.INKMAIL to lamp,Beat.LETTERS to listOf(offer,flame,child),
        Beat.HIDDEN to listOf(hem,shrink,child),Beat.BRACE to lamp,Beat.BRACED to listOf(hem,flame,hold),
        Beat.SOLO to lamp,Beat.UNWRAP to lamp,Beat.CALLNAME to listOf(hem,ask,hold),Beat.TOLL to lamp,
        Beat.RING to ringing,Beat.HELLO to reply,Beat.FIRST to hush,Beat.HOLDWORD to listOf(hem,shrink,child),
        Beat.SONG to listOf(reply[0],listOf(C(0f,.13f,.08f,.28f),C(.18f,1.01f,-.18f,.83f,.67f,.1f),
            C(2.16f,.79f,.05f,.39f,.33f,-.09f,true),C(3.34f,.12f,.26f,.14f,-.14f)),reply[2]),
        Beat.MAIL to listOf(offer,checkGranny,reply[2]),
        Beat.MISSING to listOf(hem,checkGranny,reply[2]),Beat.GIRL to listOf(reply[0],reply[1],
            listOf(C(0f,-.67f,.08f),C(.43f,-.96f,-.23f,.68f,.26f,-.08f),C(2.13f,-.19f,.38f,-.27f,-.43f,.06f,true),
                C(3.64f,-.87f,-.15f,.46f,.54f))),
        Beat.DISMAY to listOf(hem,shrink,child),Beat.WHEN to lift,Beat.WISH to lamp)
}
private fun syllables(beat:Beat):List<Float>{
    if(beat==Beat.CHANT)return listOf(.04f,.29f,.54f,.8f,1.38f,1.67f,2.27f,2.51f,2.75f,3f,3.57f,3.79f,4f,4.21f,4.42f,4.65f,4.86f)
    val starts=mutableListOf<Float>()
    var time=.12f
    for(c in beat.line)when(c){
        '。','？','！'->time+=.32f
        '，','…'->time+=.19f
        else->{starts.add(time);time+=when{beat>=Beat.INVITE->if(beat.actor==1).224f else .197f;beat==Beat.CAUGHT||beat==Beat.HEARD->.211f;beat.actor==1->.168f;beat.actor==2->.126f;else->.14f}}
    }
    return starts
}
private val words=Beat.entries.associateWith(::syllables)
private fun pulse(x:Float,w:Float)=if(x<0||x>=w)0f else sin(HALF_TURN*x/w)
internal fun sisterVoice(k:Beat,age:Float):Float{
    if(k.actor!=4||!(k.roots||k==Beat.SHORE||k>=Beat.DIVIDE))return 0f
    val onset=words.getValue(k).lastOrNull{it<=age}?:return 0f
    return pulse(age-onset,.183f)*(.74f+.26f*cos(onset*17f))
}
internal class Acting(private val id:Int){
    var yaw=when(id){1->.31f;2->.04f;else->-.35f}
    var pitch=.08f;var cant=0f;var arm=0f;var lift=0f
    var gaze=0f;var down=0f;var lid=1f;var speech=0f;var breath=0f
    private var glance=yaw
    fun tick(beat:Beat,age:Float,t:Float,dt:Float,publicTicket:V?,side:Int=1,d:Desk?=null,recorded:Float?=null){
        val track=score.getValue(beat)[id-1]
        val cue=track.lastOrNull{it.at<=age}
        if(cue==null){speech*=exp(-25f*dt);lid=1f;return}
        val elapsed=age-cue.at
        if(beat==Beat.CUT&&id==1)speech=0f
        val at=words.getValue(beat)
        val syllable=at.indexOfLast{it<=age}
        val wordTime=if(syllable>=0)age-at[syllable] else -1f
        val voice=if(beat.actor==id)pulse(wordTime,.127f) else 0f
        val volume=if(beat in Beat.INVITE..Beat.CONFIDE).59f else 1f
        val opening=if(beat.actor!=id)0f else volume*(recorded?: (voice*(if(syllable%3==0)1f else .76f)))
        speech+=(opening-speech)*(1-exp(-30f*dt))
        val settle=if(beat==Beat.RING)1f else (1f-(age-at.last()-.51f)*.72f).coerceIn(0f,1f)
        val palm=beat==Beat.CUT&&when(id){1->age<.55f;2->age<.63f;else->age<2.42f}
        val glanceAt=when{
            id==3&&beat==Beat.CRADLE&&age<3.63f->.025f
            id==3&&beat==Beat.FERRY&&age>1.13f->.025f
            id==3&&beat==Beat.ALONE&&age !in 1.12f..2.56f->-.058f
            id==3&&beat==Beat.MOOR&&publicTicket==null&&d?.helper==false->-.058f
            palm->cue.yaw+(if(side==1).174f else -.174f)
            publicTicket!=null->when(id){1->.44f;2->.12f;else->-.52f}+publicTicket.x*.34f
            else->cue.yaw
        }
        glance+=(glanceAt-glance)*(1-exp(-27f*dt))
        gaze=(glance-yaw+.29f*glance).coerceIn(-1f,1f)
        val tilt=if(publicTicket==null)cue.pitch else .28f-publicTicket.y*.095f
        down=(tilt-pitch+.42f*tilt).coerceIn(-.35f,.35f)
        val speed=when(id){1->4.2f;2->7.8f;else->4.9f}
        val f=1-exp(-speed*dt)
        if(elapsed>.078f||publicTicket!=null){
            yaw+=(glanceAt-yaw)*f
            pitch+=(tilt-pitch)*f
        }
        breath=sin(t*(if(id==2)2.26f else 1.56f)+id*1.31f)*.011f
        val blink=max(if(cue.blink)pulse(elapsed,.18f) else 0f,pulse((t+id*.91f)%(3.32f+id*.56f),.165f))
        lid=(1f-.979f*blink)*(1f+lift*.42f)
        lift+=(cue.brow*(.37f+.63f*settle)-lift)*f
        cant+=(cue.cant*(.44f+.56f*settle)-cant)*f
        val knock=when{
            id==3&&beat==Beat.ASK->.34f*(pulse(age-1.3f,.19f)+pulse(age-1.63f,.19f))
            id==2&&beat==Beat.SIGHT&&publicTicket!=null->.58f*exp(-7*publicTicket.x*publicTicket.x)
            else->0f
        }
        arm+=(cue.arm*settle+knock-arm)*(1-exp(-dt*7.6f))
        if(beat.finale&&d!=null){
            val c=d.council
            if(beat==Beat.COVER){
                // Everyone looks down, whether or not they agreed to exchange.
                val hide=pulse(age-.1f*id,1.9f)
                pitch+=.31f*hide*f;arm-=(arm+.52f)*hide*f
            }
            if(beat==Beat.PAGEOPEN||beat==Beat.ECHOOPEN){
                val echo=beat==Beat.ECHOOPEN
                val betrayed=c.disclosed(3-id,echo)
                val accused=(0..3).count{c.suspect(it,echo)==id}
                val flinch=pulse(age-.14f*id,if(betrayed)1.7f else 1.09f)
                if(betrayed){
                    yaw+=((if(id==3)-.63f else if(id==1).75f else -.77f)-yaw)*flinch*f
                    arm+=(-.91f-arm)*flinch*f;lift-=.72f*flinch*f
                    lid*=1f-.72f*pulse(age-.14f*id,.21f)
                }else if(accused>0){
                    pitch+=.057f*accused*flinch*f;lift-=.12f*accused*flinch*f
                }
            }
            if(beat==Beat.TIE)lift+=.54f*f*pulse(age-id*.18f,1.21f)
            if(beat>=Beat.ISLAND){
                val recoil=c.broken(id)||id==2&&c.lostTrust||id==3&&d.lend&&!c.deed(0)
                val turn=if(c.orchard).42f else -.42f
                if(beat<=Beat.DEBTS)yaw+=(turn-yaw)*f
                if(recoil){lift-=.57f*f;pitch+=.18f*f;arm+=(-.8f-arm)*f}
                else if(c.deed(id)){lift+=.22f*f;arm+=(.72f-arm)*f}
                if(beat==Beat.DIVIDE&&publicTicket==null){
                    val look=pulse(age-.15f*id,2.65f)
                    yaw+=(.48f-.18f*id-yaw)*look*f
                }
            }else if(beat in Beat.SEALED..Beat.VOICES&&c.signed(id))arm+=(.56f-arm)*f
        }
        if(beat.roots&&d!=null){
            if(id==1&&!d.letters&&beat in Beat.HIDDEN..Beat.TOLL)arm+=(-.73f-arm)*f
            if(id==2&&d.trust in listOf(Beat.DISTANCE,Beat.SCOLD)&&beat in Beat.LEAFASK..Beat.OATH){
                cant-=.142f*f;lift-=.55f*f;arm+=(-.2f-arm)*f
            }
            if(id==3&&beat in Beat.BRACED..Beat.TOLL)arm+=((if(d.braced).96f else -.55f)-arm)*f
            if(beat==Beat.RING&&id!=1){
                val twitch=pulse(age-if(id==2).24f else .73f,.23f)
                lid*=1-.94f*twitch;pitch-=.16f*twitch*f
            }
            if(beat==Beat.HELLO&&id==1&&!d.letters){
                val avoid=pulse(age-.41f,2.38f)
                pitch+=(.49f-pitch)*avoid*f
                lift+=(-.82f-lift)*avoid*f
            }
        }
        if(beat.bridge&&d!=null){
            val f=1-exp(-dt*6)
            // No reaction to a private breach from anyone except Liao.
            if(id==2&&beat in Beat.CRADLE..Beat.SISTER){
                val cold=d.trust==Beat.DISTANCE||d.trust==Beat.SCOLD
                if(cold){cant-=.073f*f;lift-=.47f*f;arm+=(-.58f-arm)*f}
                else if(d.guideKnot){arm+=(.64f-arm)*f;lift+=.21f*f}
            }
            if(id==3&&beat in Beat.FERRY..Beat.MOOR){
                if(d.exposed&&!d.lend){lift-=.5f*f;cant-=.083f*f}
                if(beat==Beat.MOOR)arm+=((if(d.helper).91f else -.47f)-arm)*f
            }
            if(id==1&&d.checkedScar&&beat in Beat.SISTER..Beat.GRANNY)arm+=(-.81f-arm)*f
            if(beat==Beat.PULSE&&d.rope.listening){
                val thump=pulse(d.rope.contact-.66f-.046f*id,.145f)
                pitch-=.02f*thump*f;lift+=.45f*thump*f
            }
        }
    }
}
