/* R225 | full-field Living Water. Source deviations sampled from the original V10.
 * The central invitation is the only reading void. No bilateral bank model.
 * The eight fields and seven joins have independent compositions. */
;(()=>{
 const edition=new URLSearchParams(location.search).get('current'),spring=edition!=='r227',refined=spring&&edition!=='r228';
 const root=document.documentElement,visit=root.classList.contains('art225'),form=root.classList.contains('art225-form');if(!visit&&!form)return;
 const source=[{"id":131,"w":0.5,"o":0.1,"v":[0,-0.01453,-0.02698,-0.03723,-0.04523,-0.05101,-0.05474,-0.05669,-0.05725,-0.05592,-0.04988,-0.04037,-0.02887,-0.0167,-0.00498,0.00533,0.01344,0.01871,0.0206,0.01872,0.01419,0.00993,0.00612,0.00284,0]},{"id":135,"w":0.6,"o":0.1,"v":[0,-0.0135,-0.02497,-0.0343,-0.04144,-0.04643,-0.0494,-0.05064,-0.05051,-0.04856,-0.04215,-0.03251,-0.02111,-0.00925,0.00197,0.01161,0.01889,0.02319,0.02398,0.02089,0.01517,0.01002,0.0057,0.00237,0]},{"id":139,"w":0.6,"o":0.2,"v":[0,-0.0124,-0.02286,-0.03125,-0.03752,-0.04169,-0.0439,-0.0444,-0.04355,-0.04092,-0.03415,-0.02445,-0.01325,-0.0018,0.00883,0.01772,0.02413,0.02746,0.02722,0.02303,0.01626,0.0103,0.00548,0.00206,0]},{"id":143,"w":0.6,"o":0.1,"v":[0,-0.01126,-0.02065,-0.02807,-0.03343,-0.03676,-0.03816,-0.03786,-0.03619,-0.0328,-0.02565,-0.01595,-0.00504,0.00587,0.01577,0.0238,0.02926,0.03158,0.0303,0.02507,0.01732,0.01061,0.00534,0.00181,0]},{"id":147,"w":0.6,"o":0.1,"v":[0,-0.01005,-0.01834,-0.02474,-0.02919,-0.03166,-0.03224,-0.03114,-0.02863,-0.02446,-0.01698,-0.00735,0.00316,0.01344,0.02253,0.02965,0.03413,0.03546,0.03321,0.02707,0.01852,0.01116,0.00545,0.00174,0]},{"id":151,"w":0.6,"o":0.1,"v":[0,-0.00883,-0.01602,-0.02142,-0.02494,-0.02655,-0.0263,-0.02434,-0.02091,-0.01586,-0.00803,0.00148,0.01152,0.02106,0.02925,0.03536,0.03881,0.03912,0.03594,0.02897,0.01971,0.01179,0.00567,0.00175,0]},{"id":154,"w":0.554,"o":0.191,"v":[0,-0.00789,-0.01423,-0.01887,-0.02169,-0.02263,-0.02173,-0.01911,-0.01497,-0.00923,-0.00116,0.00822,0.01783,0.02674,0.03417,0.03947,0.04212,0.04168,0.03783,0.03032,0.02065,0.01236,0.00596,0.00185,0]},{"id":158,"w":0.6,"o":0.2,"v":[0,-0.00665,-0.01186,-0.01548,-0.01736,-0.01742,-0.01564,-0.01208,-0.00691,-0.00019,0.0082,0.01733,0.02627,0.03424,0.04058,0.04474,0.04628,0.04485,0.0402,0.03212,0.02205,0.0134,0.00664,0.00219,0]},{"id":162,"w":0.6,"o":0.2,"v":[0,-0.0054,-0.00949,-0.01207,-0.01298,-0.01211,-0.00939,-0.00484,0.00142,0.00919,0.01789,0.0267,0.03488,0.04179,0.04692,0.04985,0.05023,0.04781,0.04238,0.03382,0.02349,0.01455,0.00746,0.00263,0]},{"id":166,"w":0.701,"o":0.245,"v":[0,-0.00418,-0.00715,-0.0087,-0.00866,-0.00686,-0.0032,0.00236,0.00975,0.0186,0.02759,0.03602,0.04334,0.04911,0.05296,0.0546,0.05381,0.05041,0.0443,0.03539,0.02494,0.01582,0.00845,0.0032,0]},{"id":170,"w":0.7,"o":0.2,"v":[0,-0.003,-0.00488,-0.00543,-0.00443,-0.00169,0.00296,0.00959,0.01817,0.02816,0.03745,0.04545,0.05185,0.0564,0.0589,0.05921,0.05721,0.05286,0.04611,0.03695,0.02652,0.01729,0.00964,0.00391,0]},{"id":174,"w":0.703,"o":0.203,"v":[0,-0.00184,-0.00265,-0.0022,-0.00024,0.00347,0.00913,0.01685,0.02667,0.03783,0.04737,0.05487,0.06025,0.06348,0.06454,0.06345,0.06023,0.05494,0.04763,0.03837,0.02813,0.0189,0.01102,0.00475,0]},{"id":178,"w":0.7,"o":0.2,"v":[0,-0.00073,-0.00051,0.00093,0.00385,0.00854,0.01522,0.02407,0.03516,0.04752,0.05731,0.06427,0.06858,0.07042,0.06998,0.06745,0.06299,0.05678,0.04896,0.03969,0.02974,0.0206,0.01251,0.00567,0]},{"id":182,"w":0.7,"o":0.2,"v":[0,0.00032,0.00155,0.00396,0.00784,0.0135,0.02122,0.03119,0.04353,0.05704,0.06701,0.07337,0.07655,0.07697,0.07502,0.07105,0.06538,0.0583,0.05005,0.04087,0.03131,0.02233,0.01407,0.00665,0]},{"id":186,"w":0.638,"o":0.101,"v":[0,0.00134,0.00354,0.00691,0.01176,0.01841,0.02717,0.03829,0.05189,0.06655,0.0767,0.08241,0.08442,0.08337,0.07987,0.07443,0.06754,0.0596,0.05096,0.04193,0.03287,0.02409,0.01568,0.00768,0]},{"id":190,"w":0.7,"o":0.2,"v":[0,0.0023,0.00545,0.00976,0.01556,0.02321,0.03301,0.04524,0.06005,0.07579,0.08603,0.09106,0.09187,0.08935,0.0843,0.07742,0.06934,0.06059,0.05161,0.0428,0.03428,0.02577,0.01725,0.00868,0]},{"id":193,"w":0.7,"o":0.3,"v":[0,0.00299,0.00684,0.01186,0.01838,0.02678,0.03737,0.05045,0.06615,0.08268,0.09298,0.09748,0.09737,0.09371,0.08748,0.07951,0.07054,0.06119,0.05199,0.04338,0.03532,0.02704,0.01844,0.00945,0]},{"id":197,"w":0.799,"o":0.248,"v":[0,0.00386,0.0086,0.01452,0.02199,0.03136,0.04297,0.05709,0.07388,0.09131,0.10159,0.10534,0.10401,0.0989,0.09117,0.08183,0.07175,0.06168,0.05224,0.04396,0.03654,0.0286,0.01996,0.01043,0]},{"id":201,"w":0.8,"o":0.2,"v":[0,0.00469,0.0103,0.01714,0.02555,0.03591,0.04852,0.06367,0.08148,0.09973,0.10995,0.11295,0.11041,0.10386,0.09466,0.08399,0.07284,0.06208,0.05242,0.04445,0.03767,0.03007,0.02139,0.01136,0]},{"id":205,"w":0.796,"o":0.301,"v":[0,0.00546,0.0119,0.01962,0.02895,0.04025,0.05383,0.06993,0.08867,0.10764,0.11774,0.11995,0.11622,0.10827,0.09765,0.08568,0.07351,0.06209,0.05222,0.04459,0.03844,0.03122,0.02255,0.01213,0]},{"id":209,"w":0.8,"o":0.2,"v":[0,0.00622,0.01347,0.02206,0.0323,0.04452,0.05899,0.07593,0.09544,0.11492,0.1248,0.12623,0.12136,0.11211,0.10018,0.08704,0.07395,0.06195,0.05193,0.04463,0.03908,0.03222,0.02358,0.01281,0]},{"id":213,"w":0.8,"o":0.2,"v":[0,0.00694,0.015,0.02445,0.03559,0.04868,0.06398,0.08165,0.10173,0.12149,0.13104,0.13167,0.12572,0.11527,0.10216,0.08797,0.07406,0.06156,0.05143,0.04443,0.03944,0.03292,0.02435,0.01333,0]},{"id":217,"w":0.746,"o":0.204,"v":[0,0.00766,0.01652,0.02681,0.0388,0.05272,0.06876,0.08703,0.10752,0.12741,0.13656,0.1364,0.12944,0.11789,0.10371,0.08858,0.07394,0.06099,0.05074,0.04401,0.03951,0.03331,0.02484,0.01367,0]},{"id":221,"w":0.8,"o":0.3,"v":[0,0.00836,0.018,0.02912,0.04195,0.05665,0.07335,0.09208,0.1128,0.13257,0.14122,0.14029,0.13239,0.11987,0.10475,0.08881,0.07354,0.0602,0.04983,0.0433,0.0392,0.03327,0.02494,0.01377,0]},{"id":225,"w":0.844,"o":0.243,"v":[0,0.00906,0.01947,0.0314,0.04501,0.06041,0.07766,0.09671,0.11745,0.13692,0.14499,0.14331,0.13458,0.12122,0.10532,0.0887,0.07293,0.05927,0.04883,0.04246,0.03868,0.033,0.02483,0.01372,0]},{"id":229,"w":0.9,"o":0.3,"v":[0,0.00978,0.02096,0.03369,0.04805,0.06409,0.08176,0.10095,0.12147,0.14035,0.14772,0.14531,0.13587,0.12183,0.10533,0.08822,0.07207,0.05818,0.04765,0.04136,0.03776,0.03227,0.02428,0.0134,0]},{"id":233,"w":0.9,"o":0.4,"v":[0,0.01049,0.02245,0.03594,0.051,0.06758,0.08555,0.10471,0.12477,0.14284,0.14943,0.14633,0.13627,0.12171,0.10479,0.08735,0.07095,0.05691,0.04631,0.04004,0.03653,0.03118,0.02342,0.01288,0]},{"id":236,"w":0.9,"o":0.4,"v":[0,0.01103,0.02355,0.0376,0.05313,0.07005,0.08815,0.10715,0.1267,0.14398,0.14991,0.1463,0.13587,0.12105,0.10394,0.08638,0.06991,0.05583,0.04521,0.03893,0.03544,0.03018,0.02261,0.01239,0]},{"id":240,"w":0.9,"o":0.3,"v":[0,0.01179,0.02509,0.03986,0.05598,0.07326,0.0914,0.11003,0.12872,0.14475,0.14976,0.14553,0.13473,0.1197,0.10251,0.08493,0.06847,0.05438,0.04372,0.03732,0.0337,0.02847,0.02116,0.0115,0]},{"id":244,"w":0.9,"o":0.2,"v":[0,0.01258,0.02665,0.04209,0.05873,0.07627,0.0943,0.11236,0.12995,0.14452,0.14851,0.1437,0.13263,0.11756,0.10046,0.08304,0.06673,0.05274,0.04206,0.03551,0.03169,0.02648,0.01947,0.01045,0]},{"id":246,"w":0.9,"o":0.2,"v":[0,0.01299,0.02744,0.04322,0.06009,0.07771,0.09563,0.11332,0.13025,0.14398,0.14743,0.14236,0.13123,0.11623,0.09928,0.08202,0.06585,0.05193,0.04124,0.03456,0.03056,0.02531,0.01844,0.00981,0]},{"id":121,"w":0.9,"o":0.4,"v":[0,0.00243,0.00338,0.00287,0.00101,-0.00201,-0.00591,-0.01033,-0.01485,-0.01907,-0.02274,-0.02575,-0.02803,-0.02952,-0.03016,-0.02994,-0.02884,-0.02686,-0.02399,-0.02026,-0.01581,-0.01101,-0.0061,-0.0018,0]},{"id":119,"w":0.9,"o":0.3,"v":[0,0.00236,0.00331,0.00285,0.00107,-0.00189,-0.00579,-0.01029,-0.01503,-0.01957,-0.02334,-0.02629,-0.02842,-0.02974,-0.03027,-0.03003,-0.02906,-0.02738,-0.02502,-0.02202,-0.01835,-0.01391,-0.00881,-0.00357,0]},{"id":117,"w":0.9,"o":0.3,"v":[0,0.00226,0.00318,0.00277,0.00106,-0.00183,-0.00571,-0.0103,-0.01529,-0.02016,-0.02404,-0.02692,-0.02888,-0.03001,-0.0304,-0.03013,-0.02925,-0.02786,-0.02599,-0.02372,-0.02082,-0.01675,-0.01145,-0.00531,0]},{"id":113,"w":0.9,"o":0.2,"v":[0,0.00195,0.00277,0.00241,0.00085,-0.00188,-0.00566,-0.01033,-0.01567,-0.02108,-0.02508,-0.02776,-0.02938,-0.03015,-0.03028,-0.02994,-0.02929,-0.02847,-0.02758,-0.02673,-0.02535,-0.02203,-0.01643,-0.00861,0]},{"id":109,"w":0.9,"o":0.2,"v":[0,0.0015,0.00211,0.00174,0.00031,-0.00221,-0.00583,-0.01048,-0.01605,-0.02188,-0.02594,-0.02841,-0.02969,-0.03011,-0.03,-0.02962,-0.0292,-0.02893,-0.02897,-0.02946,-0.02953,-0.02691,-0.02106,-0.0117,0]},{"id":105,"w":0.831,"o":0.165,"v":[0,0.00091,0.0012,0.00075,-0.00057,-0.00288,-0.00627,-0.01079,-0.01644,-0.02252,-0.02653,-0.02875,-0.02969,-0.02979,-0.02947,-0.02906,-0.02886,-0.02911,-0.03001,-0.03172,-0.0331,-0.03117,-0.02514,-0.01444,0]},{"id":102,"w":0.9,"o":0.2,"v":[0,0.00039,0.00037,-0.00018,-0.00144,-0.00358,-0.00675,-0.0111,-0.01669,-0.02282,-0.02674,-0.02876,-0.02947,-0.02937,-0.02893,-0.02854,-0.02851,-0.02913,-0.03062,-0.03316,-0.0354,-0.03394,-0.02781,-0.01626,0]},{"id":98,"w":0.8,"o":0.3,"v":[0,-0.0004,-0.00088,-0.00162,-0.00283,-0.00474,-0.00761,-0.01168,-0.01713,-0.02326,-0.02701,-0.02873,-0.02911,-0.02874,-0.02812,-0.02772,-0.02789,-0.02894,-0.03114,-0.03467,-0.03798,-0.03711,-0.03092,-0.0184,0]},{"id":94,"w":0.763,"o":0.404,"v":[0,-0.00131,-0.00237,-0.00337,-0.00456,-0.00624,-0.00875,-0.01241,-0.01752,-0.02342,-0.02687,-0.02828,-0.02836,-0.02777,-0.02706,-0.0267,-0.0271,-0.02859,-0.03142,-0.03582,-0.04006,-0.03973,-0.03352,-0.02021,0]},{"id":90,"w":0.8,"o":0.3,"v":[0,-0.00232,-0.00404,-0.00536,-0.00658,-0.00804,-0.01015,-0.01335,-0.01804,-0.02361,-0.02671,-0.02778,-0.02758,-0.02679,-0.02598,-0.02566,-0.02625,-0.02807,-0.03141,-0.0365,-0.04146,-0.04158,-0.03543,-0.02159,0]},{"id":86,"w":0.8,"o":0.3,"v":[0,-0.00339,-0.00584,-0.00757,-0.00887,-0.01016,-0.01189,-0.01458,-0.01873,-0.02381,-0.02648,-0.0272,-0.02673,-0.02577,-0.02491,-0.02464,-0.02538,-0.02749,-0.03123,-0.03682,-0.04233,-0.04281,-0.03676,-0.02258,0]},{"id":82,"w":0.8,"o":0.3,"v":[0,-0.00452,-0.00776,-0.00995,-0.01139,-0.01252,-0.01385,-0.01599,-0.0195,-0.02395,-0.02614,-0.0265,-0.0258,-0.02471,-0.02382,-0.02361,-0.0245,-0.02681,-0.03083,-0.03676,-0.04261,-0.04337,-0.03746,-0.02317,0]},{"id":78,"w":0.8,"o":0.2,"v":[0,-0.0057,-0.0098,-0.0125,-0.01413,-0.01513,-0.01607,-0.0176,-0.02038,-0.02407,-0.02571,-0.02569,-0.02477,-0.02359,-0.0227,-0.02256,-0.02357,-0.02604,-0.03023,-0.03633,-0.04237,-0.04333,-0.0376,-0.0234,0]},{"id":74,"w":0.785,"o":0.081,"v":[0,-0.00689,-0.01188,-0.01514,-0.01701,-0.01794,-0.01852,-0.01945,-0.02142,-0.02428,-0.02531,-0.02492,-0.02379,-0.02253,-0.02165,-0.02157,-0.02267,-0.02523,-0.02948,-0.0356,-0.04166,-0.04274,-0.03722,-0.02328,0]},{"id":70,"w":0.8,"o":0.2,"v":[0,-0.00807,-0.01396,-0.01783,-0.01998,-0.02088,-0.02113,-0.02146,-0.02262,-0.02458,-0.025,-0.02425,-0.02294,-0.02163,-0.02077,-0.02074,-0.02187,-0.02442,-0.02859,-0.03454,-0.04041,-0.0415,-0.03623,-0.02276,0]},{"id":66,"w":0.7,"o":0.2,"v":[0,-0.00926,-0.01607,-0.02059,-0.02308,-0.02401,-0.02397,-0.02372,-0.02403,-0.02502,-0.02478,-0.02365,-0.02217,-0.02081,-0.01996,-0.01996,-0.02109,-0.02357,-0.02757,-0.03323,-0.03879,-0.03983,-0.03484,-0.02197,0]},{"id":62,"w":0.652,"o":0.191,"v":[0,-0.01037,-0.01809,-0.02327,-0.02615,-0.02715,-0.02689,-0.02607,-0.02552,-0.02549,-0.02459,-0.0231,-0.02147,-0.02009,-0.01929,-0.01932,-0.02043,-0.02277,-0.0265,-0.03172,-0.0368,-0.03772,-0.033,-0.02088,0]},{"id":59,"w":0.7,"o":0.2,"v":[0,-0.01119,-0.0196,-0.02528,-0.02848,-0.02958,-0.02917,-0.02798,-0.02679,-0.02601,-0.02462,-0.02287,-0.02114,-0.01974,-0.01894,-0.01898,-0.02002,-0.02222,-0.02567,-0.03047,-0.03512,-0.03589,-0.03139,-0.0199,0]},{"id":55,"w":0.637,"o":0.257,"v":[0,-0.01218,-0.02144,-0.02779,-0.03144,-0.03274,-0.03223,-0.0306,-0.02867,-0.02694,-0.02492,-0.02284,-0.02095,-0.0195,-0.01868,-0.01866,-0.01956,-0.02148,-0.02449,-0.02866,-0.03265,-0.03318,-0.02898,-0.01842,0]},{"id":51,"w":0.7,"o":0.2,"v":[0,-0.0131,-0.02317,-0.0302,-0.03432,-0.03586,-0.03531,-0.03333,-0.0307,-0.02807,-0.02547,-0.02307,-0.02105,-0.01955,-0.0187,-0.01859,-0.0193,-0.02088,-0.02336,-0.02678,-0.03,-0.03023,-0.02632,-0.01675,0]},{"id":47,"w":0.7,"o":0.1,"v":[0,-0.01392,-0.02475,-0.03244,-0.03708,-0.03893,-0.03841,-0.03616,-0.03289,-0.02939,-0.02622,-0.0235,-0.02133,-0.01975,-0.01883,-0.01858,-0.01905,-0.02023,-0.02212,-0.02474,-0.02715,-0.02705,-0.02344,-0.01495,0]},{"id":43,"w":0.707,"o":0.081,"v":[0,-0.01462,-0.02613,-0.03446,-0.03962,-0.04181,-0.04141,-0.03896,-0.03515,-0.03086,-0.02717,-0.02418,-0.02186,-0.02022,-0.01921,-0.01882,-0.01901,-0.01976,-0.02103,-0.02281,-0.02435,-0.02388,-0.02055,-0.0131,0]},{"id":39,"w":0.7,"o":0.1,"v":[0,-0.01519,-0.0273,-0.03622,-0.0419,-0.04449,-0.04427,-0.04175,-0.03752,-0.03257,-0.02845,-0.02522,-0.02277,-0.02103,-0.01989,-0.01928,-0.01913,-0.01937,-0.01995,-0.0208,-0.02142,-0.02054,-0.01747,-0.01113,0]},{"id":35,"w":0.6,"o":0.1,"v":[0,-0.01562,-0.02825,-0.0377,-0.04391,-0.04694,-0.047,-0.04451,-0.04,-0.03453,-0.03004,-0.02658,-0.02398,-0.02208,-0.02075,-0.01987,-0.01933,-0.01904,-0.01892,-0.01889,-0.01862,-0.01735,-0.01453,-0.00923,0]},{"id":31,"w":0.6,"o":0.2,"v":[0,-0.01592,-0.02897,-0.03892,-0.04566,-0.04916,-0.04957,-0.04721,-0.04254,-0.03665,-0.03186,-0.02819,-0.02542,-0.02335,-0.02181,-0.02062,-0.01966,-0.01881,-0.01797,-0.01705,-0.01591,-0.01424,-0.01163,-0.00736,0]},{"id":27,"w":0.6,"o":0.2,"v":[0,-0.01608,-0.02945,-0.03985,-0.04709,-0.05111,-0.05195,-0.04986,-0.04521,-0.03909,-0.03412,-0.03029,-0.02735,-0.02506,-0.02323,-0.02166,-0.02021,-0.01874,-0.01714,-0.01532,-0.01331,-0.01122,-0.00882,-0.00551,0]},{"id":23,"w":0.6,"o":0.2,"v":[0,-0.01609,-0.02966,-0.04041,-0.04811,-0.05263,-0.05394,-0.05219,-0.04768,-0.04147,-0.03639,-0.03244,-0.02934,-0.02683,-0.02469,-0.02273,-0.02078,-0.01871,-0.01639,-0.01374,-0.01093,-0.00846,-0.00623,-0.00381,0]},{"id":20,"w":0.6,"o":0.1,"v":[0,-0.016,-0.02963,-0.0406,-0.04863,-0.05354,-0.05524,-0.05382,-0.0495,-0.04334,-0.03823,-0.03421,-0.03097,-0.02826,-0.02587,-0.02358,-0.02124,-0.01871,-0.01587,-0.01263,-0.00927,-0.00654,-0.00441,-0.00261,0]},{"id":16,"w":0.6,"o":0.1,"v":[0,-0.01578,-0.02943,-0.04062,-0.04905,-0.05447,-0.05672,-0.05579,-0.05182,-0.0458,-0.04074,-0.03665,-0.03325,-0.03028,-0.02753,-0.0248,-0.02194,-0.01881,-0.01529,-0.0113,-0.00725,-0.00417,-0.00218,-0.00112,0]},{"id":12,"w":0.6,"o":0.1,"v":[0,-0.01541,-0.02896,-0.0403,-0.04909,-0.05503,-0.05788,-0.05754,-0.05407,-0.04837,-0.04344,-0.03932,-0.03574,-0.03247,-0.02933,-0.02612,-0.02272,-0.01899,-0.01485,-0.0102,-0.00556,-0.00217,-0.00026,0.00017,0]},{"id":8,"w":0.5,"o":0.1,"v":[0,-0.01493,-0.02828,-0.03968,-0.04878,-0.0552,-0.05867,-0.059,-0.05616,-0.05096,-0.04627,-0.04216,-0.03842,-0.03485,-0.03128,-0.02758,-0.02361,-0.01929,-0.01453,-0.00927,-0.00409,-0.00042,0.00143,0.00133,0]},{"id":4,"w":0.5,"o":0.1,"v":[0,-0.01434,-0.02737,-0.03875,-0.04808,-0.05496,-0.05906,-0.06011,-0.058,-0.05343,-0.04906,-0.04501,-0.04111,-0.03722,-0.03322,-0.029,-0.02448,-0.01959,-0.01428,-0.0085,-0.00289,0.00101,0.00282,0.00229,0]},{"id":0,"w":0.5,"o":0.1,"v":[0,-0.01363,-0.02626,-0.03752,-0.04702,-0.05432,-0.05904,-0.06085,-0.05956,-0.05572,-0.05174,-0.04777,-0.04372,-0.03952,-0.03508,-0.03036,-0.02531,-0.0199,-0.01411,-0.0079,-0.00196,0.00214,0.00392,0.00306,0]}];
 const NS='http://www.w3.org/2000/svg',svg=(tag,attrs={})=>{const e=document.createElementNS(NS,tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,String(v)));return e};
 if(visit&&refined)root.classList.add('art229');
 const main=document.querySelector('main'),boards=[...document.querySelectorAll(visit?'.r218-board':'.r222-form-board')];if(!boards.length)return;
 // Shear, bend, secondary wave, localized stream opening, phase.
 const profiles=[
 [.055,.060,.014,.008,.4],[-.11,.035,.025,.018,1.6],[.035,.095,.015,.006,2.2],
 [-.045,-.072,.028,.021,3.3],[.12,.042,-.020,.013,4.4],
 [.025,-.098,.016,.006,5.1],[-.105,.061,.028,.014,5.8],[.045,-.033,.012,.009,6.4]
 ];
 const formIndex={newcomer:0,join:4,decision:6,prayer:5};
 const names=['cover','history','sunday','gatherings','ministries','prayer','invitation','contact'];
 const index=(b,i)=>visit?names.indexOf(b.closest('[data-r218-leaf]').dataset.r218Leaf):b.dataset.formKind?formIndex[b.dataset.formKind]??0:[1,2,4,5][(i-1)%4];
 const layers=boards.map(b=>{const s=svg('svg',{class:'r225-field','aria-hidden':'true',preserveAspectRatio:'none'});b.prepend(s);return s});
 const joins=visit?svg('svg',{class:'r225-joins','aria-hidden':'true',preserveAspectRatio:'none'}):null;if(joins)main.append(joins);
 const N=144,steps=32,clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t;
 function deviation(u,t){const f=u*(source.length-1),k=Math.min(source.length-2,Math.floor(f)),p=t*24,j=Math.min(23,Math.floor(p));const q=source[k],next=source[k+1];return lerp(lerp(q.v[j],q.v[j+1],p-j),lerp(next.v[j],next.v[j+1],p-j),f-k)}
 // A monotone full-width mapping; endpoints cover the two outer edges.
 // The envelope is zero at x=0 and x=1, so no arbitrary empty water bands.
 function fieldX(u,t,i){const [shear,bend,secondary,split,phase]=profiles[i],edge=Math.sin(Math.PI*u);
 const drift=shear*(2*t-1)+bend*Math.sin(2*Math.PI*t+phase)+secondary*Math.sin(3*Math.PI*t+u*2+phase);
 const opening=split*Math.tanh((u-.5)*12)*Math.sin(Math.PI*t)**2;
 return clamp(u+edge*(drift+opening+deviation(u,t)*.35),0,1)}
 // Smooth cubic interpolation, including endpoint tangents (not repeated S
 // segments with forced stops). Points ordered vertically.
 function curve(points,ends){let d='M '+points[0].map(x=>x.toFixed(2)).join(' ');const slope=i=>{if(ends&&i===0)return ends[0];if(ends&&i===points.length-1)return ends[1];const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];return (b[0]-a[0])/(b[1]-a[1]||1)};
 for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j],h=(b[1]-a[1])/3;d+=' C '+(a[0]+h*slope(j-1)).toFixed(2)+' '+(a[1]+h).toFixed(2)+' '+(b[0]-h*slope(j)).toFixed(2)+' '+(b[1]-h).toFixed(2)+' '+b.map(x=>x.toFixed(2)).join(' ')}return d}
 const rect=(e,r)=>{const q=e.getBoundingClientRect();return{x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height,b:q.bottom-r.top}};
 // R227: independent broad currents, with real field endpoints and continuously
 // varying width, curvature and line pressure. No constant side rails.
 const seamSpec=[
 {name:'spring-and-fan',a:.19,b:.24,side:-1,n:36,span:.29,phase:.45,secondary:{a:.79,b:.77,side:1,n:14,span:.15,phase:2.7}},
 {name:'wide-sweep',a:.72,b:.70,side:1,n:43,span:.34,phase:1.7},
 {name:'rolling-current',a:.24,b:.22,side:-1,n:39,span:.32,phase:3.0},
 {name:'diagonal-eddy',a:.25,b:.33,side:-1,n:31,span:.28,phase:4.2},
 {name:'surging-arc',a:.76,b:.75,side:1,n:46,span:.36,phase:5.1},
 {name:'open-confluence',a:.45,b:.48,side:-1,n:48,span:.43,phase:2.1},
 {name:'returning-tide',a:.76,b:.73,side:1,n:36,span:.30,phase:6.1}
 ];
 const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
 // At either end select a real engraved lane and its actual tangent.
 const fieldSlope=(u,t,i,a)=>{const e=.001,l=Math.max(0,t-e),h=Math.min(1,t+e);return (fieldX(u,h,i)-fieldX(u,l,i))/(h-l)*a.w/a.h};
 function broadCurrent(a,b,i,s,obstacles,branch){
 const dy=b.y-a.b,w=Math.min(a.w,b.w),short=dy<w*.24;
 const n=s.n,steps=Math.max(16,Math.min(180,Math.ceil(dy/(w*.06))));
 const margin=Math.min(10,w*.018),ramp=Math.min(w*.34,dy*.31);
 for(let j=0;j<n;j++){
 const z=j/(n-1)*2-1,spread=s.span/2;
 const ua=Math.round(clamp(s.a+z*spread,0,1)*(N-1))/(N-1);
 const ub=Math.round(clamp((short?s.a*.65+s.b*.35:s.b)+z*spread*(.78+.14*Math.sin(s.phase)),0,1)*(N-1))/(N-1);
 const x1=a.x+a.w*fieldX(ua,1,i),x2=b.x+b.w*fieldX(ub,0,i+1);
 const m1=fieldSlope(ua,1,i,a),m2=fieldSlope(ub,0,i+1,b);
 const points=[];
 for(let k=0;k<=steps;k++){
 const t=k/steps,y=a.b+t*dy,e=Math.sin(Math.PI*t)**2;
 // Hermite entrance and exit follow the source field; for long gaps limit
 // tangent contribution to the opening/closing shoulders, not the entire gap.
 const shoulder=Math.min(dy,w*.38);
 let x=lerp(x1,x2,smooth(t))+m1*shoulder*t*(1-t)**2-m2*shoulder*t*t*(1-t);
 const wave=Math.sin(t*Math.PI*2+s.phase)+.32*Math.sin(t*Math.PI*3.5+s.phase*.6)+(spring?.20*Math.sin(t*Math.PI*5+z*.9+s.phase):0);
 x+=e*(Math.min(w*.11,dy*.28)*wave+z*w*.055*Math.sin(t*Math.PI*2+s.phase));
 // Real obstacles create a softly expanding riverbed. The outer bank stays
 // within the board width; the inner bank follows the actual content edge.
 // Use overlapping smooth influence windows, not five identical waypoints.
 let influence=0,lo=a.x+margin,hi=a.x+a.w-margin;
 for(const o of obstacles){
 const f=smooth((y-o.y+ramp)/Math.max(1,ramp))*smooth((o.b+ramp-y)/Math.max(1,ramp));
 if(f<=0)continue;
 influence=Math.max(influence,f);
 if(s.side<0)hi=Math.min(hi,lerp(a.x+a.w-margin,o.x-margin,f));
 else lo=Math.max(lo,lerp(a.x+margin,o.x+o.w+margin,f));
 }
 if(influence>0){
 const available=Math.max(w*.022,hi-lo);
 const pulse=.5+.22*Math.sin(t*5.8+s.phase)+.09*Math.sin(t*12+s.phase*.5);
 const breadth=available*(spring?(.68+.25*Math.sin(t*5.2+s.phase)**2):(.63+.21*Math.sin(t*5.2+s.phase)**2));
 const centre=lo+breadth/2+Math.max(0,available-breadth)*pulse;
 const asym=z*.5*breadth+Math.sin(z*2.5+t*7+s.phase)*breadth*(spring?.042:.025);
 const target=centre+asym;
 x=lerp(x,target,influence* smooth(t/.09)*smooth((1-t)/.09));
 }
 points.push([x,y]);
 }
 // Line weights vary through the bundle rather than repeating a comb.
 const ridge=(Math.cos(z*5+s.phase)+1)/2,accent=j%9===0;
 const weight=(accent?1.65:j%3===0?1.15:.66)*Math.max(.60,Math.min(1.15,w/650))*(.82+ridge*.45);
 const alpha=Math.min(.86,(accent?.78:.46+ridge*.20)*(branch?.76:1));
 const line=svg('path',{d:curve(points,[m1,m2]),stroke:'currentColor','stroke-width':weight,'stroke-opacity':alpha,fill:'none','stroke-linecap':'round','data-seam':i,'data-gesture':s.name,'data-branch':branch?'tributary':'main','data-r227-current':'1'});joins.append(line);if(spring)cacheArc(line,points,[m1,m2]);
 }
 }


 // R232 | one continuous riverbed per passage. Merge nearby reading
 // footprints before constructing a bank. No per-lane clipping or min/max
 // switches in the interior of a curve. Quintic shoulders are C2.
 const ease5=t=>{t=clamp(t,0,1);return t*t*t*(10+t*(-15+6*t))};
 function orderedCurrent(a,b,i,s,obstacles,branch){
 const dy=b.y-a.b,w=Math.min(a.w,b.w),small=w<500,short=dy<w*.25;
 const edgeL=Math.max(2,a.x-Math.min(10,w*.025)),edgeR=Math.min(main.clientWidth-2,a.x+a.w+Math.min(10,w*.025));
 const clearance=side=>obstacles.reduce((v,o)=>Math.min(v,side<0?o.x-edgeL:edgeR-o.x-o.w),edgeR-edgeL);
 const preferred=clearance(s.side),other=clearance(-s.side);
 const side=!obstacles.length||preferred>=Math.max(small?12:28,other*.8)?s.side:-s.side;
 if(branch&&side!==s.side)return;
 const ramp=Math.min(w*.42,Math.max(36,dy*.32));
 // A reading chapter is a single bank, not a set of individual notches.
 // Join nearby obstacles into one long, naturally rounded shore.
 const zones=[];
 for(const o of [...obstacles].sort((x,y)=>x.y-y.y)){
  const bound=side<0?o.x:o.x+o.w,prev=zones.at(-1);
  if(prev&&o.y-prev.b<2.4*ramp){prev.b=Math.max(prev.b,o.b);prev.bound=side<0?Math.min(prev.bound,bound):Math.max(prev.bound,bound)}
  else zones.push({y:o.y,b:o.b,bound});
 }
 for(const z of zones){
  if(z.y-a.b<ramp*1.4)z.y=a.b-ramp;
  if(b.y-z.b<ramp*1.4)z.b=b.y+ramp;
 }
 function bank(y){
  let lo=edgeL,hi=edgeR;
  for(const z of zones){
   const f=ease5((y-z.y+ramp)/ramp)*ease5((z.b+ramp-y)/ramp);
   if(f>0){if(side<0)hi=lerp(edgeR,z.bound,f);else lo=lerp(edgeL,z.bound,f);break}
  }
  return {lo:lo+1.5,hi:hi-1.5};
 }
 const first=bank(a.b),last=bank(b.y),minWidth=Math.min(first.hi-first.lo,last.hi-last.lo,clearance(side)-3);
 const endSpan=short?Math.min(.22,s.span*.66,Math.max(.085,dy/w*1.65)):s.span;
 const cap=Math.max(3,Math.floor(Math.min(w*endSpan,small?w*.13:w*.26,Math.max(9,minWidth*.72))/(small?2.8:4.4)));
 function pool(board,k,t,c,lim){
  const all=Array.from({length:N},(_,j)=>{
   const u=j/(N-1),x=board.x+board.w*fieldX(u,t,k),v=t===1?1-1/steps:1/steps;
   const slope=(fieldX(u,t,k)-fieldX(u,v,k))/(t-v)*board.w/board.h;return {x,slope};
  }).sort((x,y)=>x.x-y.x);
  const pad=Math.min(8,Math.max(1.2,(lim.hi-lim.lo)*.10));
  let safe=all.filter(p=>p.x>=lim.lo+pad&&p.x<=lim.hi-pad);
  if(safe.length<3)safe=all.filter(p=>p.x>=lim.lo+.3&&p.x<=lim.hi-.3);
  const mid=clamp(board.x+board.w*c,safe[0]?.x??0,safe.at(-1)?.x??0);
  let j=safe.findIndex(p=>p.x>=mid);if(j<0)j=safe.length-1;
  const n=Math.min(safe.length,Math.max(cap,Math.round(N*endSpan)));
  const off=clamp(j-Math.floor(n/2),0,safe.length-n);
  return safe.slice(off,off+n);
 }
 const free=!zones.length,centre0=free&&short?(i===5?.49:s.a*.65+s.b*.35):s.a,centre1=free&&short?centre0:s.b;
 const p0=pool(a,i,1,centre0,first),p1=pool(b,i+1,0,centre1,last);
 const count=Math.min(s.n,cap,p0.length,p1.length);
 if(count<3){main.dataset.r232Narrow=String(i);return}
 const choose=p=>Array.from({length:count},(_,j)=>p[Math.round(j*(p.length-1)/(count-1))]);
 const start=choose(p0),end=choose(p1),w0=first.hi-first.lo,w1=last.hi-last.lo;
 const q0=start.map(p=>(p.x-first.lo)/w0),q1=end.map(p=>(p.x-last.lo)/w1);
 const maxSlope=Math.max(.05,...start.map(p=>Math.abs(p.slope)),...end.map(p=>Math.abs(p.slope)));
 const minRoom=Math.min(...q0.map(q=>Math.min(q,1-q)*w0),...q1.map(q=>Math.min(q,1-q)*w1));
 // Continue the actual square-field tangent through a gentle shoulder.
 // The correction is compact, with zero first/second derivatives at its end.
 const shoulder=Math.max(.1,Math.min(dy*.24,w*.13,minRoom*3/maxSlope));
 const opening=Math.min(dy*.47,Math.max(shoulder*2,Math.min(w*.42,dy*.32)));
 const rows=Math.max(28,Math.min(500,Math.ceil(dy/7)));
 const lanes=Array.from({length:count},()=>[]);let minSpacing=Infinity,collisions=0;
 const tangent=(distance,m,width)=>{const v=distance/shoulder;return v>=1?0:m*shoulder/width*v*(1-v)**3};
 for(let k=0;k<=rows;k++){
  const t=k/rows,y=a.b+dy*t,{lo,hi}=bank(y),width=hi-lo;
  const pulse=.63+.15*Math.cos(t*Math.PI*2+s.phase);
  const maxSpread=w*(short?.24:.31),frac=maxSpread*Math.tanh(width*pulse/maxSpread)/width;
  const centre=.5+(1-frac)*(.10*side+.13*Math.sin(t*Math.PI*2+s.phase));
  const e0=1-ease5((y-a.b)/opening),e1=1-ease5((b.y-y)/opening);
  let prev=-Infinity;
  for(let j=0;j<count;j++){
   const u=j/(count-1),spacing=u+.08*Math.sin(Math.PI*u)*Math.sin(t*Math.PI+s.phase);
   const target=centre+(spacing-.5)*frac;
   let q=e0*q0[j]+e1*q1[j]+(1-e0-e1)*target;
   if(free&&short)q=lerp(q0[j],q1[j],ease5(t))+.045*Math.sin(Math.PI*t)**2*Math.sin(s.phase+t*Math.PI);
   q+=tangent(y-a.b,start[j].slope,w0)-tangent(b.y-y,end[j].slope,w1);
   const x=k===0?start[j].x:k===rows?end[j].x:lo+q*width;
   if(j)minSpacing=Math.min(minSpacing,x-prev);prev=x;
   lanes[j].push([x,y]);
   if(obstacles.some(o=>y>o.y+2&&y<o.b-2&&x>o.x+2&&x<o.x+o.w-2))collisions++;
  }
 }
 for(let j=0;j<count;j++){
  const points=lanes[j],ends=[start[j].slope,end[j].slope],ridge=.5+.5*Math.cos(j/(count-1)*8+s.phase),major=j%5===0;
  const weight=(major?1.85:j%2?.68:1.05)*Math.max(.64,Math.min(1.05,w/650))*(.8+.35*ridge);
  const line=svg('path',{d:curve(points,ends),stroke:'currentColor','stroke-width':weight,'stroke-opacity':major?.84:.48+ridge*.21,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','data-seam':i,'data-gesture':s.name,'data-branch':branch?'tributary':'main','data-r227-current':'1','data-r229-min-spacing':minSpacing.toFixed(4),'data-r229-lane-count':count,'data-r231-collisions':collisions,'data-r232-smooth':'1'});
  joins.append(line);cacheArc(line,points,ends);
 }
 }
 // R228: SVG-002 true growing tips + SVG-014 retained engraving. The
 // ambient clock is independent of scroll; only visible seams are painted.
 // Cache arc-length samples once per layout, not once per frame.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let fronts=[],clock=0,previous=0,paintRAF=0,geometryTop=0;
 // Use the same cubic segments as the static SVG. Cache geometry at creation,
 // rather than repeatedly forcing native SVG length queries on long paths.
 const arcCache=new WeakMap();
 function sampleArc(path){return arcCache.get(path)||null}
 function cacheArc(path,points,ends){
 const dense=[points[0]],slope=i=>{if(i===0)return ends[0];if(i===points.length-1)return ends[1];const a=points[i-1],b=points[i+1];return (b[0]-a[0])/(b[1]-a[1]||1)};
 for(let j=1;j<points.length;j++){const a=points[j-1],b=points[j];if(!ends){dense.push(b);continue}const h=(b[1]-a[1])/3,c1=[a[0]+h*slope(j-1),a[1]+h],c2=[b[0]-h*slope(j),b[1]-h];for(let k=1;k<=4;k++){const t=k/4,u=1-t;dense.push([0,1].map(i=>u*u*u*a[i]+3*u*u*t*c1[i]+3*u*t*t*c2[i]+t*t*t*b[i]))}}
 const distances=[0];for(let i=1;i<dense.length;i++)distances.push(distances[i-1]+Math.hypot(dense[i][0]-dense[i-1][0],dense[i][1]-dense[i-1][1]));
 const length=distances.at(-1);if(!Number.isFinite(length)||length<4)return;
 const count=refined?Math.max(40,Math.min(900,Math.ceil(length/3.5))):Math.max(28,Math.min(220,Math.ceil(length/12))),pts=[];let j=1;
 for(let k=0;k<=count;k++){const v=length*k/count;while(j<distances.length-1&&distances[j]<v)j++;const t=(v-distances[j-1])/(distances[j]-distances[j-1]||1);pts.push([lerp(dense[j-1][0],dense[j][0],t),lerp(dense[j-1][1],dense[j][1],t)])}
 arcCache.set(path,{length,pts,count});
 }
 function atArc(s,t){const q=clamp(t,0,1)*s.count,i=Math.min(s.count-1,Math.floor(q)),a=s.pts[i],b=s.pts[i+1];return [lerp(a[0],b[0],q-i),lerp(a[1],b[1],q-i)]}
 function inkSegment(s,from,to){if(to<=from)return '';const pts=[atArc(s,from)];for(let k=Math.floor(from*s.count)+1;k<to*s.count;k++)pts.push(s.pts[k]);pts.push(atArc(s,to));return pts.map((p,i)=>(i?'L ':'M ')+p[0].toFixed(2)+' '+p[1].toFixed(2)).join(' ')}
 function installFronts(dims){
  fronts=[];if(!joins||!spring)return;
  const group=svg('g',{'data-r228-fronts':'1','aria-hidden':'true'});if(!refined)group.setAttribute('mask','url(#r225-seam-reading-mask)');
  const counts={};
  for(const path of joins.querySelectorAll('path[data-r227-current]')){
   const i=Number(path.dataset.seam),j=counts[i]=(counts[i]||0)+1;
   if(j%(refined?2:3)!==1)continue;
   const samples=sampleArc(path);if(!samples)continue;
   const seed=((j*.61803398875+i*.173)%1),period=refined?2.8+samples.length/310+seed*1.7:4.8+samples.length/330+seed*2.1;
   const front=svg('path',{fill:'none',stroke:'currentColor','stroke-width':Number(path.getAttribute('stroke-width'))*(refined?1.62:1.38),'stroke-linecap':'round','stroke-linejoin':'round','stroke-opacity':0,'data-r228-front':i});
   if(refined)front.setAttribute('mask','url(#r225-seam-reading-mask)');group.append(front);fronts.push({...samples,front,i,seed,period,top:dims[i].b,bottom:dims[i+1].y});
  }
  joins.append(group);geometryTop=main.getBoundingClientRect().top+window.scrollY;
  main.dataset.r228FrontCount=String(fronts.length);
  if(!reduced.matches&&!document.hidden)wake();
 }
 function stopFronts(){cancelAnimationFrame(paintRAF);paintRAF=0;previous=0;for(const s of fronts){s.front.setAttribute('stroke-opacity','0');}}
 function paintFronts(now){
  paintRAF=0;
  if(reduced.matches||document.hidden){stopFronts();return}
  const dt=previous?Math.min(.065,(now-previous)/1000):0;
  if(previous&&now-previous<31){paintRAF=requestAnimationFrame(paintFronts);return}
  previous=now;clock+=dt;
  const top=window.scrollY-geometryTop,bottom=top+innerHeight;
  let active=false;
  for(const s of fronts){
   if(s.bottom<top-120||s.top>bottom+120){if(s.front.getAttribute('stroke-opacity')!=='0')s.front.setAttribute('stroke-opacity','0');continue}
   active=true;
   // Different speeds, soft swelling and a continuous real path segment.
   // No dashed trace, opacity flicker, white fill or masking reveal.
   const phase=(clock/s.period+s.seed*(refined?1:.16))%1,travel=refined?phase:smooth(phase),extent=.12+.23*Math.sin(Math.PI*phase)**2;
   const tip=travel*(1+extent),tail=Math.max(0,tip-extent),end=Math.min(1,tip);
   const alpha=(refined?.68:.44)*Math.sin(Math.PI*phase)**.8;
   s.front.setAttribute('d',inkSegment(s,tail,end));
   s.front.setAttribute('stroke-opacity',tail<end?alpha.toFixed(3):'0');
  }
  if(active)paintRAF=requestAnimationFrame(paintFronts);else previous=0;
 }
 function wake(){if(!paintRAF&&!reduced.matches&&!document.hidden)paintRAF=requestAnimationFrame(paintFronts)}
 if(visit&&spring){
  addEventListener('scroll',wake,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){stopFronts()}else wake()});
  reduced.addEventListener('change',()=>{if(reduced.matches){stopFronts()}else wake()});
 }

 function draw(){
 const rr=main?.getBoundingClientRect()||document.body.getBoundingClientRect(),dims=boards.map(b=>rect(b,rr));
 for(let i=0;i<boards.length;i++){const a=dims[i],s=layers[i],k=index(boards[i],i);if(!a.w||!a.h||k<0)continue;s.setAttribute('viewBox','0 0 '+a.w+' '+a.h);s.replaceChildren();
 for(let lane=0;lane<N;lane++){const u=lane/(N-1),q=source[Math.min(source.length-1,Math.floor(u*source.length))],pts=Array.from({length:steps+1},(_,j)=>{const t=j/steps;return [fieldX(u,t,k)*a.w,t*a.h]});
 const thick=lane%11===0?1.55:lane%4===0?1.02:.62,weight=Math.max(.38,thick*Math.min(1,a.w/650)),alpha=.40+q.o*.8+(lane%11===0?.12:0);
 s.append(svg('path',{d:curve(pts),stroke:'currentColor','stroke-width':weight,'stroke-opacity':Math.min(.82,alpha),fill:'none','data-source-path':q.id,'data-lane':lane}));
 }
 boards[i].dataset.r225Field=names[k];
 }
 if(!joins)return;joins.setAttribute('viewBox','0 0 '+main.clientWidth+' '+main.scrollHeight);joins.replaceChildren();
 const footprints=[...main.querySelectorAll('.r218-extension p,.r218-extension h3,.r218-extension h4,.r218-extension a,.r218-extension time,.r218-extension small,.r218-extension strong,.r218-extension .church-visit__qr,.r218-plate,.church-visit__scripture-translation')].filter(e=>e.getClientRects().length).map(e=>rect(e,rr)).filter(q=>q.w>0&&q.h>0);
 const safety=footprints.map(q=>({x:q.x-12,y:q.y-10,w:q.w+24,h:q.h+20,b:q.b+10}));

 for(let i=0;i<7;i++){const a=dims[i],b=dims[i+1],spec=seamSpec[i],dy=b.y-a.b;if(dy<1)continue;
 // Actual reading extensions and original plate/translation must stay clear.
 // Use measured content bounds to choose safe transit outside the reading
 // column; fan inward only in the free space immediately at square edges.
 const leaf=boards[i].closest('[data-r218-leaf]'),next=boards[i+1].closest('[data-r218-leaf]');
 const ext=leaf.querySelector('.r218-extension'),nextHead=next.querySelector(':scope > .r218-heading');
 const ex=ext&&!ext.hidden&&ext.getBoundingClientRect().height>1?rect(ext,rr):null;
 const hinge=i<2?main.querySelector('[data-r218-hinge="'+(i===0?'zh':'en')+'"]'):null;
 const plate=hinge?rect(hinge.querySelector('.r218-plate'),rr):null;
 const head=nextHead?rect(nextHead,rr):null;
 const obstacles=(refined?safety:[ex,plate,head]).filter(x=>x&&x.h>1&&x.y<b.y&&x.b>a.b);
 const compose=refined?orderedCurrent:broadCurrent;
 compose(a,b,i,spec,obstacles,false);
 if(spec.secondary&&a.w>600)compose(a,b,i,{...spec.secondary,name:spec.name},obstacles,true);
 }
 // Cut only the actual reading footprints in the inter-board connections.
 const defs=svg('defs'),mask=svg('mask',{id:'r225-seam-reading-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:main.clientWidth,height:main.scrollHeight});mask.append(svg('rect',{x:0,y:0,width:main.clientWidth,height:main.scrollHeight,fill:'white'}));
 for(const q of footprints)mask.append(svg('rect',{x:q.x-5,y:q.y-4,width:q.w+10,height:q.h+8,fill:'black'}));defs.append(mask);joins.prepend(defs);for(const p of joins.querySelectorAll('path'))p.setAttribute('mask','url(#r225-seam-reading-mask)');
 main.dataset.r225Ready='1';main.dataset.r227Ready='1';installFronts(dims);if(spring)main.dataset.r228Ready='1';if(refined){main.dataset.r229Ready='1';main.dataset.r231Ready='1';main.dataset.r232Ready='1';}
 }
 let raf=0;const schedule=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(draw)};const ro=new ResizeObserver(schedule);boards.forEach(b=>ro.observe(b));if(main)ro.observe(main);window.addEventListener('resize',schedule);document.fonts.ready.then(schedule);schedule();
})();