import json, collections

# Each entry: key, wh_name, input, input_slots, move_class, limb, hit_level, ttt2_damage(list),
# startup_frames (str or None), block, hit, ch, notes, stance, frame_status derived
# limb: armL/armR/legL/legR/None ; damage: None always (WH scaling owed) ; startup seconds = first frame/60
def first_frame(sf):
    if not sf: return None
    s=sf.replace('i','').split('(')[0].split('~')[0].split(',')[0].strip()
    try: return round(int(s)/60,3)
    except: return None

E=[]
def add(key,wh,inp,cls,limb,hit,dmg,sf,block=None,hitadv=None,ch=None,notes="",stance=None,slots=None):
    E.append(dict(key=key,wh=wh,input=inp,move_class=cls,limb=limb,hit_level=hit,ttt2_damage=dmg,
        startup_frames=sf,block=block,hit_adv=hitadv,ch_adv=ch,notes=notes,stance=stance,
        input_slots=slots or [inp]))

# --- Neutral ---
add("1","Outback Jab","1","strike","armL","h",[9],"i10","+1","+8","+8")
add("1,2","Pouch One-Two","1,2","string","armL","h,h",[9,13],None,"-1","+6","+6","Natural combo from 1st hit; jail on block; can transition to ROC with b+1+2")
add("1,2,1","Pouch Body Blow","1,2,1","string","armL","h,h,m",[9,13,24],None,"-7","+5","JG","Natural combo from 1st CH; can be delayed")
add("1,2,2","Pouch High Arrow","1,2,2","string","armL","h,h,h",[9,13,32],None,"-7","KND","KND","Natural combo from 1st CH; Balcony Break")
add("1,2,3","Joey Hop Combo","1,2,3","string","armL","h,h,m",[9,13,32],None,"-9","KND","KND","Natural combo from 1st CH; can be delayed; Balcony Break")
add("1,2,b+1+2","Pouch Rocket Entry","1,2,b+1+2","string","armL","h,h",[9,13],None,None,None,None,"Transitions to ROC stance after 1,2 (Fandom TTT2 list; Wavu notes ROC transition from 1,2)")
add("2,1","Cross Uppercut","2,1","string","armR","h,m",[16,16],None,"-2","+4","+4","Natural combo from 1st hit")
add("3","High Hop Kick","3","strike","legL","h",[32],"i16","-9","KND","KND","Balcony Break")
add("3~4","Spinning Tail Whip","3~4","string","legL","m,m",[10,21],"i28~29,i33~34","-3~-2","JG","JG","js; Tag Buffer; Spike")
add("4","Magic Hop Kick","4","strike","legR","h",[27],"i13","-5","+6","JG","Balcony Break on CH; fastest CH launch i13 per Wavu character page")
add("1+2","Double Spin Punch","1+2","string","armL","h,h",[13,18],"i13,i20~21","+1~+2","+5~+6","+5~+6","Jail on block")
add("1+2,3","Double Spin Tail Kick","1+2,3","string","armL","h,h,m",[13,18,32],None,"-14","JG","JG","js")
add("1+2,4","Double Spin Low Sweep","1+2,4","string","armL","h,h,L",[13,18,22],None,"-37","KND","JG","js")
add("3+4","Tail Castanet Kick","3+4","strike","legL","m",[32],"i22","-14","JG","JG","js; cannot be reversed")
# --- f ---
add("f+3","Outback Stomp","f+3","strike","legL","m",[27],"i26","-3","+4","JG","js")
add("f+4","Back-Turn Hop Kick","f+4","strike","legR","m",[10],"i16~17","-2~-1","-1~+0","-1~+0","Recovers BT")
add("f+4,3","Back-Turn Hop Kick Follow","f+4,3","string","legR","m,m",[10,20],None,"-18","JG","JG","Natural combo from 1st hit; Tag Buffer")
add("f+4,3,2","Red Rock Combo","f+4,3,2","string","legR","m,m,m",[10,20,27],None,"-16~-15","KND","KND","Bound")
add("f+1+2","Heavy Outback Punch","f+1+2","strike","armL","m",[21],"i24~25","-7~-6","+4~+5","+4~+5","Balcony Break")
add("f+1+2,2","Heavy Outback Punch Follow","f+1+2,2","string","armL","m,m",[21,29],None,"-12~-11","KND","KND","Natural combo from 1st hit; can be delayed; Balcony Break")
add("f+3+4","Flying Drop Kick","f+3+4","strike","legL","m,sp",[40],"i25","-13(-55)","KND","KND","js; AKS; Balcony Break; transitions to AKS")
# --- df ---
add("df+1","Elbow Check","df+1","strike","armL","m",[20],"i14~15","-1~+0","+1c~+2c","+1c~+2c","Elbow")
add("df+1,2","Elbow Slap Combo","df+1,2","string","armL","m,m",[20,16],None,"-11~-10","+2~+3","+2~+3","Natural combo from 1st hit; can be delayed; better frames on max delay (-7~-6/+6~+7/+6~+7)")
add("df+2","Bandicoot Bomb","df+2","strike","armR","m",[20],"i15","-7","+3","JG")
add("df+3","Tail Flail","df+3","strike","legL","m",[20],"i19~21","-8~-6","+2~+4","+2~+4","Homing; Balcony Break; cannot be reversed")
add("df+3,3","Double Tail Flail","df+3,3","string","legL","m,h",[20,27],None,"-6","KND","KND","Natural combo from 1st hit; Homing; Balcony Break; cannot be reversed")
add("df+4","Cross Kick","df+4","strike","legR","m",[18],"i12","-4","+7","+7")
add("df+1+2","Skull Headbutt","df+1+2","strike",None,"m",[20],"i15","-5c","+5c","+5c","Head; Bound")
add("df+3+4_close","Close Rampage Throw","df+3+4","throw",None,"SM,t",[20,30],"i28","-17","KND",None,"Close version; js; Spike; Tag Buffer; block low to avoid throw follow-up",slots=["df+3+4"])
add("df+3+4_far","Far Rampage Strike","df+3+4","strike",None,"SM",[20],"i29~35","-17~-11","-6c~+0c","-6c~+0c","Far version; js; FUFT; Spike",slots=["df+3+4"])
# --- d ---
add("d+1","Crouch Jab","d+1","strike","armL","sm",[6],"i10","-5","+6","+6","cs; FC (also FC.1)")
add("d+1,n,2","Crouch Jab Uppercut","d+1,n,2","string","armL","sm,m",[6,17],None,"-11~-10","+0~+1","+0~+1","Natural combo from 1st CH")
add("d+2","Diving Low Punch","d+2","strike","armL","L",[22],"i18","-13","+3c","+6c","cs")
add("d+1+2","Double Roundhouse Open","d+1+2","string","armL","h,h",[17,17],"i17,i23","-12","-8","-8","Can recover BT with B (-1/+3/+3); natural combo from 1st hit; jail on block")
add("d+1+2,1+2","Double Roundhouse Mid","d+1+2,1+2","string","armL","h,h,h,h",[17,17,10,10],None,"-11","-7","-7","Can recover BT with B; natural combo from 1st hit; jail from 3rd block")
add("d+1+2,1+2,2","Full Roundhouse Finish","d+1+2,1+2,2","string","armL","h,h,h,h,m",[17,17,10,10,48],None,"-13~-12","KND","KND","Natural combo from 4th CH; Balcony Break")
add("d+3+4","Tail Mop","d+3+4","strike","legL","L",[17],"i16","-17","-3","-3","cs; FC; cannot be low parried")
# --- db ---
add("db+3","Tail Tripper","db+3","strike","legL","L",[16],"i20","-27","JG","JG","Cannot be low parried")
add("db+1+2","Kangaroo Charge Attack","db+1+2","strike",None,"m",[43],"i23~33","-23~-13","KND","KND","Head; Balcony Break")
add("db+3+4","Generation Uppercut","db+3+4","strike","armR","m",[33],"i30","+4","KND","KND","Head")
# --- b ---
add("b+2","Back-Step Punch","b+2","strike","armR","h",[20],"i14","-6","+5","+5")
add("b+2,3","Back-Step Low Follow","b+2,3","string","armR","h,L",[20,18],None,"-26","+3","KND","Natural combo from 1st CH; cannot be low parried; opponent recovers FUFA on CH")
add("b+2,3,3+4","Space Comet Finish","b+2,3,3+4","string","armR","h,L,m",[20,18,22],None,"-10c","KND","KND","Natural combo from 2nd hit when whole string input; cannot be reversed; js; Spike")
add("b+2,4","Space Walk Kick","b+2,4","string","armR","h,h",[20,27],None,"-8","KND","KND","Natural combo from 1st hit; js; Balcony Break")
add("b+3","Reverse Bicycle Kick","b+3","strike","legL","M",[22],"i16","-8","+5","+7","BT")
add("b+4","Spinning Snap Kick","b+4","strike","legR","L",[27],"i27~28","-12~-11","+5c~+6c","JG")
add("b+1+4","Wind-Up Power Punch","b+1+4","strike","armL","m!",[81],"i69","KND","KND","KND","Balcony Break; unblockable (!) in Wavu notation")
# --- u ---
add("ub+3","Animal Yo-Yo","ub+3","string","legL","m,m,m,sp",[13,27,16],"i16,i31,i72","-11(-32)","+0","+0","js; AKS; transitions to AKS")
add("uf+2","Elbow Drop","uf+2","strike","armR","M",[47],"i47~52","-19c~-14c","-6c~-1c","KND","Variants ub+2 / u+2; js; FUFA; Elbow; Spike",slots=["uf+2","u+2","ub+2"])
add("uf+3","Helicopter Kick","uf+3","strike","legL","m",[27],"i25~26","-8~-7","+3~+4","+3~+4","Variants u+3; Balcony Break")
add("uf+3,3","Helicopter Kick Follow","uf+3,3","string","legL","m,h",[27,27],None,"-11","KND","KND","Natural combo from 1st hit; js; Balcony Break")
add("uf+4","Rising Toe Kick (Hopkick)","uf+4","strike","legR","m",[17],"i15~16","-13~-12","JG","JG","js; fastest launch i15 per Wavu character page; ub+4 does 14 dmg, u+4 does 20 dmg (Balcony Break)")
add("uf+1+2","Capital Punishment Dive","uf+1+2","strike",None,"m",[33],"i35~36","+2c~+3c","JG","JG","js; Spike")
add("uf+3+4","Kangaroo Stomp Dive","uf+3+4","strike","legL","M",[33],"i31~34","-3c~+0c","+7c~+10c","KND","Variants ub+3+4 / u+3+4; js; Spike")
# --- Motion ---
add("f,F+2","Sliding Hook","f,F+2","strike","armR","m",[33],"i15(16~)","-12","KND","JG","Balcony Break")
add("f,F+4","Konvict Kick","f,F+4","strike","legR","m",[33],"i15(16~)","-15","KND","KND","Balcony Break")
add("f,F+1+2","Head-First Lunge","f,F+1+2","strike",None,"h",[20],"i20~39","-5~+13","KND","KND","js; Balcony Break; becomes L on later active frames (i40~43, -25~-22 on block)")
add("f,F+3+4","Exploder Dash","f,F+3+4","strike","legL","h",[33],"i28~30","+7~+9","KND","KND","js; Balcony Break; becomes SM on later active frames (i45~46, -6~-5/+3~+4/+3~+4, recovers FDFT)")
add("b,B+4","Rolling Toe Drop","b,B+4","strike","legR","M",[40],"i37~38","+4c+5c","+8c~+9c","JG","js; Spike")
add("f,f,F+3","Baiame Spear Run","f,f,F+3","strike","legL","m",[40],"i23(26~)","+10g","KND","KND","js; Balcony Break; slash kick per Wavu archetypes")
add("f,f,F+3+4","Running Exploder","f,f,F+3+4","strike","legL","m",[54],"i28~29","+17g~+18g","KND","KND","js; Balcony Break")
# --- Crouch / WS ---
add("FC.df+2","Crouching Uppercut","FC.df+2","strike","armR","m",[31],"i16","-12","JG","JG","Tag Buffer")
add("FC.df+4","Crouch Tail Mop","FC.df+4","strike","legR","L",[27],"i21","-17","-3","-3","cs; FC; variants FC.df+3+4 / FC.d+3+4; cannot be low parried")
add("WS+1","Rising Jab","WS+1","strike","armL","m",[16],"i12","-2","+9","+9")
add("WS+2","Rising Punch","WS+2","strike","armR","m",[16],"i14","-7","+4","+4")
add("WS+2,2","Boomerang Punch","WS+2,2","string","armR","m,m",[16,31],None,"-13c","+3c","+3c","Natural combo from 1st hit; Bound")
add("WS+3","Rising Stomp","WS+3","strike","legL","m",[17],"i15~16","-20~-19","-9~-8","-4~-3")
add("WS+3,3","Spring Stomp Kick","WS+3,3","string","legL","m,h",[17,16],None,"-8~-7","+3~+4","+3~+4","Natural combo from 1st hit")
add("WS+3,3*","Charged Stomp Kick","WS+3,3*","string","legL","m,M",[17,33],None,"-5c~-3c","KND","KND","Hold second 3; Bound")
add("WS+4","Toe Smash","WS+4","strike","legR","m",[27],"i11~12","-6~-5","+5~+6","+5~+6")
# --- AKS ---
add("db+4","Animal Kick Stance Entry","db+4","special","legR","m",[13],"i21","-19","-8","-8","cs; AKS; transition to AKS",stance="AKS")
add("db+4,1","AKS Side Roll","db+4,1","special","legR","m,sp",[13],None,"-11","+0","+0","cs; AKS; side roll; can restart Animal Kick Rush",stance="AKS")
add("db+4,3","AKS Kick Open","db+4,3","string","legL","m,m",[13,12],None,"-19","-8","-8","Natural combo from 1st hit; cs",stance="AKS")
add("db+4,3,4","AKS Kick Mid","db+4,3,4","string","legL","m,m,m",[13,12,10],None,"-19","-8","-8","Natural combo from 2nd CH; cs",stance="AKS")
add("db+4,3,4,1","AKS Side Roll Mid","db+4,3,4,1","special","legL","m,m,m,sp",[13,12,10],None,"-11","+0","+0","cs; AKS; side roll; can restart Animal Kick Rush",stance="AKS")
add("db+4,3,4,3","AKS Kick Third","db+4,3,4,3","string","legL","m,m,m,m",[13,12,10,9],None,"-19","-8","-8","Natural combo from 3rd hit and from 2nd CH; cs",stance="AKS")
add("db+4,3,4,b","AKS Backroll Exit","db+4,3,4,b","special","legL","m,m,m",[13,12,10],None,"-17","-6","-6","Backroll",stance="AKS")
add("db+4,3,4,3,4","Animal Kick Rush","db+4,3,4,3,4","string","legL","m,m,m,m,m",[13,12,10,9,8],None,"-29","-18","-18","cs",stance="AKS")
add("db+4,3,4,3,4,b","Animal Kick Rush Backroll","db+4,3,4,3,4,b","special","legL","m,m,m,m,m",[13,12,10,9,8],None,"-17","-6","-6","Backroll",stance="AKS")
# --- BOB ---
add("b+3+4","Bobbing Dance Entry","b+3+4","special",None,"sp",[],None,None,None,None,"Transition to BOB stance",stance="BOB")
add("b+3+4,1","Bobbing Windmill Punch","b+3+4,1","strike","armL","h",[33],"i10(20~)","+7","KND","KND","BOB.1; Balcony Break",stance="BOB")
add("b+3+4,1*","Bobbing Windmill Punch (Charged)","b+3+4,1*","strike","armL","h",[39],"i10(90~)","+41","KND","KND","BOB.1 after charge; Balcony Break",stance="BOB")
add("b+3+4,2","Bobbing Galaxy Uppercut","b+3+4,2","strike","armR","m",[35],"i18(28~)","-25","KND","KND","BOB.2; Balcony Break",stance="BOB")
add("b+3+4,2*","Bobbing Galaxy Uppercut (Charged)","b+3+4,2*","strike","armR","m",[42,3],"i18(108~)","-25","KND","KND","BOB.2 after charge; Balcony Break",stance="BOB")
# --- CD ---
add("f,n,d,df","Crouch Dash Entry","f,n,d,df","special",None,"sp",[],None,None,None,None,"Transition to CD; cannot be buffered; cancel to sidestep with u/d; cancel to block with b",stance="CD")
add("f,n,d,df+1","Crouch Dash Uppercut","f,n,d,df+1","strike","armL","m",[54],"i21(24~)","-16","JG","JG","CD; Balcony Break",stance="CD")
add("f,n,d,df+1+2","Crouch Dash Smash","f,n,d,df+1+2","strike",None,"M",[31],"i16(19~)","-15","KND","KND","CD; variants FC.d+1+2 / FC.db+1+2; cs; Balcony Break",stance="CD")
# --- ROC ---
add("b+1+2","Rocket Stance Entry","b+1+2","special",None,"sp",[],None,None,None,None,"Transition to ROC stance",stance="ROC")
add("b+1+2,1","Rocket Wind-Up Hook","b+1+2,1","strike","armL","m",[35],"i28~29","-2c~-1c","JG","JG","ROC.1; Tag Buffer; Spike",stance="ROC")
add("b+1+2,2","Rocket Wind-Up Straight","b+1+2,2","strike","armR","h",[40],"i16(28~)","-7","KND","KND","ROC.2; Balcony Break",stance="ROC")
add("b+1+2,3","Rocket Wind-Up Low Kick","b+1+2,3","strike","legL","L",[21],"i18(30~)","-6","+5","+5","ROC.3",stance="ROC")
add("b+1+2,4","Rocket Wind-Up Middle Kick","b+1+2,4","strike","legR","m",[20],"i17(29~)","-4","+7","+7","ROC.4",stance="ROC")
add("b+1+2,1+2","Rocket Road Roller","b+1+2,1+2","string",None,"M,M,M",[14,16,27],"i18~19,i35~36,i51~52","-14","KND","KND","ROC.1+2; FC; Spike; can transition to AKS with 3+4 after 1st hit (-11/+0/+0) or 2nd (-27/KND/KND), cancels last hit; cannot be reversed",stance="ROC")
add("b+1+2,3+4","Rocket Hip Press","b+1+2,3+4","strike",None,"m",[29],"i14~15","+4~+5","KND","KND","ROC.3+4; Balcony Break; cannot be reversed",stance="ROC")
add("b+1+2,f","Rocket Road Runner","b+1+2,f","strike",None,"m",[40],"i42~52","+5~+15g","KND","KND","ROC.f; Shoulder; Balcony Break",stance="ROC")
add("b+1+2,df","Rocket Running Start","b+1+2,df","special",None,"sp",[],"i48",None,None,None,"ROC.df; transition to CD",stance="ROC")
# --- Others ---
add("SS+4","Sidestep Sweep","SS+4","strike","legR","L",[22],"i22~23","-37c","KND","JG","cs; snake edge per Wavu archetypes")
add("BT+3+4","Shrimp Kick (Back Turned)","BT+3+4","strike","legL","m",[33],"i14~15","-16~-15","JG","JG","Back to opponent; js",slots=["BT.3+4"])
add("BT+d+3","Dingo Kick (Back Turned)","BT+d+3","strike","legL","L",[21],"i17~18","-11~-10","+4c~+5c","KND","Back to opponent; BT",slots=["BT.d+3"])
add("WR+4","Running Low Kick","WR+4","strike","legR","L",[29],"i14","-25","-9","-9","Needs 3 steps beforehand; cs; FC",slots=["WR.4"])
add("WR+4,2","Running Spinning Uppercut","WR+4,2","string","legR","L,m",[29,13],None,"-17","KND","KND","Natural combo from 1st CH; needs 3 steps; Balcony Break")
add("WR+4,4","Running Low Follow","WR+4,4","string","legR","L,L",[29,9],None,"-25","-9","-9","Natural combo from 1st CH; needs 3 steps; cs; FC")
add("WR+4,4,4","Running Stagger Kicks","WR+4,4,4","string","legR","L,L,L",[29,9,9],None,"-35","+6","+6","Natural combo from 2nd CH; needs 3 steps; cs; FC")
add("1+2+3+4","Ki Charge","1+2+3+4","special",None,"sp",[],None,None,None,None,"No damage/frames on public lists; taunt/charge, from Fandom TTT2 list only (not on Wavu movelist page rows)")
# --- Throws ---
add("1+3","Head Stomp (Front)","1+3","throw",None,"t",[35],"i12~14","-3","KND",None,"Throw break 1; opponent recovers FDFA; Floor Break")
add("2+4","Tasmanian Doormat (Front)","2+4","throw",None,"t",[35],"i12~14","-3","KND",None,"Throw break 2; side switch")
add("f+1+3","Head Stomp (Forward)","f+1+3","throw",None,"t",[35],"i15~17","-3","KND",None,"Throw break 1; Homing; opponent recovers FDFA; Floor Break")
add("f+2+4","Tasmanian Doormat (Forward)","f+2+4","throw",None,"t",[35],"i15~17","-3","KND",None,"Throw break 2; Homing; side switch")
add("1+3_left","Animal Face Crusher (Left)","1+3","throw",None,"t",[40],"i12~14","-3","KND",None,"Left throw; inputs 1+3 or 2+4; throw break 1; opponent recovers FDFA; Floor Break",slots=["1+3","2+4"])
add("2+4_right","Animal Rolling Arm Lock (Right)","2+4","throw",None,"t",[40],"i12~14","-3","KND",None,"Right throw; inputs 1+3 or 2+4; throw break 2; side switch; opponent recovers FUFA",slots=["1+3","2+4"])
add("1+3_back","Reverse Neck Throw (Back)","1+3","throw",None,"t",[50],"i12~14",None,"KND",None,"Back throw; inputs 1+3 or 2+4; unbreakable; side switch; opponent recovers FUFA",slots=["1+3","2+4"])
add("db,f+2+4","Tombstone Pile Driver","db,f+2+4","throw",None,"t",[58],"i11","-2","KND",None,"Command throw; throw break 2; opponent recovers FUFA; Floor Break")
add("db,db+1+2","DDT Throw","db,db+1+2","throw",None,"t",[45],"i11","-6","KND",None,"Command throw; throw break 1+2; opponent recovers FUFA")
add("qcf+1","Pile Driver","qcf+1","throw",None,"t",[40],"i11","-2","KND",None,"Command throw; throw break 1; Floor Break; Wavu input qcf+1, Fandom input d,d/f,f+1 (same motion)")
add("f,hcf+1","Giant Swing","f,hcf+1","throw",None,"t",[45,20],"i10","-13","KND",None,"Command throw; throw break 1; side switch; opponent can techroll to reduce damage (3f window); Wavu damage 45,20 vs Fandom total 65 — see report discrepancy note")

