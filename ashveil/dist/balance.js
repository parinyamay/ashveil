const Balance=(()=>{
 const player={regen:30,roll:24,invulnerable:.30,parry:14,window:.20,heal:45};
 const heavy=[1,.65,.45];
 // Each weapon lists light damage/cost followed by heavy damage/cost.
 const weapons={sword:[26,18,55,34],spear:[23,17,48,31],hammer:[36,27,76,47],twins:[16,11,36,23]};
 // Base health and damage before biome or Trial scaling.
 const foes={guard:[55,15],hound:[32,12],brute:[110,26],mage:[45,17],archer:[42,15],
  knight:[85,19],cultist:[60,14],warden:[135,27],wraith:[48,16],acolyte:[65,12],keeper:[3600,25],boss:[380,23]};
 const story={ramparts:[1,1],woods:[1.1,1.05],gaol:[1.1,1.05],cloister:[1.2,1.1]};
 const trial={hp:1.28,damage:.95,veyr:900};
 const stop={twins:.025,spear:.035,sword:.045,hammer:.060,heavy:.070,finisher:.090,parry:.080,critical:.110};
 function scale(e,biome,isTrial=false){
  const [hp,dmg]=isTrial?[trial.hp,trial.damage]:story[biome]||[1,1];
  const [life,power]=foes[e.kind];
  e.hp=e.maxHp=e.kind==='boss'?trial.veyr:Math.round(life*hp*(e.elite?(e.kind==='warden'?1.65:1.35):1));
  e.damage=Math.round(power*dmg*(e.elite?1.1:1));
 }
 return {player,heavy,weapons,foes,stop,scale,trial};
})();
if(typeof module!=='undefined')module.exports=Balance;
