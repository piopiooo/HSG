export interface PhoneticInfo {
  ipa?: string;
  us?: string;
  uk?: string;
  au?: string;
}

export const ROOT_PHONETICS: Record<string, PhoneticInfo> = {
  "announce": {
    "ipa": "/əˈnaʊns/"
  },
  "agree": {
    "ipa": "/əˈɡɹi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/agree-us.mp3"
  },
  "act": {
    "ipa": "/æk/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/act-us.mp3"
  },
  "amaze": {
    "ipa": "/əˈmeɪz/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/amaze-us.mp3"
  },
  "appear": {
    "ipa": "/əˈpiːɹ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/appear-us.mp3"
  },
  "advertise": {
    "ipa": "/ˈadvə(ɹ)taɪz/"
  },
  "admire": {
    "ipa": "/ədˈmaɪə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/admire-us.mp3"
  },
  "achieve": {
    "ipa": "/əˈtʃiːv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/achieve-us.mp3"
  },
  "apply": {
    "ipa": "/əˈplaɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/apply-1-us.mp3"
  },
  "consider": {
    "ipa": "/kənˈsɪdə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/consider-us.mp3"
  },
  "define": {
    "ipa": "/dɪˈfaɪn/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/define-us.mp3"
  },
  "create": {
    "ipa": "/kɹiːˈeɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/create-us.mp3"
  },
  "describe": {
    "ipa": "/dəˈskɹaɪb/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/describe-us.mp3"
  },
  "destroy": {
    "ipa": "/dɪˈstɹɔɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/destroy-us.mp3"
  },
  "attract": {
    "ipa": "/əˈtɹækt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/attract-uk.mp3"
  },
  "contribute": {
    "ipa": "/kənˈt(ʃ)ɹɪb.juːt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/contribute-us.mp3"
  },
  "depend": {
    "ipa": "/dɪˈpɛnd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/depend-us.mp3"
  },
  "develop": {
    "ipa": "/dɛˈvɛ.ləp/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/develop-us.mp3"
  },
  "differ": {
    "ipa": "/ˈdɪfə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/differ-us.mp3"
  },
  "discuss": {
    "ipa": "/dɪsˈkʊs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/discuss-us.mp3"
  },
  "decide": {
    "ipa": "/dɪˈsaɪd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/decide-us.mp3"
  },
  "excite": {
    "ipa": "/ɪkˈsaɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/excite-us.mp3"
  },
  "enjoy": {
    "ipa": "/ənˈd͡ʒɔɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/enjoy-us.mp3"
  },
  "discover": {
    "ipa": "/dɪsˈkʊvə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/discover-us.mp3"
  },
  "encourage": {
    "ipa": "/ɪnˈkʌɹɪdʒ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/encourage-us.mp3"
  },
  "argue": {
    "ipa": "/ˈɑː.ɡjuː/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/argue-us.mp3"
  },
  "approve": {
    "ipa": "/əˈpɹuːv/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/approve-uk.mp3"
  },
  "environment": {
    "ipa": "/-mɪnt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/environment-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/environment-uk.mp3"
  },
  "fashion": {
    "ipa": "/ˈfæʃən/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/fashion-us.mp3"
  },
  "nerve": {
    "ipa": "/nɛɾv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/nerve-us.mp3"
  },
  "calculate": {
    "ipa": "/ˈkælkjəleɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/calculate-us.mp3"
  },
  "humour": {
    "ipa": "/ˈhjuː.mə(ɹ)/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/humour-us.mp3"
  },
  "expense": {
    "ipa": "/ɪkˈspɛns/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/expense-us.mp3"
  },
  "inspire": {
    "ipa": "/ɪn.ˈspaɪə(ɹ)/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/inspire-uk.mp3"
  },
  "improve": {
    "ipa": "/ɪmˈpɹuːv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/improve-us.mp3"
  },
  "nutrition": {
    "ipa": "/njuːˈtɹɪ.ʃən/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/nutrition-us.mp3"
  },
  "resist": {
    "ipa": "/ɹəˈzɪst/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/resist-us.mp3"
  },
  "reward": {
    "ipa": "/ɹəˈwɔːd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/reward-us.mp3"
  },
  "abolish": {
    "ipa": "/əˈbɒlɪʃ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/abolish-us.mp3"
  },
  "assess": {
    "ipa": "/əˈsɛs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/assess-us.mp3"
  },
  "allege": {
    "ipa": "/əˈlɛdʒ/"
  },
  "apologise": {
    "ipa": "/əˈpɒləˌdʒaɪz/"
  },
  "deter": {
    "ipa": "/dɪˈtɜː(ɹ)/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/deter-us.mp3"
  },
  "discriminate": {
    "ipa": "/dɪsˈkɹɪmɪneɪt/"
  },
  "fascinate": {
    "ipa": "/ˈfæsɪneɪt/"
  },
  "believe": {
    "ipa": "/bɪˈliːv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/believe-us.mp3"
  },
  "benefit": {
    "ipa": "/ˈbɛn.ɪ.fɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/benefit-us.mp3"
  },
  "arrange": {
    "ipa": "/əˈɹeɪndʒ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/arrange-us.mp3"
  },
  "care": {
    "ipa": "/kɛə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/care-us.mp3"
  },
  "celebrate": {
    "ipa": "/ˈsɛl.ə.bɹeɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/celebrate-us.mp3"
  },
  "choose": {
    "ipa": "/t͡ʃuːz/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/choose-1-us.mp3"
  },
  "compete": {
    "ipa": "/kəm.ˈpiːt/"
  },
  "communicate": {
    "ipa": "/kəˈmjuːnɪkeɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/communicate-us.mp3"
  },
  "complete": {
    "ipa": "/kəmˈpliːt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/complete-us.mp3"
  },
  "concentrate": {
    "ipa": "/ˈkɒn.sən.tɹeɪt/"
  },
  "confuse": {
    "ipa": "/kənˈfjuːz/"
  },
  "connect": {
    "ipa": "/kəˈnɛkt/"
  },
  "employ": {
    "ipa": "/ɛmˈplɔɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/employ-us.mp3"
  },
  "educate": {
    "ipa": "/ˈedʒɘkæet/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/educate-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/educate-uk.mp3"
  },
  "produce": {
    "ipa": "/pɹəˈdjuːs/",
    "au": "https://api.dictionaryapi.dev/media/pronunciations/en/produce-1-au.mp3"
  },
  "protect": {
    "ipa": "/pɹəˈtɛkt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/protect-us.mp3"
  },
  "prove": {
    "ipa": "/pɹuːv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/prove-1-us.mp3"
  },
  "publish": {
    "ipa": "/ˈpʌblɪʃ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/publish-us.mp3"
  },
  "recommend": {
    "ipa": "/ɹɛkəˈmɛnd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/recommend-us.mp3"
  },
  "reduce": {
    "ipa": "/ɹɪˈdjuːs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/reduce-us.mp3"
  },
  "relate": {
    "ipa": "/ɹiˈleɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/relate-us.mp3"
  },
  "rely": {
    "ipa": "/ɹɪˈlaɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/rely-us.mp3"
  },
  "repeat": {
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/repeat-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/repeat-uk.mp3"
  },
  "require": {
    "ipa": "/ɹɪˈkwaɪə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/require-us.mp3"
  },
  "satisfy": {
    "ipa": "/ˈsætɪsfaɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/satisfy-us.mp3"
  },
  "select": {
    "ipa": "/sɪˈlɛkt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/select-uk.mp3"
  },
  "serve": {
    "ipa": "/sɜːv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/serve-us.mp3"
  },
  "suggest": {
    "ipa": "/səˈdʒɛst/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/suggest-us.mp3"
  },
  "support": {
    "ipa": "/səˈpɔːt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/support-us.mp3"
  },
  "survive": {
    "ipa": "/səˈvʌɪv/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/survive-us.mp3"
  },
  "suspect": {
    "ipa": "/ˈsʌs.pɛkt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/suspect-us.mp3"
  },
  "healthy": {
    "ipa": "/ˈhɛl.θi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/healthy-us.mp3"
  },
  "high": {
    "ipa": "/haɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/high-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/high-uk.mp3"
  },
  "honest": {
    "ipa": "/ˈɒnɪst/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/honest-us.mp3"
  },
  "important": {
    "ipa": "/ɪmˈpɔːtənt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/important-us.mp3"
  },
  "independent": {
    "ipa": "/ɪndɪˈpɛndənt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/independent-us.mp3"
  },
  "happy": {
    "ipa": "/ˈhæpiː/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/happy-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/happy-uk.mp3"
  },
  "long": {
    "ipa": "/ˈlɔːŋ/",
    "au": "https://api.dictionaryapi.dev/media/pronunciations/en/long-au.mp3"
  },
  "modern": {
    "ipa": "/ˈmɒd(ə)n/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/modern-us.mp3"
  },
  "loyal": {
    "ipa": "/ˈlɔɪəl/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/loyal-uk.mp3"
  },
  "narrow": {
    "ipa": "/ˈnæɹəʊ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/narrow-us.mp3"
  },
  "natural": {
    "ipa": "/ˈnætʃəɹəl/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/natural-us.mp3"
  },
  "patient": {
    "ipa": "/ˈpeɪʃənt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/patient-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/patient-uk.mp3"
  },
  "necessary": {
    "ipa": "/ˈnɛsəsɹɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/necessary-us.mp3"
  },
  "popular": {
    "ipa": "/ˈpɒpjʊlə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/popular-us.mp3"
  },
  "possible": {
    "ipa": "/ˈpɒsɪbl̩/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/possible-us.mp3"
  },
  "proud": {
    "ipa": "/pɹaʊd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/proud-us.mp3"
  },
  "real": {
    "ipa": "/ɹiːl/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/real-1-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/real-1-uk.mp3"
  },
  "rich": {
    "ipa": "/ɹɪt͡ʃ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/rich-us.mp3"
  },
  "safe": {
    "ipa": "/seɪf/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/safe-us.mp3"
  },
  "value": {
    "ipa": "/ˈvæljuː/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/value-us.mp3"
  },
  "tour": {
    "ipa": "/tɔː(ɹ)/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/tour-us.mp3"
  },
  "victory": {
    "ipa": "/ˈvɪkt(ə)ɹi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/victory-us.mp3"
  },
  "wealth": {
    "ipa": "/wɛlθ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/wealth-us.mp3"
  },
  "youth": {
    "ipa": "/juθ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/youth-us.mp3"
  },
  "power": {
    "ipa": "/ˈpaʊ.ə(ɹ)/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/power-us.mp3"
  },
  "respect": {
    "ipa": "/ɹɪˈspɛkt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/respect-uk.mp3"
  },
  "courage": {
    "ipa": "/ˈkʌɹɪdʒ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/courage-us.mp3"
  },
  "poison": {
    "ipa": "/ˈpɔɪz(ə)n/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/poison-us.mp3"
  },
  "trouble": {
    "ipa": "/ˈtɹʌb(ə)l/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/trouble-us.mp3"
  },
  "hero": {
    "ipa": "/ˈhɛɹ.oʊ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/hero-us.mp3"
  },
  "athlete": {
    "ipa": "/ˈæθ.lit/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/athlete-us.mp3"
  },
  "doubt": {
    "ipa": "/dʌʊt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/doubt-us.mp3"
  },
  "energy": {
    "ipa": "/ˈɛnəd͡ʒi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/energy-us.mp3"
  },
  "fool": {
    "ipa": "/fuːl/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/fool-uk.mp3"
  },
  "habit": {
    "ipa": "/ˈhæbət/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/habit-us.mp3"
  },
  "mystery": {
    "ipa": "/ˈmɪstəɹi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/mystery-us.mp3"
  },
  "romance": {
    "ipa": "/ɹəˈmæns/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/romance-us.mp3"
  },
  "sense": {
    "ipa": "/sɛn(t)s/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/sense-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/sense-uk.mp3"
  },
  "skill": {
    "ipa": "/skɪl/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/skill-us.mp3"
  },
  "envy": {
    "ipa": "/ˈɛnvi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/envy-us.mp3",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/envy-uk.mp3"
  },
  "exhaust": {
    "ipa": "/ɪɡˈzɔːst/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/exhaust-us.mp3"
  },
  "experiment": {
    "ipa": "/ɛk.ˈspɛ.ɹɪ.mənt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/experiment-us.mp3"
  },
  "frighten": {
    "ipa": "/ˈfɹaɪtn̩/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/frighten-us.mp3"
  },
  "grow": {
    "ipa": "/ɡɹəʊ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/grow-us.mp3"
  },
  "guide": {
    "ipa": "/ɡaɪd/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/guide-us.mp3"
  },
  "hesitate": {
    "ipa": "/ˈhɛzɪteɪt/"
  },
  "identify": {
    "ipa": "/aɪˈdɛn.tɪ.faɪ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/identify-us.mp3"
  },
  "injure": {
    "ipa": "/ˈɪndʒə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/injure-us.mp3"
  },
  "aggression": {
    "ipa": "/əˈɡɹɛʃən/"
  },
  "adolescent": {
    "ipa": "/ˌædəˈlɛsənt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/adolescent-uk.mp3"
  },
  "advantage": {
    "ipa": "/ədˈvɑːn.tɪdʒ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/advantage-us.mp3"
  },
  "ambition": {
    "ipa": "/æmˈbɪ.ʃən/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/ambition-us.mp3"
  },
  "ambiguous": {
    "ipa": "/æmˈbɪɡjuəs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/ambiguous-us.mp3"
  },
  "anticipate": {
    "ipa": "/ænˈtɪs.ɪ.peɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/anticipate-us.mp3"
  },
  "alienate": {
    "ipa": "/ˈeɪ.li.ə.neɪt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/alienate-uk.mp3"
  },
  "arbitrary": {
    "ipa": "/ˈɑɹ.bɪ.tɹɛ(ə).ɹi/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/arbitrary-us.mp3"
  },
  "assure": {
    "ipa": "/əˈʃɔː/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/assure-us.mp3"
  },
  "authority": {
    "ipa": "/ɔːˈθɒɹəti/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/authority-us.mp3"
  },
  "bias": {
    "ipa": "/ˈbaɪəs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/bias-us.mp3"
  },
  "boast": {
    "ipa": "/bəʊst/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/boast-us.mp3"
  },
  "cease": {
    "ipa": "/siːs/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/cease-us.mp3"
  },
  "capable": {
    "ipa": "/ˈkeɪpəbl̩/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/capable-us.mp3"
  },
  "despair": {
    "ipa": "/dɪˈspɛə(ɹ)/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/despair-us.mp3"
  },
  "detect": {
    "ipa": "/dɪˈtɛkt/"
  },
  "devote": {
    "ipa": "/dɪˈvəʊt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/devote-us.mp3"
  },
  "diminish": {
    "ipa": "/dɪˈmɪnɪʃ/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/diminish-us.mp3"
  },
  "dispose": {
    "ipa": "/dɪˈspəʊz/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/dispose-us.mp3"
  },
  "donate": {
    "ipa": "/dəʊˈneɪt/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/donate-us.mp3"
  },
  "dominate": {
    "ipa": "/ˈdɒməˌneɪt/"
  },
  "drama": {
    "ipa": "/ˈdɹæmə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/drama-us.mp3"
  },
  "eager": {
    "ipa": "/ˈiːɡə/",
    "us": "https://api.dictionaryapi.dev/media/pronunciations/en/eager-us.mp3"
  },
  "eliminate": {
    "ipa": "/ɪˈlɪməneɪt/",
    "au": "https://api.dictionaryapi.dev/media/pronunciations/en/eliminate-au.mp3"
  },
  "eloquent": {
    "ipa": "/ˈɛl.əˌkwənt/",
    "uk": "https://api.dictionaryapi.dev/media/pronunciations/en/eloquent-uk.mp3"
  }
};