# 10-hit strings (kept out of moves dict; counted in strings)
strings=[
 {"name":"Boomer Ten-Hit Combo 1","input":"b+1,2,1,4,3,3,3,4,3,2","input_slots":["b+1,2,1,4,3,3,3,4,3,2"],
  "hits":[{"input":"b+1","hit_level":"h","ttt2_damage":9},{"input":"2","hit_level":"h","ttt2_damage":13},
   {"input":"1","hit_level":"m","ttt2_damage":13},{"input":"4","hit_level":"h","ttt2_damage":10},
   {"input":"3","hit_level":"m","ttt2_damage":13},{"input":"3","hit_level":"h","ttt2_damage":16},
   {"input":"3","hit_level":"L","ttt2_damage":8},{"input":"4","hit_level":"m","ttt2_damage":6},
   {"input":"3","hit_level":"m","ttt2_damage":5},{"input":"2","hit_level":"m","ttt2_damage":15}],
  "ttt2_damage_total_wavu_sum":108,"frame_status":"missing_frames",
  "note":"Per-hit damage only on Wavu (no per-hit startup); Fandom TTT2 total 113 — discrepancy, see report. WH damage/scaling owed."},
 {"name":"Boomer Ten-Hit Combo 2","input":"b+1,2,1,4,3,3,3+4,2,1+2","input_slots":["b+1,2,1,4,3,3,3+4,2,1+2"],
  "hits":[{"input":"b+1","hit_level":"h","ttt2_damage":9},{"input":"2","hit_level":"h","ttt2_damage":13},
   {"input":"1","hit_level":"m","ttt2_damage":13},{"input":"4","hit_level":"h","ttt2_damage":10},
   {"input":"3","hit_level":"m","ttt2_damage":13},{"input":"3","hit_level":"h","ttt2_damage":16},
   {"input":"3+4","hit_level":"m,m","ttt2_damage":[6,13]},{"input":"2","hit_level":"L","ttt2_damage":10},
   {"input":"1+2","hit_level":"m","ttt2_damage":33}],
  "ttt2_damage_total_wavu_sum":136,"frame_status":"missing_frames",
  "note":"Per-hit damage only on Wavu (no per-hit startup); Fandom TTT2 total 105 — large discrepancy, see report. WH damage/scaling owed."},
]

