'use strict';
function makeTranslator(dictionary) {
  const own = (s) => Object.prototype.hasOwnProperty.call(dictionary,s);
  const han = /[\u3400-\u9fff]/;
  const books = {"創世記":"Genesis","出埃及記":"Exodus","利未記":"Leviticus","民數記":"Numbers","申命記":"Deuteronomy","約書亞記":"Joshua","士師記":"Judges","路得記":"Ruth","撒母耳記上":"1 Samuel","撒母耳記下":"2 Samuel","列王紀上":"1 Kings","列王紀下":"2 Kings","歷代志上":"1 Chronicles","歷代志下":"2 Chronicles","以斯拉記":"Ezra","尼希米記":"Nehemiah","以斯帖記":"Esther","約伯記":"Job","詩篇":"Psalm","箴言":"Proverbs","傳道書":"Ecclesiastes","雅歌":"Song of Songs","以賽亞書":"Isaiah","耶利米書":"Jeremiah","耶利米哀歌":"Lamentations","以西結書":"Ezekiel","但以理書":"Daniel","何西阿書":"Hosea","約珥書":"Joel","阿摩司書":"Amos","馬太福音":"Matthew","馬可福音":"Mark","路加福音":"Luke","約翰福音":"John","使徒行傳":"Acts","羅馬書":"Romans","哥林多前書":"1 Corinthians","哥林多後書":"2 Corinthians","加拉太書":"Galatians","以弗所書":"Ephesians","腓立比書":"Philippians","歌羅西書":"Colossians","帖撒羅尼迦前書":"1 Thessalonians","帖撒羅尼迦後書":"2 Thessalonians","提摩太前書":"1 Timothy","提摩太後書":"2 Timothy","提多書":"Titus","希伯來書":"Hebrews","雅各書":"James","彼得前書":"1 Peter","彼得後書":"2 Peter","約翰一書":"1 John","約翰二書":"2 John","約翰三書":"3 John","啟示錄":"Revelation","創":"Genesis","出":"Exodus","利":"Leviticus","民":"Numbers","申":"Deuteronomy","書":"Joshua","士":"Judges","得":"Ruth","撒上":"1 Samuel","撒下":"2 Samuel","王上":"1 Kings","王下":"2 Kings","代上":"1 Chronicles","代下":"2 Chronicles","斯":"Esther","伯":"Job","詩":"Psalm","箴":"Proverbs","傳":"Ecclesiastes","歌":"Song of Songs","賽":"Isaiah","耶":"Jeremiah","哀":"Lamentations","結":"Ezekiel","但":"Daniel","何":"Hosea","珥":"Joel","太":"Matthew","可":"Mark","路":"Luke","約":"John","徒":"Acts","羅":"Romans","林前":"1 Corinthians","林後":"2 Corinthians","加":"Galatians","弗":"Ephesians","腓":"Philippians","西":"Colossians","帖前":"1 Thessalonians","帖後":"2 Thessalonians","提前":"1 Timothy","提後":"2 Timothy","多":"Titus","來":"Hebrews","雅":"James","彼前":"1 Peter","彼後":"2 Peter","約壹":"1 John","約貳":"2 John","約參":"3 John","啟":"Revelation"};
  const bookPattern=new RegExp('('+Object.keys(books).sort((a,b)=>b.length-a.length).join('|')+')\\s*(?=\\d)','g');
  function translate(input,depth=0){
    if(typeof input!=='string'||!han.test(input)||depth>5)return input;
    const s=input.trim();
    if(!s)return input;
    const pad=(v)=>input.slice(0,input.indexOf(s))+v+input.slice(input.indexOf(s)+s.length);
    if(own(s))return pad(dictionary[s]);
    let m=s.match(/^(\d+) 枚 · 已選 (\d+) 套$/);if(m)return pad(m[1]+' bookmarks · '+m[2]+' '+(m[2]==='1'?'set':'sets')+' selected');
    m=s.match(/^訂購套數：(\d+) 套（(\d+) 枚）$/);if(m)return pad('Sets requested: '+m[1]+' ('+m[2]+' bookmarks)');
    m=s.match(/^第\s*(\d+)\s*冊《(.+?)》[：:](.*)$/);if(m)return pad('Volume '+m[1]+' · '+translate(m[2],depth+1)+': '+translate(m[3],depth+1));
    m=s.match(/^封面《(.+)》$/);if(m)return pad('Cover · '+translate(m[1],depth+1));
    m=s.match(/^(?:點擊十字架，分享|分享)(.+)$/);if(m)return pad('Share '+translate(m[1],depth+1));
    m=s.match(/^第\s*(\d+)\s*冊$/);if(m)return pad('Volume '+m[1]);
    m=s.match(/^第\s*(\d+)\s*葉$/);if(m)return pad('Leaf '+m[1]);
    m=s.match(/^(\d+)\s*葉$/);if(m)return pad(m[1]+' leaves');
    m=s.match(/^(\d+)\s*枚$/);if(m)return pad(m[1]+' bookmarks');
    if(s.includes('\n')) {const v=s.split('\n').map(x=>translate(x,depth+1)).join('\n');if(v!==s)return pad(v);}
    if(s.includes(' · ')||s.includes('｜')||s.includes('；')){const v=s.split(/( · |｜|；)/).map(x=>x==='｜'?' | ':x==='；'?'; ':translate(x,depth+1)).join('');if(v!==s)return pad(v);}
    if(bookPattern.test(s)){bookPattern.lastIndex=0;let v=s.replace(bookPattern,(_,name)=>books[name]+' ').replace(/、/g,', ').replace(/（導讀）/g,' (reading guide)').replace(/；/g,'; ').replace(/（/g,' (').replace(/）/g,')');bookPattern.lastIndex=0;if(!han.test(v))return pad(v);}
    bookPattern.lastIndex=0;
    return input;
  }
  return translate;
}
if(typeof module!=='undefined')module.exports=makeTranslator;
