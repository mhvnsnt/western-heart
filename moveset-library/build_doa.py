import json,os
BASE=os.path.expanduser("~/workspace/western-heart-moves")
# name,input,type,notes  (DOA5 command list, Dead or Alive Wiki; damage/height columns blank in source)
BASS="""Combo Gong|PPP|Strike|
Combo Hammer|PP2P|Strike|
Combo High Kick|PPK|Strike|
Combo Triple Hit|PKP|Strike|
Combo Kick Rush|PKK|Strike|
Elbow Rush|9PP|Strike|direction as listed in source
Elbow Gong|9PKP|Strike|
Elbow Hammer|9PK2P|Strike|
Elbow Stomp Combo|9_(hold)PK|Strike|
One Hand Hammer|8P|Strike|
Mongolian Head Butt|7P(P hold)|Strike|
Wild Swing|6PP|Strike|
Combo Stomp Kick|6PK|Strike|
Stun Gun Chop|4PPP|Strike|
Hell Smasher|4PPP+K|Strike|
Throat Strike|2PP|Strike|
Power Gong|1PP|Strike|
Gong Hell Combo|1PP+K|Strike|
Smash Gong|66P|Strike|
Diving Hammer|46(P hold)|Strike|
Buffalo Rage|33PP|Strike|
Big Bear Palm|236P|Strike|
Rolling Axe|214P|Strike|
Sidestep Hell Smasher|sidestep P|Strike|
Flying Body Press|running P|Strike|
Knee Hammer|6KP|Strike|
Knee Destroyer|6KK|Strike|
High Stomp Kick|9K|Strike|
Jumping High Kick|8K|Strike|
Jumping Knee|7K|Strike|
Bass Punch|3KP|Strike|
Kick Rush|3KK|Strike|
Rising Palm|1KP|Strike|
Kenka Kick|66K|Strike|
Sidestep Knee Lift|sidestep K|Strike|
Hell Stab|P+K|Strike|
Buffalo Chop|7P+K|Strike|
Buffalo Rampage|7(P hold)+(K hold)|Strike|Power Blow
Mad Lariat|6P+KP|Strike|
Muscle Elbow|4P+K|Strike|
Bear Crash|3P+K|Strike|Critical Burst
The Muscle Man|3_(hold)P+KP|Strike|
Buffalo Train|2P+KP|Strike|
Bass Special|2P+KP+K|Strike|
Linebacker|1(P hold)+(K hold)|Strike|
Flying Cross Chop|66P+K|Strike|
Rolling Hell Smasher|236P+K|Strike|
Drop Kick|H+K|Strike|
Front Roll Kick|6H+K|Strike|
Sumo Stomp|4(H hold)+(K hold)|Strike|
Low Drop Kick|2H+K|Strike|
Trass Kick|BT 7K|Strike|back to foe
Round Lariat|BT P+K|Strike|
Round Muscle Elbow|BT 4P+K|Strike|
Rising Low Drop Kick|getting up H+K|Strike|
Big Bear Slam|236P~T|Throw|
Bear Hug|3P+KT|Throw|
Bass Bottom|T|Throw|
Running Neck Breaker Drop|running T|Throw|
Flying Body Scissors|8T|Throw|
One Leg Standing Head Butt|6T|Throw|
Dynamite Lariat|4T|Throw|
Double Arm Driver|3T|Throw|to crouching foe
Bass Bomb|2T|Throw|to crouching foe
Sidestep Bear Hug|sidestep T|Throw|
Bass Tornado|66T|Throw|offensive hold in DOA6
T.F.B.B.|3_(hold)~64T|Throw|
Spiral Bomb|33T|Throw|to crouching foe
Oklahoma Stampede|236T~T|Throw|
Manhattan Driver|214T~2T~8T|Throw|
Kitchen Push Away|214T~6T|Throw|
Super Freak|41236T|Throw|
Dancing Freak|41236(T hold)|Throw|
Dive Bomber|41236(T hold)~180T~82T|Throw|
F5|63214T~360T~360T|Throw|
Escape Back|BT T|Throw|
Push Aside|behind foe BT T|Throw|
Ground Throw 1-6|2T|Throw|6 variants by foe lying position
Dangerous Back Drop|T|Throw|to foe's back
Reverse Power Bomb|4T|Throw|to foe's back
Calf Branding|2T|Throw|to crouching foe's back
Running Face Buster|running behind foe T|Throw|
Face Crasher|236T~T|Throw|to foe's back
Grizzly Launcher|41236(T hold)~2T|Throw|to foe's back
Grizzly Crash|41236(T hold)~2T|Throw|next to wall behind foe
Argentine Back Breaker|63214T|Throw|to foe's back
Barrel Throw|T|Throw|to foe in air
Catching Hammer Throw|41236T~T|Throw|to foe in air
Bear Wall|7PT|Throw|next to wall
Locomotion Back Drop|T|Throw|next to wall behind foe
Wild Bull Head Butt|6T|Throw|next to wall
Atomic Hammer Crash|4T|Throw|next to wall
T.F.B.C.|3_(hold)~64T|Throw|next to wall
T.F.B.A.|3_(hold)~64T|Throw|area with ceiling
Half Lock Suplex|7H|Hold|vs high punch
Rolling Press|7H|Hold|vs high kick
Jurassic Trailer|6H~4H|Hold|vs middle kick
Buzz Crash|6H|Hold|vs jumping kick
Power Pressure|4H|Hold|vs middle punch
Iron Hammer Press|4H|Hold|vs jumping punch
Guillotine Drop|1H|Hold|vs low punch
Giant Hammer Throw|1H|Hold|vs low kick
Reverse Bass Lariat|64H|Hold|vs middle punch
Straight Jurassic Trailer|46H|Hold|vs middle kick
Blast Through|4H|Hold|next to wall vs middle punch
Stomping|2K|Down Attack|
Double Knee Drop|8P+K|Down Attack|
Taunt Bustin' you up|646H+P+K|Special|
Taunt It's Showtime|464H+P+K|Special|
Taunt Come here|214H+P+K|Special|"""
CHR="""Dokuja-Soshu - Jakeiho|PPPP8P+K|Strike|
Dokuja-Soshu - Jakeiho|PPPP2P+K|Strike|
Jakei-Renbu|PPPPP|Strike|
Ren-Keppo-Soshu|PPPP2P|Strike|
Dokuja-Renko-Renga|PP4PPP|Strike|
Dokuja-Renko-Gatotsu|PP4PP(P hold)|Strike|
Dokuja-Renko-Gatotsu Jakeiho|PP4PP(P hold)8|Strike|
Dokuja-Renko-Gatotsu Jakeiho|PP4PP(P hold)2|Strike|
Dokuja-Renhai-Sensho|PP4PKP|Strike|
Dokuja-Renko-Sotai|PP4P2K|Strike|
Ren-Dokuja-Monro|PP2PP|Strike|
Rentotsu-Rensen|PPKK|Strike|
Rentotsu-Soka-Rengeki|PP2KP|Strike|
Jakeishu Ren-Kaikyaku - Jakeiho|PKK8P+K|Strike|
Jakeishu Ren-Kaikyaku - Jakeiho|PKK2P+K|Strike|
Jakei Ren-Kosen|PKKK|Strike|
Jakei Ren-Koso|PKK2K|Strike|
Dokuritsu-Sen-Jakei|9P|Strike|
Dokuja-Jinraku|8PP|Strike|
Kaishin-Jako-Shu|7P|Strike|
Ren-Soja-Dako|6PPPP|Strike|
Dokuja-Daketsu - Jakeiho|6PP8P+K|Strike|
Dokuja-Daketsu - Jakeiho|6PP2P+K|Strike|
Dokuja-Sanren-Kosho|4PPP|Strike|
Dokuja-Kogatotsu|4PP(P hold)|Strike|
Dokuja-Kogatotsu - Jakeiho|4PP(P hold)8|Strike|
Dokuja-Kogatotsu - Jakeiho|4PP(P hold)2|Strike|
Dokuja-Tsuifu|4PKP|Strike|
Dokuja-Koso-Tai|4P2K|Strike|
Dokuja-Ran-Tsuifu|3PPP|Strike|
Dokuja-Ran-Gatotsu|3PP(P hold)|Strike|
Dokuja-Ran-Gatotsu - Jakeiho|3PP(P hold)8|Strike|
Dokuja-Ran-Gatotsu - Jakeiho|3PP(P hold)2|Strike|
Dokuja-Koshu|3_(hold)P|Strike|
Kasei-Joja-Renkeishu|2PPP|Strike|
Keppo-Tokyaku|1PK|Strike|
Dokuja-Sanrenshu|66PPP|Strike|
Dokuja-Gatotsushu|66PP(P hold)|Strike|
Dokuja-Gatotsushu - Jakeiho|66PP(P hold)8|Strike|
Dokuja-Gatotsushu - Jakeiho|66PP(P hold)2|Strike|
Tenshin-Jashin|46P|Strike|
Dokuja-Jinshoku|33P|Strike|
Dokuja-Hiten|236P|Strike|
Kakku-Ja|214P|Strike|
Oho-Kaishin-Jako-Shu|sidestep P|Strike|
Shuraku-Dokuga|KP|Strike|
Ren-Kaikyaku - Jakeiho|KK8P+K|Strike|
Ren-Kaikyaku - Jakeiho|KK2P+K|Strike|
Ren-Kosen|KKK|Strike|
Ren-Koso|KK2K|Strike|
Toku-So-Soku|9KK|Strike|
Sokushu-Tai|8K|Strike|
Dokuja-Chobi|7K|Strike|
Dokuja-Oga|6K4K|Strike|to foe in air
Shitsuraku-Dokuga|6KP|Strike|
Dokuja-Senbu|6KK|Strike|
Zenteki-Senpu|4KK|Strike|
Zenteki-Dokuja|4K2KPP|Strike|
Jasen-Totsuga|3KP|Strike|
Jasen-Renshu|3KK|Strike|
Dokuja-Shussui|1KPP|Strike|
Zessho Jasen-Renga|1KP2P|Strike|
So-Hien|66K|Strike|
Oho-Sokushu-Tai|sidestep K|Strike|
Kacchi-Shu|running 2K|Strike|
Soja-Shugan|P+K|Strike|
Sojatotsu|6P+K|Strike|Critical Burst
Zenten-Dokuja-Rentotsu|3P+KPP|Strike|
Senkyu-Tai|3P+KK|Strike|
Soja-Tensho|4(P hold)+(K hold)|Strike|
Dokuja-Goshu|1P+K|Strike|
Dokuja-Rengashu|1(P hold)+(K hold)|Strike|Power Blow
Dokuja-Senrei-Senpu|H+KKK|Strike|
Ren-Ken-Kyaku|6H+K|Strike|
Koshu-Tai|4H+K|Strike|
Kaso-Rengeki|2H+KP|Strike|
Dokuja-Ren-Sensho|BT 4PP|Strike|
Haisei-Jaren-Dokushu|BT 2PPPP|Strike|
Haisei-Ja-Gatotsu|BT 2PPP(P hold)|Strike|
Haisei-Ja-Gatotsu - Jakeiho|BT 2PPP(P hold)8|Strike|
Haisei-Ja-Gatotsu - Jakeiho|BT 2PPP(P hold)2|Strike|
Dokuja-Shinyo|BT P+K|Strike|
Sochi-Kyaku|BT H+K|Strike|
Jakei-Sototsu|Jakeiho PP|Strike|
Jashu-Renso-Gekiso|Jakeiho PKP|Strike|
Jashu-Rengeki-Sasso|Jakeiho PK2P|Strike|
Soja-Dako|Jakeiho 6PP|Strike|
Gansai-Ga|Jakeiho 4P|Strike|
Yakuho-Sohi|Jakeiho K|Strike|
Dokuja-Rasen-Kyaku|Jakeiho 1KK|Strike|
Zenso-Yakuho-Sohi|Jakeiho 1K6K|Strike|
Rensotai|Jakeiho 1K2K|Strike|
Dokuja-Koto|Jakeiho P+K|Strike|
Dokuja-Bunsho|Jakeiho 6P+K|Strike|
Dokuja-Jinpu|Jakeiho H+K|Strike|
Jakei-Taishin-Geki|Jakeiho 44_(hold)P|Strike|
Jakei-Kacchi-Shu|Jakeiho 44_(hold)K|Strike|
Dokuja-Shutai|PP2KT|Throw|
Dokuja-Shutai|2H+KT|Throw|
Dokuja-Rakuko|T|Throw|
Koshu-Senten|6T|Throw|
Kenpo-Jako-Shu|4T|Throw|
Ren-Chositsu|2T|Throw|to crouching foe
Shitsugan-Hishu|1T|Throw|to crouching foe
Dokuja-Senraku|66T|Throw|
Hishu-Zazen-Sen|63214T|Throw|
Dokuja-Shutai|Jakeiho 44_(hold)T|Throw|
Sanja-Haishu|T|Throw|to foe's back
Koshu-Ren-Sengeki|2T|Throw|to crouching foe's back
Kaishu-Gekishu|6T|Throw|next to wall
Dokuja-Miko|66T|Throw|next to wall
Koshu-To|7H|Hold|vs high punch
Honshin-Tentai|7H|Hold|vs high kick
Ryutsui-Ren-Kyaku|6H|Hold|vs middle kick
Suisha-Rakushu|6H|Hold|vs jumping kick
Shoten-Honka|4H|Hold|vs middle punch
Tengyo-Rakutai|4H|Hold|vs jumping punch
Dokuja-Tenyo|1H|Hold|vs low punch
Dokuja-Gakuko|1H|Hold|vs low kick
Hekiraku-Tenga|6H|Hold|wall vs jumping kick
Hekiraku-Tenjo|4H|Hold|wall vs jumping punch
Tosen-Tenyo|1H|Hold|ceiling vs low punch
Sacchi-Shu|2K|Down Attack|
Toku-Jasen|8P+K|Down Attack|
Jakeiho|8P+K|Special|
Jakeiho|2P+K|Special|
Zenten-Shin|3P+K|Special|
Taunt Goodbye|646H+P+K|Special|
Taunt Come here|464H+P+K|Special|
Jakei-Renpo|Jakeiho 8P+K|Special|
Jakei-Renpo|Jakeiho 2P+K|Special|
Jakei-Taiho|Jakeiho 44|Special|"""
# DOA6 key-move frame supplement for Bass from FreeStepDodge Ayane matchup thread
BASS6={"P":(13,13,"High",-2,0),"6P":(15,24,"Mid tracking",-4,-3),"K":(14,33,"High",2,-1),
"6K":(14,26,"Mid",-10,14),"2P":(17,5,"Low",-7,-5),"P+K":(12,26,"High",-8,26),
"K (guard break)":(14,None,None,2,None),"66T":(16,42,"Offensive Hold",None,None),
"41236T":(18,45,"Offensive Hold",None,None),"8T":(32,52,"Jumping OH",None,None),
"6T":(6,50,"Throw",None,10)}
def emit(text,char,src,path,supp=None):
    moves=[]
    for line in text.strip().splitlines():
        p=line.split("|"); name,inp,typ=p[0],p[1],p[2]; notes=p[3] if len(p)>3 else ""
        moves.append({"name":name,"input":inp,"damage":None,"startup_frames":None,"active_frames":None,
        "recovery_frames":None,"total_frames":None,"hit_level":None,"type":typ,"notes":notes})
    doc={"character":char,"game":"Dead or Alive 5 / 5+ command list (DOA6 supplement where noted)",
    "source_url":src,"status":"PARTIAL",
    "partial_reason":"Full named command list with inputs; source damage/height columns are blank and no complete public DOA5/DOA6 frame table was found (FreeStepDodge frame wiki pages not indexed/reachable in search). No animation clips found publicly.",
    "move_count":len(moves),"moves":moves}
    if supp:
        doc["doa6_key_moves_supplement"]={"source_url":"https://www.freestepdodge.com/threads/ayane-dead-or-alive-6-match-ups-thread.8105/",
        "moves":[{"input":k,"startup_frames":v[0],"damage":v[1],"hit_level":v[2],"on_guard":v[3],"on_hit":v[4]} for k,v in supp.items()]}
    json.dump(doc,open(path,"w"),indent=1); print(path,len(moves))
emit(BASS,"Bass Armstrong","https://deadoralive.fandom.com/wiki/Bass/Dead_or_Alive_5_command_list",f"{BASE}/bass/doa-bass.json",BASS6)
emit(CHR,"Christie","https://deadoralive.fandom.com/wiki/Christie/Dead_or_Alive_5_command_list",f"{BASE}/christie/doa-christie.json")