moves={}
for e in E:
    sf=e["startup_frames"]
    moves[e["key"]]={
      "name":e["wh"],"input":e["input"],"input_slots":e["input_slots"],"move_class":e["move_class"],
      "limb":e["limb"],"hit_level":e["hit_level"],
      "ttt2_damage":e["ttt2_damage"],"damage":None,
      "startup_frames":sf,"startup":first_frame(sf),"active":None,"recovery":None,
      "block":e["block"],"hit_adv":e["hit_adv"],"ch_adv":e["ch_adv"],
      "heavy":False,"knock":None,"soulGain":None,"anim_ref":None,
      "stance":e["stance"],"frame_status":"with_frames" if sf else "missing_frames",
      "note":e["notes"]+" | WH damage, active, recovery, knock, soulGain NOT set — no invented values." if e["notes"] else "WH damage, active, recovery, knock, soulGain NOT set — no invented values."
    }

with_frames=sum(1 for m in moves.values() if m["frame_status"]=="with_frames")
without_moves=sum(1 for m in moves.values() if m["frame_status"]=="missing_frames")
total=len(moves)+len(strings)
print(f"moves dict={len(moves)} with={with_frames} without={without_moves} strings={len(strings)} total={total}")
print(f"total with={(with_frames)}/{total}={with_frames/total:.1%} without={(without_moves+len(strings))}/{total}={(without_moves+len(strings))/total:.1%}")
print("WITHOUT list:")
for k,m in moves.items():
    if m["frame_status"]=="missing_frames": print(" ",k,m["input"],m["name"])

