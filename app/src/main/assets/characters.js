(function(){
  function LM(c,e){return new THREE.MeshLambertMaterial({color:c,emissive:e||0});}
  function PM(c,sp,sh,e){return new THREE.MeshPhongMaterial({color:c,specular:sp||0x444444,shininess:sh||35,emissive:e||0});}
  function BM(c,op){return new THREE.MeshBasicMaterial({color:c,transparent:op!==undefined,opacity:op===undefined?1:op});}

  function tex(w,h,fn,rx,ry){
    var c=document.createElement('canvas');c.width=w;c.height=h;
    var g=c.getContext('2d');fn(g,w,h);
    var t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;
    if(rx)t.repeat.set(rx,ry||rx);
    return t;
  }

  // Текстура худи Madk1d (чёрная с красным острым принтом)
  var madkHoodieTex=tex(256,256,function(g,w,h){
    g.fillStyle='#15171a';g.fillRect(0,0,w,h);
    g.strokeStyle='#0a0b0d';g.lineWidth=6;g.strokeRect(4,4,w-8,h-8);
    // складки ткани
    for(var i=0;i<18;i++){
      g.strokeStyle='rgba(0,0,0,0.45)';g.lineWidth=2+Math.random()*3;
      g.beginPath();g.moveTo(Math.random()*w,0);g.lineTo(Math.random()*w,h);g.stroke();
    }
    // Красный острый принт по центру груди
    g.strokeStyle='#e61c1c';g.fillStyle='#e61c1c';
    g.lineWidth=4;g.lineJoin='miter';
    var cx=w/2,cy=h*0.42;
    for(var s=0;s<9;s++){
      var a=(s/9)*Math.PI*2;
      var r1=14+Math.random()*8,r2=44+Math.random()*16;
      g.beginPath();
      g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);
      g.lineTo(cx+Math.cos(a+0.22)*r2,cy+Math.sin(a+0.22)*r2);
      g.lineTo(cx+Math.cos(a+0.4)*r1,cy+Math.sin(a+0.4)*r1);
      g.stroke();
    }
    g.font='bold 22px Impact, Arial';g.textAlign='center';
    g.fillStyle='#ff2222';
    g.fillText('MADK1D',cx,cy+8);
    // Карман-кенгуру и шнурки
    g.fillStyle='rgba(0,0,0,0.35)';g.fillRect(w*0.22,h*0.68,w*0.56,h*0.18);
    g.strokeStyle='#d9dde2';g.lineWidth=3;
    g.beginPath();g.moveTo(cx-18,h*0.15);g.lineTo(cx-20,h*0.45);g.stroke();
    g.beginPath();g.moveTo(cx+18,h*0.15);g.lineTo(cx+22,h*0.45);g.stroke();
  },1,1);

  // Рваные серо-синие джинсы Madk1d
  var jeansTex=tex(128,128,function(g,w,h){
    g.fillStyle='#3b434a';g.fillRect(0,0,w,h);
    for(var i=0;i<140;i++){
      g.fillStyle=Math.random()>0.5?'rgba(20,24,28,0.35)':'rgba(110,120,130,0.25)';
      g.fillRect(Math.random()*w,Math.random()*h,3,8);
    }
    // прорехи
    for(var k=0;k<6;k++){
      g.fillStyle='rgba(215,190,170,0.75)';
      g.fillRect(20+Math.random()*80,15+Math.random()*90,16,7);
      g.strokeStyle='#222';g.strokeRect(20,15,16,7);
    }
  },1,2);

  // Клетчатая юбка Mia Boyka
  var plaidTex=tex(128,128,function(g,w,h){
    g.fillStyle='#8a84a3';g.fillRect(0,0,w,h);
    g.fillStyle='rgba(55,50,75,0.75)';
    for(var x=0;x<w;x+=32)g.fillRect(x,0,14,h);
    for(var y=0;y<h;y+=32)g.fillRect(0,y,w,14);
    g.fillStyle='rgba(230,225,245,0.55)';
    for(var x2=16;x2<w;x2+=32)g.fillRect(x2,0,4,h);
    for(var y2=16;y2<h;y2+=32)g.fillRect(0,y2,w,4);
  },1,1);

  // Голубая парчовая/кружевная ткань maybe baby
  var babyBlueTex=tex(128,128,function(g,w,h){
    g.fillStyle='#b9dbff';g.fillRect(0,0,w,h);
    for(var i=0;i<60;i++){
      g.fillStyle=Math.random()>0.5?'rgba(255,255,255,0.55)':'rgba(130,175,235,0.45)';
      g.beginPath();g.arc(Math.random()*w,Math.random()*h,2+Math.random()*5,0,Math.PI*2);g.fill();
    }
    g.strokeStyle='rgba(255,255,255,0.8)';g.lineWidth=2;
    for(var y=0;y<h;y+=24){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  },1,1);

  // Тактическая оливковая ткань Кадырова
  var tacticalTex=tex(128,128,function(g,w,h){
    g.fillStyle='#4f583d';g.fillRect(0,0,w,h);
    for(var i=0;i<160;i++){
      g.fillStyle=Math.random()>0.5?'rgba(35,42,25,0.4)':'rgba(105,115,82,0.25)';
      g.fillRect(Math.random()*w,Math.random()*h,5,5);
    }
    g.strokeStyle='#2d3322';g.lineWidth=3;
    for(var y=0;y<h;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();}
  },1,1);

  // Тёмный костюм с тонкой фактурой
  function suitTex(base,dark){
    return tex(64,64,function(g,w,h){
      g.fillStyle=base;g.fillRect(0,0,w,h);
      for(var y=0;y<h;y+=6){g.fillStyle=dark;g.fillRect(0,y,w,1);}
    },1,1);
  }
  var navySuitTex=suitTex('#1c2438','rgba(10,14,22,0.5)');
  var blackSuitTex=suitTex('#17191c','rgba(6,7,8,0.6)');
  var greySuitTex=suitTex('#1a2030','rgba(8,10,16,0.55)');

  function capsule(r,len,mat){
    var g=new THREE.Group();
    var c=new THREE.Mesh(new THREE.CylinderGeometry(r*0.95,r,len,8),mat);g.add(c);
    var t=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),mat);t.position.y=len/2;g.add(t);
    var b=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),mat);b.position.y=-len/2;g.add(b);
    return g;
  }

  function addEyes(head,y,z,spread,irisCol){
    [-spread,spread].forEach(function(x){
      var ew=new THREE.Mesh(new THREE.SphereGeometry(0.042,7,6),BM(0xffffff));
      ew.scale.set(1,1,0.6);ew.position.set(x,y,z);head.add(ew);
      var ir=new THREE.Mesh(new THREE.SphereGeometry(0.024,6,6),BM(irisCol||0x2b1a0c));
      ir.position.set(x,y,z+0.025);head.add(ir);
      var pu=new THREE.Mesh(new THREE.SphereGeometry(0.012,5,5),BM(0x080808));
      pu.position.set(x,y,z+0.04);head.add(pu);
      var br=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.016,0.02),LM(0x2a1d14));
      br.position.set(x,y+0.065,z+0.03);br.rotation.z=x>0?-0.08:0.08;head.add(br);
    });
  }

  function addLips(head,y,z,col,scaleX){
    var l=new THREE.Mesh(new THREE.SphereGeometry(0.045,7,6),LM(col||0xc96b6b));
    l.scale.set(scaleX||1.25,0.45,0.5);l.position.set(0,y,z);head.add(l);
  }

  function buildMadk1d(g){
    var mSkin=LM(0xefd2c0),mHoodie=LM(0xffffff),mJeans=LM(0xffffff),mShoe=PM(0xe8e1d2,0x333333,20);
    mHoodie.map=madkHoodieTex;mJeans.map=jeansTex;
    var legs=[];
    [-0.125,0.125].forEach(function(x){
      var lg=new THREE.Group();
      var leg=capsule(0.088,0.48,mJeans);leg.position.y=0.38;lg.add(leg);
      // светлые ботинки
      var sole=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.065,0.32),LM(0xd6cebd));sole.position.set(0,0.035,0.04);lg.add(sole);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.165,0.11,0.28),mShoe);shoe.position.set(0,0.11,0.03);lg.add(shoe);
      var tongue=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.12,0.06),LM(0xf2ece0));tongue.position.set(0,0.17,0.05);lg.add(tongue);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    // оверсайз-худи
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.26,0.58,12),mHoodie);
    torso.position.y=1.02;g.add(torso);
    var chest=new THREE.Mesh(new THREE.SphereGeometry(0.27,10,8),mHoodie);
    chest.scale.set(1.15,0.85,0.85);chest.position.set(0,1.22,0.04);g.add(chest);
    // карман-кенгуру спереди
    var pocket=new THREE.Mesh(new THREE.BoxGeometry(0.34,0.15,0.07),LM(0x101214));
    pocket.position.set(0,0.92,0.24);g.add(pocket);
    // капюшон сзади
    var hood=new THREE.Mesh(new THREE.SphereGeometry(0.22,9,7),LM(0x131518));
    hood.scale.set(1.2,0.8,0.7);hood.position.set(0,1.34,-0.16);g.add(hood);
    // длинные широкие рукава
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.09,0.56,8),LM(0x15171a));
      sl.position.y=-0.28;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.06,6,6),mSkin);hand.position.y=-0.59;ag.add(hand);
      ag.position.set(s*0.37,1.33,0.02);ag.rotation.z=s*0.14;g.add(ag);arms.push(ag);
    });
    // голова
    var head=new THREE.Group();head.position.y=1.62;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.205,11,9),mSkin);head.add(skull);
    addEyes(head,0.01,0.175,0.075,0x1e2c3a);
    addLips(head,-0.09,0.175,0xc48b80,1.15);
    // белые взъерошенные волосы с длинной чёлкой
    var mHair=PM(0xeef2f5,0x555555,25);
    var capHair=new THREE.Mesh(new THREE.SphereGeometry(0.22,10,8,0,Math.PI*2,0,Math.PI*0.6),mHair);
    capHair.position.set(0,0.05,0);head.add(capHair);
    for(var i=0;i<9;i++){
      var a=(i/9)*Math.PI*2;
      var lock=new THREE.Mesh(new THREE.ConeGeometry(0.055,0.22,5),mHair);
      lock.position.set(Math.cos(a)*0.13,0.07,Math.sin(a)*0.13+0.04);
      lock.rotation.x=0.45;lock.rotation.z=-Math.cos(a)*0.4;head.add(lock);
    }
    // чёлка на лоб
    var bang=new THREE.Mesh(new THREE.BoxGeometry(0.30,0.13,0.08),mHair);
    bang.position.set(0,0.12,0.16);bang.rotation.x=0.25;head.add(bang);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildDora(g){
    var mSkin=LM(0xf6d4c8),mPuff=PM(0x15171a,0x222222,20),mTights=LM(0x1c1a1e),mBoot=PM(0x111214,0x444444,35);
    var legs=[];
    [-0.12,0.12].forEach(function(x){
      var lg=new THREE.Group();
      var leg=capsule(0.072,0.46,mTights);leg.position.y=0.40;lg.add(leg);
      // массивные ботинки на платформе
      var sole=new THREE.Mesh(new THREE.BoxGeometry(0.19,0.09,0.33),LM(0x0b0c0d));sole.position.set(0,0.045,0.03);lg.add(sole);
      var boot=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.17,0.29),mBoot);boot.position.set(0,0.16,0.02);lg.add(boot);
      var cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.09,0.14,8),mBoot);cuff.position.y=0.27;lg.add(cuff);
      // шнуровка
      for(var l=0;l<3;l++){
        var lc=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.015,0.02),BM(0xc8ced4));
        lc.position.set(0,0.13+l*0.04,0.16);lg.add(lc);
      }
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    // чёрные шортики/низ
    var skirt=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.28,0.18,10),LM(0x18191c));
    skirt.position.y=0.79;g.add(skirt);
    var laceTrim=new THREE.Mesh(new THREE.CylinderGeometry(0.285,0.285,0.03,10),LM(0xf4f6f8));
    laceTrim.position.y=0.71;g.add(laceTrim);
    // чёрный пуховик (горизонтальные секции)
    for(var p=0;p<4;p++){
      var sec=new THREE.Mesh(new THREE.SphereGeometry(0.28,10,7),mPuff);
      sec.scale.set(1.12,0.42,0.88);sec.position.y=0.88+p*0.145;g.add(sec);
    }
    // воротник-стойка
    var collar=new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.20,0.16,9),mPuff);
    collar.position.y=1.44;g.add(collar);
    // молния
    var zip=new THREE.Mesh(new THREE.BoxGeometry(0.025,0.52,0.04),BM(0xd4dae0));
    zip.position.set(0,1.16,0.26);g.add(zip);
    // белый логотип на груди
    var logo=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.025,0.02),BM(0xffffff));
    logo.position.set(0.13,1.30,0.24);g.add(logo);
    // пухлые рукава
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      for(var k=0;k<3;k++){
        var sl=new THREE.Mesh(new THREE.SphereGeometry(0.105,8,6),mPuff);
        sl.scale.set(1.0,0.55,0.95);sl.position.y=-0.12-k*0.15;ag.add(sl);
      }
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.52;ag.add(hand);
      ag.position.set(s*0.34,1.34,0);ag.rotation.z=s*0.2;g.add(ag);arms.push(ag);
    });
    // голова + ярко-розовое каре
    var head=new THREE.Group();head.position.y=1.63;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.195,11,9),mSkin);head.add(skull);
    addEyes(head,0.02,0.17,0.07,0x26201c);
    addLips(head,-0.08,0.17,0xe0456c,1.3);
    var mPink=PM(0xff1452,0x662233,40);
    // объёмное каре
    var bobTop=new THREE.Mesh(new THREE.SphereGeometry(0.22,11,8,0,Math.PI*2,0,Math.PI*0.62),mPink);
    bobTop.position.y=0.03;head.add(bobTop);
    [-1,1].forEach(function(s){
      var side=new THREE.Mesh(new THREE.SphereGeometry(0.13,8,7),mPink);
      side.scale.set(0.65,1.45,1.0);side.position.set(s*0.185,-0.04,0.01);head.add(side);
    });
    var back=new THREE.Mesh(new THREE.SphereGeometry(0.19,9,7),mPink);
    back.scale.set(1.15,1.1,0.65);back.position.set(0,-0.06,-0.11);head.add(back);
    var bang=new THREE.Mesh(new THREE.SphereGeometry(0.17,8,6),mPink);
    bang.scale.set(1.15,0.45,0.6);bang.position.set(0.03,0.11,0.15);bang.rotation.z=-0.2;head.add(bang);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildMaybeBaby(g){
    var mSkin=LM(0xf8d6ca),mBlue=LM(0xffffff),mPink=PM(0xffd6e4,0x442233,20);
    mBlue.map=babyBlueTex;
    var legs=[];
    [-0.11,0.11].forEach(function(x){
      var lg=new THREE.Group();
      var leg=capsule(0.068,0.48,mSkin);leg.position.y=0.40;lg.add(leg);
      // подвязка на правой ноге
      if(x<0){
        var garter=new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.078,0.06,10),LM(0x8cbfff));
        garter.position.y=0.36;lg.add(garter);
        var frill=new THREE.Mesh(new THREE.TorusGeometry(0.08,0.015,5,10),LM(0xd6ecff));
        frill.rotation.x=Math.PI/2;frill.position.y=0.33;lg.add(frill);
      }
      // розово-белые кроссовки
      var sole=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.07,0.30),LM(0xffffff));sole.position.set(0,0.04,0.03);lg.add(sole);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.11,0.26),mPink);shoe.position.set(0,0.11,0.02);lg.add(shoe);
      var bow=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.05,0.05),LM(0xff8fb8));bow.position.set(0,0.17,0.06);lg.add(bow);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    // открытый живот (полоска кожи)
    var waist=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.19,0.12,9),mSkin);
    waist.position.y=0.90;g.add(waist);
    // пышная голубая юбка
    var skirt=new THREE.Mesh(new THREE.ConeGeometry(0.32,0.28,12,1,true),mBlue);
    skirt.position.y=0.78;g.add(skirt);
    var skirtTop=new THREE.Mesh(new THREE.CylinderGeometry(0.19,0.23,0.12,10),mBlue);
    skirtTop.position.y=0.91;g.add(skirtTop);
    // голубой топ с бантом
    var top=new THREE.Mesh(new THREE.CylinderGeometry(0.21,0.19,0.26,10),mBlue);
    top.position.y=1.16;g.add(top);
    var bow1=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.10,4),LM(0xe8f4ff));bow1.rotation.z=Math.PI/2;bow1.position.set(-0.05,1.14,0.20);g.add(bow1);
    var bow2=new THREE.Mesh(new THREE.ConeGeometry(0.06,0.10,4),LM(0xe8f4ff));bow2.rotation.z=-Math.PI/2;bow2.position.set(0.05,1.14,0.20);g.add(bow2);
    // рукава-рюши и руки
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var puff=new THREE.Mesh(new THREE.SphereGeometry(0.11,8,6),mBlue);
      puff.scale.set(1.1,0.9,0.9);puff.position.y=-0.06;ag.add(puff);
      var sleeve=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.11,0.34,8),mBlue);
      sleeve.position.y=-0.25;ag.add(sleeve);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.45;ag.add(hand);
      ag.position.set(s*0.28,1.30,0);ag.rotation.z=s*0.35;g.add(ag);arms.push(ag);
    });
    // правая рука с жестом V
    arms[1].rotation.z=-1.9;arms[1].rotation.x=0.2;
    [-0.03,0.03].forEach(function(fx){
      var finger=new THREE.Mesh(new THREE.CylinderGeometry(0.015,0.012,0.11,5),mSkin);
      finger.position.set(-0.38+fx,1.60,0.14);finger.rotation.z=fx>0?0.25:-0.25;g.add(finger);
    });
    // голова + длинные голубые волосы
    var head=new THREE.Group();head.position.y=1.56;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.195,11,9),mSkin);head.add(skull);
    addEyes(head,0.02,0.17,0.068,0x3d7cc9);
    addLips(head,-0.08,0.17,0xe08a9e,1.2);
    var mHair=PM(0x3b9aff,0x2255aa,40);
    var topHair=new THREE.Mesh(new THREE.SphereGeometry(0.215,10,8,0,Math.PI*2,0,Math.PI*0.55),mHair);
    topHair.position.y=0.04;head.add(topHair);
    // длинные пряди по бокам и сзади
    [-1,1].forEach(function(s){
      var lock=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.065,0.75,7),mHair);
      lock.position.set(s*0.19,-0.32,-0.02);head.add(lock);
    });
    var backHair=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.78,0.12),mHair);
    backHair.position.set(0,-0.34,-0.13);head.add(backHair);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildMiaBoyka(g){
    var mSkin=LM(0xeec1a8),mTop=LM(0x7bc6ff),mJacket=PM(0x3b345c,0x332244,25),mPlaid=LM(0xffffff),mWhiteShoe=LM(0xf6f6f6),mPinkLace=BM(0xff3b8d);
    mPlaid.map=plaidTex;
    var legs=[];
    [-0.11,0.11].forEach(function(x){
      var lg=new THREE.Group();
      var leg=capsule(0.072,0.48,mSkin);leg.position.y=0.42;lg.add(leg);
      var sock=new THREE.Mesh(new THREE.CylinderGeometry(0.07,0.068,0.12,8),LM(0xffffff));sock.position.y=0.24;lg.add(sock);
      var sole=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.07,0.30),LM(0xf0f0f0));sole.position.set(0,0.04,0.03);lg.add(sole);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.155,0.11,0.26),mWhiteShoe);shoe.position.set(0,0.11,0.02);lg.add(shoe);
      for(var l=0;l<4;l++){
        var lace=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.016,0.02),mPinkLace);
        lace.position.set(0,0.10+l*0.025,0.15);lg.add(lace);
      }
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    // клетчатая юбка-плиссе
    var skirt=new THREE.Mesh(new THREE.ConeGeometry(0.30,0.32,12,1,true),mPlaid);
    skirt.position.y=0.82;g.add(skirt);
    // голубой кроп-топ
    var top=new THREE.Mesh(new THREE.CylinderGeometry(0.20,0.18,0.22,10),mTop);
    top.position.y=1.12;g.add(top);
    var belly=new THREE.Mesh(new THREE.CylinderGeometry(0.175,0.18,0.10,9),mSkin);
    belly.position.y=0.99;g.add(belly);
    // короткая расстёгнутая тёмная куртка
    [-1,1].forEach(function(s){
      var panel=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.42,0.26),mJacket);
      panel.position.set(s*0.21,1.20,0);g.add(panel);
    });
    var collar=new THREE.Mesh(new THREE.BoxGeometry(0.40,0.10,0.26),mJacket);
    collar.position.set(0,1.40,-0.02);g.add(collar);
    // цепочка на шее
    var chain=new THREE.Mesh(new THREE.TorusGeometry(0.09,0.012,5,10),LM(0xffd700));
    chain.rotation.x=Math.PI/2;chain.position.set(0,1.32,0.09);g.add(chain);
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.085,0.46,8),mJacket);
      sl.position.y=-0.23;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.48;ag.add(hand);
      ag.position.set(s*0.30,1.35,0);ag.rotation.z=s*0.45;g.add(ag);arms.push(ag);
    });
    // голова + длинные синие волосы
    var head=new THREE.Group();head.position.y=1.58;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.195,11,9),mSkin);head.add(skull);
    addEyes(head,0.02,0.17,0.068,0x204a9c);
    addLips(head,-0.08,0.17,0xd97588,1.3);
    var mHair=PM(0x2268ff,0x1133aa,45);
    var topHair=new THREE.Mesh(new THREE.SphereGeometry(0.215,10,8,0,Math.PI*2,0,Math.PI*0.55),mHair);
    topHair.position.y=0.04;head.add(topHair);
    [-1,1].forEach(function(s){
      var lock=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.068,0.78,7),mHair);
      lock.position.set(s*0.19,-0.34,-0.01);head.add(lock);
    });
    var backHair=new THREE.Mesh(new THREE.BoxGeometry(0.40,0.82,0.13),mHair);
    backHair.position.set(0,-0.36,-0.13);head.add(backHair);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildPutin(g){
    var mSkin=LM(0xefd0be),mSuit=PM(0xffffff,0x222222,25),mShirt=LM(0xf4f7fa),mTie=LM(0xd91c24),mShoe=PM(0x0f1012,0x555555,45);
    mSuit.map=blackSuitTex;
    var legs=[];
    [-0.125,0.125].forEach(function(x){
      var lg=new THREE.Group();
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.085,0.74,9),mSuit);leg.position.y=0.45;lg.add(leg);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.09,0.30),mShoe);shoe.position.set(0,0.05,0.04);lg.add(shoe);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.25,0.23,0.62,10),mSuit);torso.position.y=1.10;g.add(torso);
    // рубашка и красный галстук
    var shirtV=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.42,0.05),mShirt);shirtV.position.set(0,1.22,0.22);g.add(shirtV);
    var tie=new THREE.Mesh(new THREE.BoxGeometry(0.065,0.36,0.055),mTie);tie.position.set(0,1.19,0.245);g.add(tie);
    [-1,1].forEach(function(s){
      var lapel=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.34,0.05),LM(0x121417));
      lapel.position.set(s*0.09,1.22,0.225);lapel.rotation.z=s*0.22;g.add(lapel);
    });
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.08,0.075,0.54,8),mSuit);sl.position.y=-0.27;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.56;ag.add(hand);
      ag.position.set(s*0.29,1.36,0);ag.rotation.z=s*0.1;g.add(ag);arms.push(ag);
    });
    var head=new THREE.Group();head.position.y=1.62;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.20,11,9),mSkin);head.add(skull);
    addEyes(head,0.01,0.17,0.07,0x628ab0);
    addLips(head,-0.085,0.17,0xc28678,1.05);
    // короткие волосы с залысинами
    var mHair=LM(0xa69784);
    var hair=new THREE.Mesh(new THREE.SphereGeometry(0.205,9,7,0,Math.PI*2,0,Math.PI*0.35),mHair);
    hair.position.set(0,0.06,-0.02);head.add(hair);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildKadyrov(g){
    var mSkin=LM(0xd9a982),mTac=LM(0xffffff),mPants=LM(0x4a5238),mBoot=PM(0x141516,0x333333,35),mBeard=LM(0x241911);
    mTac.map=tacticalTex;
    var legs=[];
    [-0.13,0.13].forEach(function(x){
      var lg=new THREE.Group();
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.105,0.095,0.72,9),mPants);leg.position.y=0.44;lg.add(leg);
      var pocket=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.18,0.12),LM(0x3d452e));pocket.position.set(x>0?0.08:-0.08,0.42,0.03);lg.add(pocket);
      var boot=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.22,0.30),mBoot);boot.position.set(0,0.12,0.02);lg.add(boot);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    // оливковая тактическая куртка
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.26,0.62,10),mTac);torso.position.y=1.12;g.add(torso);
    // 4 кармана + шевроны
    [-1,1].forEach(function(s){
      var p1=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.14,0.04),LM(0x444d36));p1.position.set(s*0.13,1.24,0.25);g.add(p1);
      var p2=new THREE.Mesh(new THREE.BoxGeometry(0.13,0.14,0.04),LM(0x444d36));p2.position.set(s*0.13,1.02,0.25);g.add(p2);
    });
    var patch=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.05,0.02),BM(0xf2f2f2));patch.position.set(0.14,1.34,0.26);g.add(patch);
    var patch2=new THREE.Mesh(new THREE.BoxGeometry(0.03,0.03,0.021),BM(0xd92525));patch2.position.set(0.14,1.34,0.265);g.add(patch2);
    // тактический пояс с кобурой
    var belt=new THREE.Mesh(new THREE.CylinderGeometry(0.285,0.285,0.09,10),LM(0x7a5c38));belt.position.y=0.94;g.add(belt);
    var pouchL=new THREE.Mesh(new THREE.BoxGeometry(0.10,0.12,0.08),LM(0x6b5030));pouchL.position.set(-0.20,0.92,0.18);g.add(pouchL);
    var holster=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.20,0.10),LM(0x1e201a));holster.position.set(0.26,0.88,0.05);g.add(holster);
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.085,0.52,8),mTac);sl.position.y=-0.26;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.06,6,6),mSkin);hand.position.y=-0.54;ag.add(hand);
      ag.position.set(s*0.32,1.36,0);ag.rotation.z=s*0.15;g.add(ag);arms.push(ag);
    });
    var head=new THREE.Group();head.position.y=1.62;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.21,11,9),mSkin);head.add(skull);
    addEyes(head,0.02,0.18,0.072,0x3b2b1e);
    // густая борода и усы
    var beard=new THREE.Mesh(new THREE.SphereGeometry(0.19,10,8),mBeard);
    beard.scale.set(1.05,0.95,0.8);beard.position.set(0,-0.12,0.09);head.add(beard);
    var stache=new THREE.Mesh(new THREE.BoxGeometry(0.17,0.045,0.06),mBeard);
    stache.position.set(0,-0.045,0.20);head.add(stache);
    // оливковая кепка
    var cap=new THREE.Mesh(new THREE.SphereGeometry(0.215,10,7,0,Math.PI*2,0,Math.PI*0.5),LM(0x50583d));
    cap.position.y=0.08;head.add(cap);
    var visor=new THREE.Mesh(new THREE.BoxGeometry(0.28,0.035,0.20),LM(0x3e4630));
    visor.position.set(0,0.075,0.21);head.add(visor);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildMacron(g){
    var mSkin=LM(0xf0cdb8),mSuit=PM(0xffffff,0x222222,30),mShirt=LM(0xe9f1fa),mTie=LM(0x1c2640),mShoe=PM(0x111214,0x555555,45);
    mSuit.map=greySuitTex;
    var legs=[];
    [-0.12,0.12].forEach(function(x){
      var lg=new THREE.Group();
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.08,0.74,9),mSuit);leg.position.y=0.45;lg.add(leg);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.155,0.085,0.29),mShoe);shoe.position.set(0,0.045,0.04);lg.add(shoe);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.245,0.22,0.62,10),mSuit);torso.position.y=1.10;g.add(torso);
    var shirtV=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.40,0.05),mShirt);shirtV.position.set(0,1.22,0.215);g.add(shirtV);
    var tie=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.35,0.05),mTie);tie.position.set(0,1.19,0.24);g.add(tie);
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.078,0.072,0.52,8),mSuit);sl.position.y=-0.26;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.54;ag.add(hand);
      ag.position.set(s*0.285,1.36,0);ag.rotation.z=s*0.12;g.add(ag);arms.push(ag);
    });
    var head=new THREE.Group();head.position.y=1.62;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.20,11,9),mSkin);head.add(skull);
    addEyes(head,0.015,0.17,0.07,0x4b6e96);
    addLips(head,-0.08,0.17,0xc77a6d,1.2);
    var hair=new THREE.Mesh(new THREE.SphereGeometry(0.205,9,7,0,Math.PI*2,0,Math.PI*0.52),LM(0x5c4532));
    hair.position.y=0.035;head.add(hair);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildZelensky(g){
    var mSkin=LM(0xeac0a2),mShirt=LM(0x52613e),mPants=LM(0x343c2e),mShoe=LM(0x4a3b2c);
    var legs=[];
    [-0.115,0.115].forEach(function(x){
      var lg=new THREE.Group();
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.088,0.08,0.74,8),mPants);leg.position.y=0.45;lg.add(leg);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.155,0.09,0.28),mShoe);shoe.position.set(0,0.05,0.03);lg.add(shoe);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.24,0.22,0.60,9),mShirt);torso.position.y=1.10;g.add(torso);
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.075,0.068,0.50,7),mShirt);sl.position.y=-0.25;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.055,6,6),mSkin);hand.position.y=-0.52;ag.add(hand);
      ag.position.set(s*0.28,1.35,0);ag.rotation.z=s*0.14;g.add(ag);arms.push(ag);
    });
    var head=new THREE.Group();head.position.y=1.60;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.195,10,8),mSkin);head.add(skull);
    addEyes(head,0.015,0.17,0.068,0x3b4f66);
    addLips(head,-0.08,0.17,0xbd7e70,1.2);
    // щетина
    var stub=new THREE.Mesh(new THREE.SphereGeometry(0.165,8,6),LM(0x5c4a3c));
    stub.scale.set(1.05,0.65,0.8);stub.position.set(0,-0.12,0.06);head.add(stub);
    var hair=new THREE.Mesh(new THREE.SphereGeometry(0.20,9,7,0,Math.PI*2,0,Math.PI*0.5),LM(0x35271c));
    hair.position.y=0.04;head.add(hair);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  function buildTrump(g){
    var mSkin=LM(0xebb080),mSuit=PM(0xffffff,0x222222,30),mShirt=LM(0xf5f8fc),mTie=LM(0xd91c24),mShoe=PM(0x111214,0x444444,40);
    mSuit.map=navySuitTex;
    var legs=[];
    [-0.125,0.125].forEach(function(x){
      var lg=new THREE.Group();
      var leg=new THREE.Mesh(new THREE.CylinderGeometry(0.095,0.085,0.74,9),mSuit);leg.position.y=0.45;lg.add(leg);
      var shoe=new THREE.Mesh(new THREE.BoxGeometry(0.16,0.09,0.30),mShoe);shoe.position.set(0,0.045,0.04);lg.add(shoe);
      lg.position.set(x,0,0);g.add(lg);legs.push(lg);
    });
    var torso=new THREE.Mesh(new THREE.CylinderGeometry(0.29,0.25,0.64,10),mSuit);torso.position.y=1.10;g.add(torso);
    var shirtV=new THREE.Mesh(new THREE.BoxGeometry(0.18,0.42,0.05),mShirt);shirtV.position.set(0,1.22,0.23);g.add(shirtV);
    var tie=new THREE.Mesh(new THREE.BoxGeometry(0.075,0.44,0.055),mTie);tie.position.set(0,1.16,0.26);g.add(tie);
    var arms=[];
    [-1,1].forEach(function(s){
      var ag=new THREE.Group();
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(0.085,0.078,0.52,8),mSuit);sl.position.y=-0.26;ag.add(sl);
      var hand=new THREE.Mesh(new THREE.SphereGeometry(0.058,6,6),mSkin);hand.position.y=-0.54;ag.add(hand);
      ag.position.set(s*0.32,1.35,0);ag.rotation.z=s*0.15;g.add(ag);arms.push(ag);
    });
    var head=new THREE.Group();head.position.y=1.62;g.add(head);
    var skull=new THREE.Mesh(new THREE.SphereGeometry(0.205,11,9),mSkin);head.add(skull);
    addEyes(head,0.01,0.175,0.072,0x4f79a8);
    addLips(head,-0.085,0.175,0xc97d70,1.15);
    // узнаваемая золотистая укладка
    var mHair=PM(0xf2cc52,0x887733,30);
    var topHair=new THREE.Mesh(new THREE.SphereGeometry(0.215,10,7,0,Math.PI*2,0,Math.PI*0.52),mHair);
    topHair.position.y=0.05;head.add(topHair);
    var swoop=new THREE.Mesh(new THREE.SphereGeometry(0.19,9,7),mHair);
    swoop.scale.set(1.25,0.55,1.05);swoop.position.set(0.03,0.16,0.06);head.add(swoop);
    g.userData.legs=legs;g.userData.arms=arms;
    return g;
  }

  window.CHARS=[
    {id:0,name:'Madk1d',ic:'🎤'},
    {id:1,name:'DORA',ic:'💇‍♀️'},
    {id:2,name:'maybe baby',ic:'🩵'},
    {id:3,name:'Mia Boyka',ic:'🎸'},
    {id:4,name:'Путин',ic:'👔'},
    {id:5,name:'Кадыров',ic:'🧔'},
    {id:6,name:'Макрон',ic:'🎩'},
    {id:7,name:'Зеленский',ic:'🫒'},
    {id:8,name:'Трамп',ic:'💼'}
  ];

  window.createCharacterDetail=function(idx){
    var g=new THREE.Group();
    if(idx===0)buildMadk1d(g);
    else if(idx===1)buildDora(g);
    else if(idx===2)buildMaybeBaby(g);
    else if(idx===3)buildMiaBoyka(g);
    else if(idx===4)buildPutin(g);
    else if(idx===5)buildKadyrov(g);
    else if(idx===6)buildMacron(g);
    else if(idx===7)buildZelensky(g);
    else buildTrump(g);
    g.userData.charId=idx;
    return g;
  };
})();
