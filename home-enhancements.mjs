// Landing-screen presentation. The existing room forms and wire protocol are unchanged.
const homeCategories=[
 ['all','كل الألعاب'],['new','الجديد'],['party','ضحك وتفاعل'],['brain','ذكاء وألغاز'],['duel','منافسة']
];
const newHomeModes=new Set(['challenge']);
const homeModeMeta={
 surprise:['🎉','party','خليط مفاجآت','party mix random لمة سهرة'],
 story:['📚','party','إبداع جماعي','story tale حكاية كتابة'],
 challenge:['✦','party','تحدّي بين لاعبين','challenge تحدي عشوائي اسئلة عقاب'],
 predict:['🔮','party','اعرف أصحابك','predict prediction توقع صديق'],
 word:['💬','party','تفاهم سريع','word guess كلمة'],
 oddword:['✦','party','تفكير مختلف','creative word ابتكار كلمة جديدة'],
 sketch:['🎨','party','رسم وتخمين','draw sketch pictionary رسم'],
 bluff:['🎭','party','تحدّي الخداع','bluff trivia كذب حقيقة تخمين'],
 code:['🔐','brain','فك الشفرة','code puzzle رمز'],
 memory:['🧠','brain','ذاكرة وتركيز','memory visual حفظ'],
 truth:['✓','brain','صح أو غلط','true false صح غلط حساب'],
 classic:['❓','brain','معرفة متنوعة','trivia quiz سؤال اسئلة فوازير'],
 xo:['❌','duel','مواجهة لاعبين','xo tic tac toe اكس او تيك تاك تو'],
 connect4:['🔴','duel','مواجهة تكتيكية','connect four connect 4 اربعة وصل'],
};
const homeGameGuides={
 oddword:['كلمة محدش قالها','كلمة واحدة مبتكرة لكل موقف.',[
  'اقرأ الموقف الغريب واكتب كلمة تناسبه.',
  'ثبّت إجابتك من غير ما تقولها لحد.',
  'الكلمة اللي حد واحد كتبها بتتحسب مميّزة. لو كل الكلمات مختلفة الفريق بياخد نقطتين.'
 ]],
 surprise:['ألعاب منوّعة','لعبة مختلفة كل جولة.',[
  'اعمل أوضة وابعت الكود لأصحابك.',
  'كل جولة هتقول لك تلعب إيه. ممكن ترسم أو تخمّن أو تحل لغز.',
  'شوفوا النتيجة واضغطوا «كمّل للجولة الجاية».'
 ]],
 story:['كمّل الحكاية','كل واحد يضيف جملة للحكاية.',[
  'لما ييجي دورك، اقرأ آخر جملة والكلمة المطلوبة.',
  'اكتب جملة تكمّل اللي حصل وفيها الكلمة دي.',
  'في الآخر هتشوفوا الحكاية كاملة.'
 ]],
 challenge:['تحدّي بين اتنين','سؤال قصير وإجابتين. اختار اللي تحبه.',[
  'اللعبة بتفتح السؤال للاعب اللي عليه الدور.',
  'دوس على إجابة. مثال: الشباك ولا الممر؟',
  'الكل هيشوف اختيارك. تقدر تعدّي السؤال ويكمل الدور.'
 ]],
 predict:['خمّن اختيار صاحبك','جاوب عن نفسك وخمّن إجابة صاحبك.',[
  'اقرأ السؤال واختار الإجابة اللي تناسبك.',
  'خمّن إجابة صاحبك اللي اسمه ظاهر وثبّت الاختيارين.',
  'بعد ما الكل يجاوب هتعرف مين خمّن صح.'
 ]],
 bluff:['مين بيكدب؟','ألّف إجابة غلط وحاول تعرف الصح.',[
  'اقرأ السؤال واكتب إجابة غلط بس تبان معقولة.',
  'اختار الإجابة اللي شايفها صح من اللي ظهر قدامك.',
  'بتكسب نقط لما تختار الصح أو حد يصدق إجابتك.'
 ]],
 word:['نفس الكلمة','اكتب كلمة وشوف مين فكر زيّك.',[
  'اقرأ الموقف واكتب أول كلمة تيجي في بالك.',
  'ثبّت كلمتك من غير ما تقولها لحد.',
  'لما الكل يخلص، شوفوا مين كتب نفس الكلمة.'
 ]],
 sketch:['ارسم وخمّن','واحد يرسم والباقي يخمّن.',[
  'لو دورك ترسم، هتشوف عبارة. ارسمها وابعت الرسمة.',
  'لو دورك تخمّن، بصّ على الرسمة وابعت تخمينك.',
  'الرسّام يختار التخمين الصح.'
 ]],
 code:['فكّ الشفرة','جرّب ترتيب ٤ رموز مع أصحابك.',[
  'في دورك اختار ٤ رموز بالترتيب وأكّد المحاولة.',
  'شوف كام رمز صح وكام واحد في مكان غلط.',
  'اللاعب اللي بعدك يستخدم النتيجة ويجرّب ترتيب تاني.'
 ]],
 memory:['احفظ الرموز','بصّ على الرموز ورجّع نفس ترتيبها.',[
  'احفظ الـ٤ رموز من الشمال لليمين.',
  'لما يختفوا، دوس على الرموز بنفس الترتيب.',
  'أكّد ترتيبك وشوف كام رمز جبت صح.'
 ]],
 truth:['صح ولا لأ؟','اقرأ الجملة واختار صح أو غلط.',[
  'كل واحد بيجاوب لوحده.',
  'بعد ما الكل يخلّص، هتشوفوا الإجابة والسبب.'
 ]],
 classic:['فوازير وأسئلة','أسئلة وألغاز وتصويت في المواضيع اللي تختاروها.',[
  'اختاروا المواضيع قبل ما تبدأوا الماتش.',
  'كل جولة هتقول لك المطلوب: اختار إجابة، خمّن رقم أو رتّب كروت.',
  'شوفوا النتيجة وكمّلوا للجولة الجاية.'
 ]],
 xo:['إكس أو (X O)','لاعبين بيحاولوا يعملوا خط من ٣ علامات.',[
  'كل لاعب يختار خانة فاضية في دوره.',
  'وصّل ٣ علامات زي بعض بالطول أو العرض أو بالميل عشان تكسب.',
  'لو فيه لاعبين زيادة، بيتفرّجوا لحد ما ييجي دورهم في جولة تانية.'
 ]],
 connect4:['وصّل أربعة','لاعبين بيحاولوا يوصلوا ٤ قطع من نفس اللون.',[
  'اختار عمود في دورك والقطعة هتنزل لأول مكان فاضي.',
  'وصّل ٤ قطع من لونك بالطول أو العرض أو بالميل.',
  'لو فيه لاعبين زيادة، بيتفرّجوا لحد ما ييجي دورهم في جولة تانية.'
 ]]
};
function homeGameTitle(id,fallback){
 return homeGameGuides[id]?.[0]??fallback.replace(/^[❌🔴🎭]\s*/u,'');
}
// All artwork is static, self-contained vector geometry. No external images or shared SVG IDs.
const homeGameLogos={
 truth:['#244653','#fff0a8','#9cedcf','<path d="M8 15h19v26H8zm21 0h19v26H29z" fill="#142b3f"/><path d="m11 29 4 4 8-11m10 2 11 10m0-10L33 34" fill="none" stroke="#9cedcf" stroke-width="3" stroke-linecap="round"/>'],
 oddword:['#45395b','#ffeab0','#b3f3dd','<path d="M10 38V17q0-5 5-5h33q5 0 5 5v20q0 5-5 5H26l-12 8v-8q-4-1-4-4z" fill="#c1a5e8"/><path d="m33 17 3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffeab0"/>'],
 surprise:['#352347','#e9a4f8','#ffd16b','<path d="M21 33h22v20H21z" fill="#9d5ac3"/><path d="M17 27h30v9H17z" fill="#e9a4f8"/><path d="M30 27h5v26h-5z" fill="#ffd16b"/><path d="M32 28c-14-1-17-13-9-15 5-1 8 5 9 12 1-7 5-13 10-12 8 2 4 14-10 15z" fill="none" stroke="#ffd16b" stroke-width="3"/><path d="M12 15l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM51 9l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f9dafa"/>'],
 story:['#233951','#83e7d6','#ffd792','<path d="M9 19q13-5 23 5 10-10 23-5v29q-13-4-23 7-10-11-23-7z" fill="#f2eadf" stroke="#8bb5d0" stroke-width="2"/><path d="M32 24v31M14 26q8-2 15 3M14 32q8-2 15 3M35 29q7-5 15-3M35 35q7-5 15-3" stroke="#547082" stroke-width="2.5" fill="none"/><path d="M44 9l3 6 7 2-7 3-3 6-3-6-7-3 7-2z" fill="#ffd792"/>'],
 challenge:['#244653','#fff0a8','#9cedcf','<path d="M8 13h33v22H23l-9 7v-7H8z" fill="#9cedcf"/><path d="M35 28h19v18h-5v7l-8-7h-6z" fill="#fff0a8" stroke="#244653" stroke-width="2"/><path d="M15 24h18" stroke="#244653" stroke-width="3" stroke-linecap="round"/>'],
 predict:['#332953','#b5a8ff','#f1b0df','<path d="M22 51h20l5 5H17z" fill="#9782df"/><circle cx="32" cy="31" r="21" fill="#7e68c4" stroke="#e4cfff" stroke-width="2.5"/><path d="M15 31q17-19 34 0-17 19-34 0z" fill="#f8ebff"/><circle cx="32" cy="31" r="8" fill="#5c46a3"/><circle cx="34" cy="28" r="2.3" fill="#f8ebff"/><path d="M14 11l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM49 39l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#f1b0df"/>'],
 word:['#254149','#75ebc9','#ffd677','<rect x="8" y="11" width="35" height="27" rx="10" fill="#8ce5ce"/><path d="M18 36l-5 9 15-9" fill="#8ce5ce"/><rect x="24" y="29" width="32" height="23" rx="8" fill="#ffd677"/><path d="M45 50l7 7-2-9" fill="#ffd677"/><path d="M16 23h18M16 29h10" stroke="#31534f" stroke-width="3" stroke-linecap="round"/><circle cx="33" cy="40" r="2.5" fill="#8f6634"/><circle cx="40" cy="40" r="2.5" fill="#8f6634"/><circle cx="47" cy="40" r="2.5" fill="#8f6634"/>'],
 sketch:['#3f2e50','#fbabce','#f9d578','<path d="M10 40c-5-15 8-28 24-28 10 0 18 6 18 13 0 8-10 7-13 12-4 6 4 8 1 13 0 9-25 4-30-10z" fill="#e8a6d0"/><circle cx="21" cy="25" r="4" fill="#ffd66d"/><circle cx="31" cy="21" r="4" fill="#7ae7c3"/><circle cx="19" cy="36" r="4" fill="#a993e6"/><circle cx="31" cy="42" r="4" fill="#7bbfea"/><path d="M38 40l12-28q3-6 8-2t0 9L44 44l-9 7z" fill="#f9d578" stroke="#a06a48" stroke-width="2"/><path d="M35 51l3-11 6 4z" fill="#835b4d"/>'],
 bluff:['#473040','#f79c92','#9aebcd','<path d="M9 15q15 6 27-1v18q-6 14-14 14T9 32z" fill="#f79c92"/><path d="M31 25q13 4 25-4v19q-7 13-13 13-8 0-12-11z" fill="#9aebcd"/><path d="M14 24l5 1m7 0 5-2M16 33q6 6 13 0M37 34l4 2m8-1 4-2M38 45q6-6 12-1" fill="none" stroke="#573442" stroke-width="3" stroke-linecap="round"/><path d="M20 10l7-5M42 14l6-7" stroke="#ffdf98" stroke-width="2.5" stroke-linecap="round"/>'],
 code:['#233b52','#81e8ef','#a6b6ff','<path d="M20 26v-6q0-13 12-13t12 13v6" stroke="#9db7fc" stroke-width="5" fill="none"/><rect x="12" y="24" width="40" height="32" rx="10" fill="#6dbdcc" stroke="#c7f4fa" stroke-width="2"/><circle cx="32" cy="36" r="5" fill="#263e52"/><path d="M29 39h6v9h-6zM5 34h7M52 34h7M5 46h7M52 46h7" fill="#263e52" stroke="#a6b6ff" stroke-width="2"/><circle cx="5" cy="34" r="2.7" fill="#81e8ef"/><circle cx="59" cy="46" r="2.7" fill="#81e8ef"/>'],
 memory:['#442b58','#d5abff','#ffcf80','<rect x="13" y="14" width="31" height="41" rx="6" transform="rotate(-12 28 34)" fill="#79579e" stroke="#d6b4f6" stroke-width="2"/><rect x="22" y="9" width="31" height="41" rx="6" transform="rotate(8 37 29)" fill="#e7caff" stroke="#a67ac6" stroke-width="2"/><path d="M37 17l4 8 9 1-6 6 1 9-8-4-8 4 2-9-7-6 9-1z" fill="#e3a844" stroke="#9f6a32" stroke-width="1.2"/><path d="M13 38h12m-10 5h9" stroke="#d6b4f6" stroke-width="2.4" stroke-linecap="round"/>'],
 classic:['#473f31','#ffe0a0','#fead88','<path d="M32 6l6 7 9-1 3 9 8 5-4 9 2 9-9 3-7 8-8-4-8 4-7-8-9-3 2-9-4-9 8-5 3-9 9 1z" fill="#e1aa55" stroke="#fff0c0" stroke-width="2"/><circle cx="32" cy="31" r="19" fill="#ffe0a0"/><path d="M25 25q1-8 9-7 8 1 6 7-1 3-6 6-2 1-2 5M32 42h.1" stroke="#805a32" stroke-width="5" fill="none" stroke-linecap="round"/>'],
 puzzle:['#345048','#94e6c0','#ffd68b','<path d="M11 14h17v7a6 6 0 1112 0v-7h13v17h-7a6 6 0 100 12h7v10H36v-7a6 6 0 10-12 0v7H11V36h7a6 6 0 100-12h-7z" fill="#94e6c0" stroke="#d8f6e7" stroke-width="2"/><circle cx="47" cy="10" r="3" fill="#ffd68b"/><path d="M15 48l6-6M47 48l-5-5" stroke="#558d78" stroke-width="2"/>'],
 match:['#3d3653','#d0b7fd','#9be8ca','<rect x="9" y="12" width="29" height="39" rx="7" transform="rotate(-10 24 32)" fill="#9e83d0" stroke="#e4d4fc" stroke-width="2"/><rect x="25" y="12" width="29" height="39" rx="7" transform="rotate(10 40 32)" fill="#bcefdc" stroke="#e2faef" stroke-width="2"/><path d="M16 24l7-3 8 3-1 9-7 5-7-5z" fill="#d0b7fd"/><path d="M33 24l7-3 8 3-1 9-7 5-7-5z" fill="#4e8f80"/><path d="M12 53q20 8 40 0" fill="none" stroke="#d0b7fd" stroke-width="2" stroke-linecap="round"/>'],
 quiz:['#4a3b31','#ffe1a2','#f6a6a5','<rect x="11" y="12" width="42" height="42" rx="9" fill="#e5b86e" stroke="#fff3ce" stroke-width="2"/><path d="M19 24h6M19 32h6M19 40h6M29 24h16M29 32h16M29 40h16" stroke="#7d5a3b" stroke-width="3" stroke-linecap="round"/><path d="M18 35l5 5 8-12" stroke="#4d8e77" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="15" r="7" fill="#f6a6a5" stroke="#fbe4da" stroke-width="1.5"/>'],
 estimate:['#354457','#99d9f5','#f9d587','<path d="M11 48V24a21 21 0 1142 0v24z" fill="#8dbedb" stroke="#dceef8" stroke-width="2"/><path d="M18 38a14 14 0 0128 0" stroke="#35485a" stroke-width="3" fill="none"/><path d="M32 38l10-12" stroke="#f9d587" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="38" r="3.8" fill="#35485a"/><path d="M19 46h26" stroke="#35485a" stroke-width="3" stroke-linecap="round"/>'],
 vote:['#43324c','#d5a9fc','#e9d5f6','<rect x="10" y="28" width="44" height="27" rx="6" fill="#a783c2" stroke="#e9d5f6" stroke-width="2"/><path d="M19 34h26" stroke="#66477e" stroke-width="4" stroke-linecap="round"/><rect x="24" y="9" width="23" height="28" rx="4" transform="rotate(-15 36 23)" fill="#e9d5f6" stroke="#9a73b3" stroke-width="2"/><path d="M29 21l5 5 8-12" fill="none" stroke="#579986" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>'],
 order:['#2f454f','#8ee3d8','#ffd99a','<rect x="18" y="10" width="29" height="12" rx="4" fill="#8ee3d8"/><rect x="18" y="26" width="35" height="12" rx="4" fill="#93b8df"/><rect x="18" y="42" width="22" height="12" rx="4" fill="#ffd99a"/><path d="M9 16v32m-4-4 4 5 4-5M24 16h15M24 32h20M24 48h8" stroke="#d9f0ee" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'],
 wild:['#4b3657','#ffb9d9','#b4f1d9','<rect x="14" y="14" width="36" height="36" rx="9" transform="rotate(13 32 32)" fill="#d29aca" stroke="#f9dcf1" stroke-width="2"/><circle cx="23" cy="24" r="3" fill="#643e6f"/><circle cx="41" cy="24" r="3" fill="#643e6f"/><circle cx="32" cy="32" r="3" fill="#643e6f"/><circle cx="23" cy="41" r="3" fill="#643e6f"/><circle cx="41" cy="41" r="3" fill="#643e6f"/><path d="M9 9l3 8 8 3-8 3-3 8-3-8-3-3 3-3z" fill="#b4f1d9"/>'],
 xo:['#392e51','#ffb1c8','#b5e9e0','<rect x="7" y="7" width="50" height="50" rx="10" fill="#28213e" stroke="#8873ae" stroke-width="2.5"/><path d="M24 11v42M40 11v42M11 24h42M11 40h42" stroke="#7e6d9f" stroke-width="2"/><path d="M13 13l8 8m0-8-8 8M29 29l8 8m0-8-8 8M45 45l8 8m0-8-8 8" stroke="#ffb1c8" stroke-width="3.5" stroke-linecap="round"/><circle cx="33" cy="17" r="5.6" fill="none" stroke="#b5e9e0" stroke-width="3"/><circle cx="17" cy="33" r="5.6" fill="none" stroke="#b5e9e0" stroke-width="3"/>'],
 connect4:['#243b51','#ef8797','#ffd27b','<rect x="8" y="9" width="48" height="42" rx="8" fill="#6282ad" stroke="#a9c4e8" stroke-width="2"/><path d="M14 51v6M50 51v6" stroke="#a9c4e8" stroke-width="4" stroke-linecap="round"/><circle cx="16" cy="17" r="5" fill="#243b51"/><circle cx="26" cy="17" r="5" fill="#243b51"/><circle cx="38" cy="17" r="5" fill="#243b51"/><circle cx="48" cy="17" r="5" fill="#243b51"/><circle cx="16" cy="30" r="5" fill="#243b51"/><circle cx="26" cy="30" r="5" fill="#ffd27b"/><circle cx="38" cy="30" r="5" fill="#ef8797"/><circle cx="48" cy="30" r="5" fill="#243b51"/><circle cx="16" cy="43" r="5" fill="#ef8797"/><circle cx="26" cy="43" r="5" fill="#ef8797"/><circle cx="38" cy="43" r="5" fill="#ef8797"/><circle cx="48" cy="43" r="5" fill="#ef8797"/>'],
 parking:['#254738','#8be4a0','#e4f8d4','<path d="M9 9h46v46H9z" stroke="#80ba90" stroke-width="3" stroke-dasharray="5 4" fill="none"/><rect x="20" y="10" width="24" height="44" rx="8" fill="#8be4a0" stroke="#e4f8d4" stroke-width="2"/><path d="M24 22l3-7h10l3 7-3 6H27zM25 38h14v7l-3 4h-8l-3-4z" fill="#345d57"/><path d="M19 19h-4v9h4m26-9h4v9h-4M19 37h-4v9h4m26-9h4v9h-4" fill="#1b2c2d"/><path d="M26 11v2m12-2v2" stroke="#fff9d1" stroke-width="3"/>'],
 delivery:['#473a2c','#f8c781','#ffebbc','<path d="M17 20l17-10 20 10v28L34 57 17 47z" fill="#e9b36c" stroke="#ffebbc" stroke-width="2"/><path d="M17 20l17 10 20-10M34 30v27" stroke="#96623e" stroke-width="2.5" fill="none"/><path d="M24 16l19 10v14l-7-3v-7L18 20z" fill="#f5e6ba"/><path d="M8 19h8M5 27h9M8 36h7M5 44h9" stroke="#f8c781" stroke-width="3" stroke-linecap="round"/>'],
 race:['#422e46','#f6b0b8','#ffe2a1','<path d="M15 53L25 10" stroke="#e6ddf0" stroke-width="4" stroke-linecap="round"/><path d="M25 11q10-2 18 3 6 4 15 2l-7 22q-10 2-17-4-7-4-15-1z" fill="#f6e8ec" stroke="#e4cdd9" stroke-width="2"/><path d="M25 11l11 1-3 11-11-1zM44 14l14 2-4 11-13-3zM33 23l8 1-3 11-8-1zM19 33l4-11 10 1-3 11zM38 35l3-11 13 3-3 11z" fill="#5b3e64"/><path d="M10 42h8M4 48h12M6 57h12" stroke="#f6b0b8" stroke-width="3" stroke-linecap="round"/>'],
 snake:['#26433a','#afe48c','#f1d899','<path d="M18 46h19q8 0 8-8t-8-8H24q-8 0-8-8t8-8h14" stroke="#a1d681" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="43" cy="14" r="8" fill="#bfed90"/><circle cx="45" cy="12" r="2" fill="#294839"/><path d="M49 15l7 1 2 3m-2-3 3-1" stroke="#f7c3bb" stroke-width="2" fill="none"/><circle cx="52" cy="48" r="7" fill="#ed8d85"/><path d="M52 41q-2-5 3-6" fill="none" stroke="#cceb9c" stroke-width="2"/>'],
 breakout:['#243d52','#75d5ed','#ffc97f','<rect x="7" y="10" width="15" height="8" rx="2" fill="#83dcea"/><rect x="24" y="10" width="15" height="8" rx="2" fill="#c8a7ed"/><rect x="41" y="10" width="15" height="8" rx="2" fill="#f7bd79"/><rect x="7" y="20" width="15" height="8" rx="2" fill="#f7bd79"/><rect x="24" y="20" width="15" height="8" rx="2" fill="#83dcea"/><rect x="41" y="20" width="15" height="8" rx="2" fill="#c8a7ed"/><path d="M18 50l17-15" stroke="#b8e9f0" stroke-width="2.5" stroke-dasharray="4 3"/><circle cx="38" cy="33" r="5" fill="#fff1bb"/><rect x="15" y="51" width="34" height="8" rx="4" fill="#75d5ed"/>'],
 reaction:['#493730','#ffd58e','#f7a68f','<circle cx="32" cy="32" r="24" fill="none" stroke="#c68c60" stroke-width="2"/><circle cx="32" cy="32" r="17" fill="none" stroke="#e2ae7f" stroke-width="2"/><path d="M34 7L17 36h15l-3 21 19-32H33z" fill="#ffd58e" stroke="#fff0bb" stroke-width="2" stroke-linejoin="round"/><path d="M8 32h7M49 32h7M32 8v6M32 50v6" stroke="#f7a68f" stroke-width="2.5" stroke-linecap="round"/>'],
 group:['#28483f','#9ee4c6','#d5f5e3','<circle cx="32" cy="17" r="9" fill="#d5f5e3"/><circle cx="15" cy="23" r="7" fill="#84bfad"/><circle cx="49" cy="23" r="7" fill="#84bfad"/><path d="M7 44v-7q0-9 9-9t10 9v7zM38 44v-7q0-9 10-9t9 9v7z" fill="#84bfad"/><path d="M18 54V38q0-14 14-14t14 14v16z" fill="#a2e7cc" stroke="#d5f5e3" stroke-width="2"/>'],
 solo:['#46315b','#cea9ed','#f9d88e','<path d="M9 32q1-15 12-15h22q11 0 12 15l3 12q1 10-8 11-4 0-11-8H25q-7 8-11 8-9-1-8-11z" fill="#b18ed8" stroke="#e0caf5" stroke-width="2"/><path d="M19 26v13m-6-6h12" stroke="#3d2e55" stroke-width="4" stroke-linecap="round"/><circle cx="43" cy="27" r="3.5" fill="#f9d88e"/><circle cx="49" cy="34" r="3.5" fill="#f2b7c5"/><path d="M28 40h8" stroke="#664981" stroke-width="3" stroke-linecap="round"/>'],
};
function gameLogo(id,variant='card'){
 const [background,accent,secondary,art]=Object.hasOwn(homeGameLogos,id)?homeGameLogos[id]:homeGameLogos.solo;
 const size=['card','heading','small','solo'].includes(variant)?variant:'card';
 return '<svg class="game-logo game-logo--'+size+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+
 '<rect x="1" y="1" width="62" height="62" rx="13" fill="'+background+'" stroke="'+accent+'" stroke-width="1.4"/>'+
 '<path d="M7 19V12q0-5 5-5h7M45 57h7q5 0 5-5v-7" fill="none" stroke="'+secondary+'" opacity=".38" stroke-width="1.5" stroke-linecap="round"/>'+art+'</svg>';
}
const homeSoloModes=[['parking','ركن عربيات'],['delivery','مندوب التوصيل'],['race','سباق الشارع'],['snake','الثعبان'],['breakout','كسر الطوب'],['reaction','سرعة رد الفعل'],['xo','X O'],['connect4','وصّل أربعة']];
const homeEscape=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
const homeSearchText=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const starterGames=[
 ['challenge','اختار بين إجابتين'],
 ['word','قول كلمة زي صاحبك'],
 ['xo','حط ٣ علامات في صف']
];
function homeIntroMarkup(lastRoom){
 const resume=/^[a-f0-9]{16}$/.test(lastRoom??'')?'<a class="home-quick-link" href="/?room='+homeEscape(lastRoom)+'">↩ ارجع لآخر أوضة</a>':'';
 return '<div class="home-hero"><div><h1>لمّة لعب<span class="home-title-dot" aria-hidden="true">✦</span></h1><p>العب مع أصحابك أو جرّب لعبة لوحدك.</p></div><img class="brand-icon" src="/icons/192.png" width="88" height="88" alt=""></div>'+
 '<section class="home-start-section" aria-labelledby="home-start-title"><h2 id="home-start-title">تحب تلعب إزاي؟</h2><p>اختار طريقة واحدة وابدأ على طول — من غير حساب.</p><nav class="home-play-paths" aria-label="طرق بدء اللعب">'+
 '<a href="/arcade" class="home-path home-path-solo arcade-entry"><span class="home-path-icon" aria-hidden="true">'+gameLogo('solo')+'</span><span><span class="home-path-label">ابدأ فورًا • لاعب واحد</span><strong>العب لوحدك</strong><small>جرّب ألعاب المهارة أو نافس الكمبيوتر</small></span><span class="home-path-arrow" aria-hidden="true">←</span></a>'+
 '<a href="#start" data-home-play="group" class="home-path home-path-group"><span class="home-path-icon" aria-hidden="true">'+gameLogo('group')+'</span><span><span class="home-path-label">٢–١٢ لاعب حسب اللعبة</span><strong>اعمل أوضة جديدة</strong><small>اختار لعبة وابعت لينك لأصحابك</small></span><span class="home-path-arrow" aria-hidden="true">←</span></a>'+
 '<a href="/?join=code" class="home-path home-path-join"><span class="home-path-icon" aria-hidden="true"><svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="25" y="8" width="15" height="32" rx="3"/><path d="M5 24h25m-8-8 8 8-8 8"/></svg></span><span><span class="home-path-label">صاحبك عمل أوضة؟</span><strong>ادخل بكود الدعوة</strong><small>اكتب الكود والاسم وابدأ معاه</small></span><span class="home-path-arrow" aria-hidden="true">←</span></a></nav></section>'+
 '<section class="home-starters" aria-labelledby="home-starters-title"><h2 id="home-starters-title">ألعاب سهلة تبدأ بيها</h2><div class="home-starter-grid">'+
 starterGames.map(([id,rule])=>'<button type="button" data-home-starter="'+id+'">'+gameLogo(id,'small')+'<span><strong>'+homeEscape(homeGameTitle(id,id==='xo'?'إكس أو':''))+'</strong><small>'+rule+'</small></span></button>').join('')+'</div></section>'+
 '<div class="home-quick-links"><a class="home-quick-link" href="/arcade?game=xo&amp;opponent=local">العبوا إكس أو على نفس الجهاز</a><a class="home-quick-link" href="/arcade?view=local">ألعاب للصحاب · ٢–٦ لاعبين</a>'+resume+'</div>'+
 '<a class="home-offline-entry" href="/offline/" target="_blank" rel="noopener"><strong>العب أوفلاين</strong><span>ثبّت لمّة لعب على الموبايل والعب من غير نت</span><span aria-hidden="true">←</span></a>'+
 '<section class="home-solo-preview" aria-label="ألعاب الأركيد الفردي"><div class="home-solo-head"><h2>جرّب لعبة سريعة</h2><a href="/arcade">كل الألعاب الفردية ←</a></div><div class="home-solo-icons">'+homeSoloModes.map(([id,title])=>'<a class="home-solo-game" href="/arcade?game='+id+'">'+gameLogo(id,'solo')+'<span>'+homeEscape(title)+'</span></a>').join('')+'</div></section>';
}
function homeModePicker(current,label,cards=modeCards){
 const selected=cards.find(([id])=>id===current)??cards[0];
 if(!selected)return '';
 const filters=homeCategories.map(([id,text])=>'<button type="button" class="home-filter" data-home-category="'+id+'" aria-pressed="'+(id==='all')+'">'+text+'</button>').join('');
 const choices=cards.map(([id,title,description])=>{
  const [,category,badge,aliases]=homeModeMeta[id]??['🎮','party','تحدّي جديد',''];
  const isNew=newHomeModes.has(id);
  const guide=homeGameGuides[id];
  const displayTitle=homeGameTitle(id,title);
  const shortCopy=guide?.[1]??description;
  const search=homeSearchText([id,title,displayTitle,shortCopy,description,badge,aliases,isNew?'جديد':''].join(' '));
  const guideMarkup=guide?'<span class="home-mode-guide"><span class="home-mode-guide-heading">بتتلعب إزاي؟</span>'+
   guide[2].map((step,index)=>'<span class="home-mode-step"><span aria-hidden="true">'+(index+1).toLocaleString('ar-EG')+'</span><span>'+homeEscape(step)+'</span></span>').join('')+'</span>':'';
  return '<label class="home-mode-card" data-home-mode="'+homeEscape(id)+'" data-home-mode-category="'+category+'" data-home-search="'+homeEscape(search)+'" data-home-title="'+homeEscape(displayTitle)+'">'+
   '<input type="radio" name="mode" aria-label="'+homeEscape(displayTitle)+'"'+(isNew?' aria-description="لعبة جديدة"':'')+' value="'+homeEscape(id)+'" '+(id===selected[0]?'checked':'')+'><span class="home-mode-top"><span class="home-mode-icon" aria-hidden="true">'+gameLogo(id)+'</span><span class="home-mode-check" aria-hidden="true">✓</span></span><strong>'+homeEscape(displayTitle)+(isNew?' <span class="home-mode-new">جديد</span>':'')+'</strong><small>'+homeEscape(shortCopy)+'</small><span class="home-mode-badge">'+homeEscape(badge)+'</span>'+guideMarkup+'</label>';
 }).join('');
 return '<fieldset class="home-mode-picker round-pick" data-home-picker><legend>'+homeEscape(label)+'</legend>'+
 '<p class="home-picker-caption">دوس على أي لعبة عشان تختارها وتشوف شرحها قبل ما تبدأ.</p><div class="home-search-row"><label class="home-search-wrap"><span aria-hidden="true">⌕</span><input type="search" data-home-query aria-label="دوّر على لعبة" placeholder="دوّر على لعبة…" autocomplete="off"></label><button type="button" class="home-reset" data-home-reset aria-label="امسح البحث والفلاتر">مسح</button></div>'+
 '<div class="home-filters" role="group" aria-label="تصنيف الألعاب">'+filters+'</div>'+
 '<p class="home-count" data-home-count aria-live="polite">'+cards.length.toLocaleString('ar-EG')+' ألعاب</p><div class="home-mode-grid">'+choices+'</div>'+
 '<div class="home-empty" data-home-empty hidden><span aria-hidden="true">🔎</span><strong>مفيش لعبة مطابقة للبحث</strong><small>جرّب كلمة تانية أو امسح الفلاتر.</small><button type="button" data-home-reset>اعرض كل الألعاب</button></div>'+
 '<div class="home-selected" aria-live="polite"><span class="home-selected-check" aria-hidden="true">✓</span> <span>اللعبة المختارة: <strong data-home-selected>'+homeEscape(homeGameTitle(selected[0],selected[1]))+'</strong></span></div></fieldset>';
}
function bindHomeEnhancements(root){
 for(const entry of root.querySelectorAll('[data-home-play="group"],[data-home-starter]')){
  if(entry.dataset.homeBound)continue;
  entry.dataset.homeBound='1';
  entry.addEventListener('click',event=>{
   const field=root.querySelector('#start #name');
   if(!field)return;
   event.preventDefault();
   const setup=root.querySelector('#room-setup');
   if(setup)setup.open=true;
   if(entry.dataset.homeStarter){
    const game=setup?.querySelector('[data-home-mode="'+entry.dataset.homeStarter+'"] input');
    game?.click();
   }
   (field.readOnly?root.querySelector('#start [data-home-query]')??field:field).focus({preventScroll:true});
   root.querySelector('#start')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  });
 }
 for(const picker of root.querySelectorAll('[data-home-picker]')){
  if(picker.dataset.homeBound)continue;
  picker.dataset.homeBound='1';
  const input=picker.querySelector('[data-home-query]');
  const filters=[...picker.querySelectorAll('[data-home-category]')];
  const cards=[...picker.querySelectorAll('[data-home-mode]')];
  const count=picker.querySelector('[data-home-count]'),empty=picker.querySelector('[data-home-empty]'),selected=picker.querySelector('[data-home-selected]');
  let category='all';
  function refresh(){
   const terms=homeSearchText(input.value).split(' ').filter(Boolean);
   let visible=0;
   for(const card of cards){
    const categoryMatches=category==='new'?newHomeModes.has(card.dataset.homeMode):
     category==='all'||card.dataset.homeModeCategory===category;
    const searchMatches=terms.every(term=>card.dataset.homeSearch.includes(term));
    card.hidden=!(categoryMatches&&searchMatches);
    if(!card.hidden)visible++;
   }
   count.textContent=visible===1?'لعبة واحدة':visible===2?'لعبتين':visible.toLocaleString('ar-EG')+' ألعاب';
   empty.hidden=visible!==0;
   const checked=cards.find(card=>card.querySelector('input:checked'));
   if(checked){
    selected.textContent=checked.dataset.homeTitle+(checked.hidden?' (خارج الفلتر الحالي)':'');
    const submitMode=picker.closest('form')?.querySelector('[data-start-mode]');
    if(submitMode)submitMode.textContent=checked.dataset.homeTitle;
   }
  }
  function chooseCategory(id){category=id;for(const button of filters)button.setAttribute('aria-pressed',String(button.dataset.homeCategory===id));refresh();}
  for(const button of filters)button.addEventListener('click',()=>chooseCategory(button.dataset.homeCategory));
  for(const button of picker.querySelectorAll('[data-home-reset]'))button.addEventListener('click',()=>{input.value='';chooseCategory('all');input.focus();});
  input.addEventListener('input',refresh);
  input.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();}else if(event.key==='Escape'){input.value='';chooseCategory('all');}});
  picker.addEventListener('change',event=>{if(event.target.matches('input[name="mode"]'))refresh();});
  refresh();
 }
}