out={
 "fighter":"boomer",
 "display":"Boomer (WH-original kangaroo boxer)",
 "schema_version":2,
 "draft":True,
 "status":"DRAFT ONLY — research draft, not wired, not a PR, no anim, no WH damage scaling",
 "wh_original":True,
 "source_game":"Tekken Tag Tournament 2 — PUBLIC movelist/frame-data pages only (Wavu Wiki + Tekken Wiki/Fandom). NO game files, NO ROMs, NO extraction.",
 "source_note":"Player-facing names/ids are WH-original. The source-to-WH move mapping table lives ONLY in the companion report (docs), not as player-facing strings in this file. Do not display any source character name from this bank.",
 "proxy":False,
 "proxy_note":None,
 "frame_convention":"Wavu TTT2 startup frames (iXX) converted to seconds at 60fps as startup = first listed frame / 60; full range kept verbatim in startup_frames. Active/recovery are NOT on the Wavu crawl used and are left null — not estimated. Damage: ttt2_damage is the public TTT2 value; WH damage is null until a WH scaling decision is made (do NOT copy TTT2 damage straight into WH combat).",
 "stances":[
   {"id":"AKS","name":"Animal Kick Stance (WH: Tail-Rush Stance)","entry":"db+4"},
   {"id":"BOB","name":"Bobbing Dance (WH: Bobbing Dance)","entry":"b+3+4"},
   {"id":"CD","name":"Crouch Dash (WH: Crouch Dash)","entry":"f,n,d,df"},
   {"id":"ROC","name":"Rocket Stance (WH: Rocket Stance)","entry":"b+1+2"}],
 "stances_note":"Stance names above are stance-system labels from the public movelist; the WH display names are generic. No parry/sabaki/reversal per Wavu character page (all listed as none). Fastest launch i15 uf+4; fastest CH launch i13 4; fastest wall splat i14 b+2,4 standing / i16 f,F+2, f,F+4 crouching (Wavu character page). Generic remap noted on Wavu: d+2 -> db+2; generic missing: none (per Wavu character page, generic moves themselves are NOT enumerated here).",
 "moves":moves,
 "strings":strings,
 "specials":[],
 "coverage":{
   "total_entries":total,
   "moves_entries":len(moves),
   "strings_entries":len(strings),
   "with_startup_frames":with_frames,
   "without_startup_frames":without_moves+len(strings),
   "with_startup_frames_pct":round(with_frames/total*100,1),
   "without_startup_frames_pct":round((without_moves+len(strings))/total*100,1),
   "missing_from_bank":0,
   "missing_from_bank_pct":0.0,
   "notes":"'Without' = input+damage (or stance transition) known from public lists, but no startup frame published on the Wavu TTT2 page for that row. 'Missing from bank' = 0: every one of the 118 identified TTT2 entries is present in moves/strings. Uncounted items (generic universal moves, TTT2 tag-system moves, one ambiguous Wavu crawl row) are listed separately in the report and are NOT in this denominator — see report section 5."
 },
 "t5_note":"Tekken 5 / T5:DR comparison is in the report only (Fandom T5:DR list + SDTEKKEN T5 frame page for basic singles). No T5 entries are merged into this TTT2-primary bank."
}
import pathlib
pathlib.Path("/home/hatch/workspace/wh-coord-reports/roger-bank-draft.json").write_text(json.dumps(out,indent=1))
print("written")
