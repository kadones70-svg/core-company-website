// 위 메뉴 여닫기: 첫 페이지와 카탈로그가 함께 쓴다.
(function(){
  var header=document.getElementById('siteHeader'),button=header&&header.querySelector('.menu');
  if(!button)return;
  function set(open){
    header.classList.toggle('open',open);
    button.setAttribute('aria-expanded',String(open));
    button.setAttribute('aria-label',open?'메뉴 닫기':'메뉴 열기');
    button.textContent=open?'×':'☰';
  }
  button.addEventListener('click',function(){set(!header.classList.contains('open'))});
  header.querySelectorAll('.navlinks a').forEach(function(a){a.addEventListener('click',function(){set(false)})});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&header.classList.contains('open')){set(false);button.focus()}});
})();
