import { getCollection, type CollectionEntry } from 'astro:content';

export type PostEntry = CollectionEntry<'posts'>;

export function getPostSlug(post: PostEntry) {
  return post.id.replace(/\\/g, '/').replace(/\.md$/i, '').split('/').pop() ?? post.id;
}

export function isVisiblePost(post: PostEntry) {
  const includeSamples = process.env.INCLUDE_SAMPLES === 'true';
  return !post.data.draft && (!post.data.sample || includeSamples);
}

export async function getVisiblePosts() {
  const posts = await getCollection('posts', isVisiblePost);
  return posts.sort((a, b) => {
    const aDate = new Date(a.data.publishedAt).getTime();
    const bDate = new Date(b.data.publishedAt).getTime();
    return bDate - aDate || a.data.title.localeCompare(b.data.title, 'ko');
  });
}

/** 검수 칸이 "검토 대기"인 글. 이런 글은 검수를 마친 것처럼 읽히는 말을 보이지 않는다. */
export function isReviewPending(post: PostEntry) {
  return post.data.reviewer.includes('검토 대기');
}

/** 손님에게는 날짜만 보인다. 글 파일의 변경 내용은 작업 기록이라 내보내지 않고, 같은 날은 한 줄로 묶는다. */
export function revisionRows(post: PostEntry) {
  const rows = new Map<string, string>();
  for (const item of post.data.changeLog) {
    const date = isoDate(item.date);
    if (!rows.has(date)) rows.set(date, isReviewPending(post) ? '검토 대기' : item.reviewer);
  }
  return [...rows].map(([date, review]) => ({ date, review }));
}

export function readingMinutes(post: PostEntry) {
  const plain = (post.body ?? '').replace(/```[\s\S]*?```/g, ' ').replace(/[#>*_`\-|]/g, ' ');
  const characters = plain.replace(/\s/g, '').length;
  return Math.max(1, Math.ceil(characters / 500));
}

export function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(new Date(value));
}

export function isoDate(value: Date | string) {
  return new Date(value).toISOString().slice(0, 10);
}
