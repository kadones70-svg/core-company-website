// 카탈로그에 보이는 금액은 모두 이 파일에만 있다.
// 금액을 숨기려면 아래 SHOW_PRICES를 false로 바꾼다. 그러면 HTML에 적힌 "현장 견적", "공급 견적"이 그대로 보인다.
// 숨긴 뒤에도 이 파일은 누구나 열어 볼 수 있으므로, 아주 빼려면 PRICES의 줄도 지운다.
const SHOW_PRICES=true;
const PRICES={
  aiOffice:['₩5,050,000','공식 온프레미스 초기 구성 기준'],
  aiFactory:['₩5,050,000','공식 기준값 · 시공·연동비 별도'],
  nasOffice:['₩1,610,000','다나와 확인값 · 2026-08-01'],
  nas:['₩1,610,000','DS923+ 16TB 판매 참고가 · 2026-08-01'],
  st:['₩129,000','SmartThings Station 공식 판매가 · 2026-08-01'],
  stay10:['₩10,190,000','2026-07-31 기준 예시 · 공급 견적 전 확정 아님'],
  plc:['₩167,160','판매처 확인값 · 2026-08-01']
};
if(SHOW_PRICES){
  document.querySelectorAll('[data-price]').forEach(el=>{
    const p=PRICES[el.dataset.price];
    if(!p)return;
    el.querySelector('strong').textContent=p[0];
    el.querySelector('small').textContent=p[1];
  });
  document.querySelectorAll('[data-price-on]').forEach(el=>{el.hidden=false});
  document.querySelectorAll('[data-price-off]').forEach(el=>{el.hidden=true});
}
