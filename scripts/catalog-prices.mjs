// 카탈로그 금액 보관함. 이 파일은 올릴 폴더(dist)에 복사되지 않는다.
// 금액을 보이려면 아래 한 줄을 true로 바꾸고 다시 모은다(assemble-site.mjs).
export const SHOW_PRICES = false;

// 카탈로그 HTML에는 금액이 없는 글만 적혀 있다. true일 때만 dist의 사본을 아래 값으로 바꾼다.
const PRICES = {
  aiOffice: ['₩5,050,000', '당사 기준 구성 예시'],
  aiFactory: ['₩5,050,000', '당사 기준 구성 예시 · 시공·연동비 별도'],
  nasOffice: ['₩1,610,000', '다나와 확인값 · 2026-08-01'],
  nas: ['₩1,610,000', 'DS923+ 16TB 판매 참고가 · 2026-08-01'],
  st: ['₩129,000', 'SmartThings Station 공식 판매가 · 2026-08-01'],
  stay10: ['₩10,190,000', '2026-07-31 기준 예시 · 공급 견적 전 확정 아님'],
  plc: ['₩167,160', '판매처 확인값 · 2026-08-01'],
};
const CHECKED = '2026-08-01';
const NAS_LINK = ['https://m.danawa.com/product/product.html?code=18371072', 'DS923+ 16TB 판매 참고가'];
const SOURCES = {
  'catalog-office.html': NAS_LINK,
  'catalog-hospitality.html': NAS_LINK,
  'catalog-home.html': null,
  'catalog-manufacturing.html': ['https://hankook3801.com/category/ls-electric/45/?page=5', 'LS ELECTRIC XBC-DR14E 판매 참고가'],
};
// [금액이 없을 때 글, 금액이 있을 때 글]
const WORDS = [
  ['<h2>기준 구성과 견적 기준</h2>', '<h2>기준 구성과 예시 비용</h2>'],
  [
    '비용은 제품 공급가, 현장 배선·설비 연동, 설치·보증·운영 범위에 따라 달라지며 현장 진단과 공급 견적 후 확정합니다.',
    '표기 비용은 확인일 기준의 참고값입니다. 제품 공급가, 현장 배선·설비 연동, 설치·보증·운영 범위, 세금과 수량에 따라 달라지며 최종 금액은 현장 진단과 공급 견적 후 확정합니다.',
  ],
  ['<h2>참고 자료</h2>', '<h2>확인 근거</h2>'],
];
// 첫 페이지 비용 FAQ(화면 글과 검색용 글). 금액을 보이면 "일률 가격을 제시하지 않는다"와 어긋나므로 함께 바꾼다.
const FAQ = [
  '일률 가격이나 개선 효과를 사전에 제시하지 않습니다.',
  '카탈로그의 금액은 확인일 기준 참고값이며, 최종 금액은 견적으로 확정하고 개선 효과는 사전에 약속하지 않습니다.',
];

function swap(html, from, to, count, name) {
  const found = html.split(from).length - 1;
  if (found !== count) throw new Error(`[catalog-prices] ${name}: "${from.slice(0, 30)}"가 ${found}곳(${count}곳이어야 함)`);
  return html.split(from).join(to);
}

export function withPrices(name, html) {
  if (!SHOW_PRICES) return html;
  if (name === 'index.html') return swap(html, FAQ[0], FAQ[1], 2, name);
  if (!(name in SOURCES)) return html;
  for (const [off, on] of WORDS) html = swap(html, off, on, 1, name);
  html = html.replace(/(<div class="price") data-price="(\w+)">(<span class="price-label">[^<]*<\/span>)?<strong>[^<]*<\/strong><small>[^<]*<\/small>/g, (all, head, key, label = '') => {
    if (!PRICES[key]) throw new Error(`[catalog-prices] ${name}: 금액 이름 ${key} 없음`);
    return `${head}>${label}<strong>${PRICES[key][0]}</strong><small>${PRICES[key][1]}</small>`;
  });
  const link = SOURCES[name];
  const extra = link ? `<li><a href="${link[0]}" target="_blank" rel="noopener">${link[1]}</a></li>\n` : '';
  const end = html.includes('</ul>\r\n</div><!-- /source -->') ? '</ul>\r\n</div><!-- /source -->' : '</ul>\n</div><!-- /source -->';
  return swap(html, end, `${extra}</ul>\n<p class="checked">비용 기준 확인일: ${CHECKED}</p>\n</div><!-- /source -->`, 1, name);
}

// 숨긴 상태에서 올릴 글 안에 금액이 남았으면 그 금액을 돌려준다.
export function leakedPrice(text) {
  if (SHOW_PRICES) return undefined;
  const plain = text.replace(/[,\s]/g, '');
  return Object.values(PRICES).map(([price]) => price.replace(/[₩,]/g, '')).find((digits) => new RegExp(`(?<!\\d)${digits}(?!\\d)`).test(plain));
}
