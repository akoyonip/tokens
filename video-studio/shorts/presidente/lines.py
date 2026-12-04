# (scene, [display sentences]) — approved script "Presidente"
LINES = [
 ("hook", ["Sa mundong ito, pagtuntong ng Grade 6, bawat bata ay binibigyan ng isang card.",
           "Isang salita lang ang nakasulat: ang magiging trabaho mo, dalawampung taon mula ngayon.",
           "Pero may isang patakaran: isang salita lang.", "Walang paliwanag."]),
 ("kids", ["Si Carla, DOKTOR.", "Ang saya ng nanay niya.", "Si Paolo, PILOTO.", "Ngayon pa lang, naka-shades na.",
           "Si Bea, ARTISTA.", "Nag-practice na agad ng pirma."]),
 ("junjun", ["Tapos dumating ang card ni Junjun.", "Isang salita: PRESIDENTE.", "Napaluhod ang titser niya."]),
 ("barangay", ["Mula noon, iba na ang buhay ni Junjun.", "Libre ang merienda sa tindahan ni Aling Nena.", "Para sa magiging presidente!",
               "Libre ang pamasahe sa tricycle.", "At pag may utang siya, sabi ng lahat:", "Sige lang, Junjun.", "Bayaran mo na lang pag presidente ka na."]),
 ("lazy", ["Pero may isang problema.", "Si Junjun ang pinakatamad sa buong eskwelahan.", "Hindi siya nag-aaral.", "Hindi siya gumagawa ng assignment.",
           "Pero walang nagagalit.", "Paano mo babagsakin ang magiging presidente?", "Pumasa siya taon-taon.", "Kahit hindi niya alam kung ano ang capital ng Pilipinas."]),
 ("debt", ["Lumaki si Junjun.", "Lumaki rin ang listahan ng utang niya.", "Kay Aling Nena.", "Kay Mang Tonyo.", "Sa buong barangay.",
           "Okay lang, sabi nila.", "Pag naupo na siya, babalik din 'yan."]),
 ("years", ["At dumating na nga ang araw.", "Dalawampung taon ang lumipas."]),
 ("stage", ["Nakatayo si Junjun sa harap ng mikropono.", "Ang buong barangay, nanonood.", "Umiiyak sa tuwa si Aling Nena.", "Sa wakas, Presidente na siya."]),
 ("twist", ["Presidente... ng TODA.", "Ng tricycle drivers' association sa kanto."]),
 ("ending", ["Lumapit si Aling Nena, dala ang dalawampung taon ng listahan.", "Junjun... 'yung utang mo?",
             "Aling Nena... babayaran ko po 'yan...", "pag presidente na ako.", "Ng Pilipinas."]),
 ("endCard", ["Ikaw, ano kaya ang nakasulat sa card mo?", "I-comment mo."]),
]
# spelling for the TTS (applied to every sentence)
SAY = [("Grade 6", "greyd siks"), ("card", "kard"), ("DOKTOR", "doktor"), ("PILOTO", "piloto"), ("ARTISTA", "artista"), ("PRESIDENTE", "presidente"),
       ("naka-shades", "naka sheyds"), ("Nag-practice", "Nag praktis"), ("tricycle drivers' association", "traysikel draybers asosiyeyshon"),
       ("tricycle", "traysikel"), ("assignment", "asaynment"), ("capital", "kapital"), ("taon-taon", "taon taon"), ("TODA", "toda"),
       ("Okay", "Okey"), ("'yung", "yung"), ("'yan", "yan"), ("I-comment", "I koment"), ("...", ","), ("Junjun", "Junjun")]
import re
def say(s):
    for a, b in SAY: s = s.replace(a, b)
    return re.sub(r"\b[Nn]g\b", lambda m: "Nang" if m.group(0)[0] == "N" else "nang", s)
