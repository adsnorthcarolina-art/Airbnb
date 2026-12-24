// Serves the property photos from auraluxuryproperties.com/img/<name>.jpg
// The originals are the Airbnb listing photos; Cloudflare caches each one for a year.
const PHOTOS = {
  estate: ['1777649964547221080', [
    'd86192c3-63d6-4676-a7d6-685acadcc46b','377b507f-5919-4ffc-a6fd-ebd003400af4','0e19000e-b444-49c0-bc52-6e60d9156287',
    '81d18c74-300d-48d0-898e-96a9baf2e435','fe11dfad-b770-48c0-b8fc-7c0eaf2ab877','9b63877e-95ff-4e44-aa90-8fe109cb084f',
    'a272e9d3-e7d6-4b70-ad05-027a26d12bb5','adf6e55e-c1b5-4c05-963f-e792af50bb8e','28d2f907-0445-40e9-8df0-dfb9e310f923']],
  residence: ['1776981978260884158', [
    'f9290b80-8818-4e35-b203-f79fbd1d1a84','d37d3603-38d6-4721-85b2-eff214d06dbd','62133b56-727d-4916-860e-dd2ab1ff53a1',
    '77553fe2-43e8-4b07-bb72-1b09cd2fddad','104d5a60-8ad1-4ec7-bd8a-1e2b8b120ef9','3606c297-1d6c-4c69-8384-e77614dba99f',
    '3f141b54-7a35-4564-ba59-8d622b181940','c95ac1c6-92cf-4154-a261-92db20f6bc15','2c89229c-2dd3-4d35-9353-b19af97895f5',
    '54e64d0d-c6d5-4149-9df0-6a2239779406']]
};

export async function onRequestGet({ params }) {
  // Names look like aura-estate-charlotte-3.jpg or aura-residence-charlotte-10.jpg
  const m = /^aura-(estate|residence)-charlotte-(\d+)\.jpg$/.exec(params.file || '');
  if (!m) return new Response('Not found', { status: 404 });
  const [listing, files] = PHOTOS[m[1]];
  const f = files[Number(m[2]) - 1];
  if (!f) return new Response('Not found', { status: 404 });
  const src = 'https://a0.muscache.com/im/pictures/hosting/Hosting-' + listing + '/original/' + f + '.jpeg?im_w=1200';
  const res = await fetch(src, { headers: { Accept: 'image/jpeg' }, cf: { cacheEverything: true, cacheTtl: 31536000 } });
  if (!res.ok) return new Response('Not found', { status: 404 });
  return new Response(res.body, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
