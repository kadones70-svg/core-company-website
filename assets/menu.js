// 위 메뉴 여닫기, 900px 이하 하단 고정 단추 띠, 카탈로그 공간 선택 전달: 첫 페이지와 카탈로그가 함께 쓴다.
(function(){
  var header=document.getElementById('siteHeader'),button=header&&header.querySelector('.menu');
  var bar=document.querySelector('.mobile-cta-bar');
  var hideTargets=[];
  var hiddenByTarget=false;

  function syncBar(){
    if(!bar)return;
    var menuOpen=!!(header&&header.classList.contains('open'));
    bar.classList.toggle('is-hidden',hiddenByTarget||menuOpen);
  }

  if(button){
    function set(open){
      header.classList.toggle('open',open);
      button.setAttribute('aria-expanded',String(open));
      button.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
      button.textContent=open?'× 닫기':'☰ 메뉴';
      syncBar();
    }
    set(header.classList.contains('open'));
    button.addEventListener('click',function(){set(!header.classList.contains('open'))});
    header.querySelectorAll('.navlinks a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&header.classList.contains('open')){set(false);button.focus()}});
  }

  // 900px 이하 화면 아래 고정 단추 띠: 첫 화면 단추·문의 절·하단 CTA·바닥이 보일 때는 숨긴다.
  if(bar){
    document.body.classList.add('has-mobile-cta');
    hideTargets=[].slice.call(document.querySelectorAll('.hero .btn, #contact, .cta, .notfound .actions, footer'));
    if(hideTargets.length&&'IntersectionObserver' in window){
      var visible=new Set();
      var io=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if(entry.isIntersecting)visible.add(entry.target);
          else visible.delete(entry.target);
        });
        hiddenByTarget=visible.size>0;
        syncBar();
      },{threshold:0});
      hideTargets.forEach(function(el){io.observe(el)});
    }
  }

  // 카탈로그에서 /?area=manufacturing#contact 등으로 넘어오면 문의 양식의 "우선 검토할 공간"을 미리 고른다.
  var areaSelect=document.querySelector('select[name="area"]');
  if(areaSelect&&window.URLSearchParams){
    var areaParam=new URLSearchParams(window.location.search).get('area');
    var areaMap={
      manufacturing:'제조 현장',
      office:'스마트 오피스',
      hospitality:'숙박·민박',
      home:'주거',
      farm:'스마트팜'
    };
    if(areaParam){
      var label=areaMap[areaParam]||areaParam;
      for(var i=0;i<areaSelect.options.length;i++){
        var opt=areaSelect.options[i];
        if(opt.value===areaParam||opt.value===label||opt.textContent.trim()===label){
          areaSelect.selectedIndex=i;
          break;
        }
      }
    }
  }
})();
