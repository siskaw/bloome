// Foto asli dari Unsplash (lisensi Unsplash), dimuat langsung dari CDN mereka.
export const PHOTOS = {
  'blush-whisper': '1523693916903-027d144a2b7d', 'sunny-graduate': '1567696153798-9111f9cd3d0d', 'forever-red': '1623362036080-47d58efb1a55',
  'little-joy': '1577090727079-a854293d7cd6', 'tulip-garden': '1775301331506-f7b0d0b3ac44', 'pure-lily': '1631407779166-86952be9dbd7',
  'cotton-candy': '1644248422980-8e0eb75a1557', 'proud-moment': '1778101410311-6cca527142d6', 'peach-serenade': '1652346107876-58d7354ce9b8',
  'blue-dream': '1626419972503-2029b6529ed4', 'mini-thank-you': '1667010723263-8ad9a8f5f6c6', 'golden-hour': '1543409777-30250849aa3e',
  'lavender-letter': '1522431745718-cd31223a468d', 'grand-celebration': '1623406795110-99f1c4325084',
  'kit-first-bloom': '1782061932586-c8a425a67e3f', 'kit-pipe-tulip': '1786743628223-09f188f5e868', 'kit-pressed': '1759779460052-4d8d91dc7546',
  'gunting-floris': '1523301551780-cd17359a95d0', 'wire-tape': '1660733101195-f688256c8854', 'ribbon-satin': '1777566310347-83461871d27e',
  'dried-mix': '1622658641558-235f26dd270b',
  'vas-luna': '1594644465539-783d6f6bb37d', 'vas-senja': '1643569556871-91ec60671ed7', 'vas-ruffle': '1584280768642-b471c02b218c',
  'bud-bottle': '1505941625782-5f8710bdd9f3', 'keranjang-piknik': '1469317835793-6d02c2392778', 'pot-mochi': '1485955900006-10f4d324d411',
  'lilin-peony': '1745125996161-0607c4d436f7', 'diffuser-jasmine': '1750433101188-8284e112d250', 'dome-rose': '1767986012135-25b7c94201c3',
  'wreath-musim': '1774788156004-24b26e961618', 'frame-herbarium': '1775780307681-3340157a1d26', 'mug-daisy': '1569328212538-26b9d85d3de7',
  'tray-bloom': '1608508644127-ba99d7732fee',
  'hampers-sunday': '1769286145156-70a40fff80ec', 'hampers-thanks': '1602485178449-dc33cff9654b', 'box-window': '1646182504823-a02b768e28b5',
  'paper-dreamy': '1606328252399-393f9bb6cad4', 'floral-foam': '1780599894862-de1f8f9bfa3d', 'hatbox-rose': '1617118601021-4992c028fe5d', 'bag-furoshiki': '1606259458027-54d2a728b6ab',
  'bag-bloom': '1783330627028-eb7f72caf565', 'card-set': '1680183718072-e9b55b649698',
}

const FLOWERS = {
  rose: { red: '1775591649052-bd0778172751', pink: '1531874824027-2a0d33bd6338', white: '1495231916356-a86217efff12', peach: '1548956006-2fe645d616d2' },
  tulip: { pink: '1520763185298-1b434c919102', white: '1762543786966-924b99c753cb', yellow: '1651568773893-284763ed694f', purple: '1589197515037-64a145b254be' },
  lily: { white: '1776372447943-c348355bc7f7', pink: '1695556557825-97adbe470fd6' },
  sunflower: { yellow: '1597848212624-a19eb35e2651' },
  gerbera: { pink: '1531144458460-210746dc0257', orange: '1595886535782-0f757640a574', yellow: '1673604510085-667c239d4416', white: '1618649030392-0a76f1d80c57' },
  carnation: { pink: '1582794543462-0d7922e50cf5', red: '1710158605702-f7a4ac57dc88', white: '1601121786206-43457758361b', peach: '1578090308882-f966188585ea' },
  hydrangea: { blue: '1775836771120-5d060fcb15ed', purple: '1641366638032-557d4a999d80', white: '1593624212435-0d075a890bdb' },
}
export const flowerPhoto = (type, color) => FLOWERS[type]?.[color]
export const WRAP_PHOTOS = {
  kraft: '1615799998586-54a1591888bc', 'korean-blush': '1627051882057-2e7ca9a2f96a', 'sage-linen': '1764437835866-73c7d0961c46',
  'ivory-satin': '1606259458027-54d2a728b6ab', 'mauve-velvet': '1626123675132-f8a75dad8454',
}
export const FILLER_PHOTOS = { 'babys-breath': '1608153918613-9c2be8d9f11f', eucalyptus: '1611255550543-b5ecb01dfddc', ribbon: '1719936319720-818fd2d737f9' }
export const EXAMPLES = {
  rose: PHOTOS['blush-whisper'], 'rose-red': PHOTOS['forever-red'], 'rose-white': '1570112008549-e4181988109f', 'rose-peach': PHOTOS['peach-serenade'],
  tulip: PHOTOS['tulip-garden'], 'tulip-pink': '1678213430959-c3b0efe2a9dd', 'tulip-purple': PHOTOS['lavender-letter'], lily: PHOTOS['pure-lily'], sunflower: PHOTOS['golden-hour'],
  gerbera: PHOTOS['little-joy'], carnation: PHOTOS['cotton-candy'], hydrangea: '1775836771120-5d060fcb15ed',
}
export const unsplash = (id, w = 500, ratio = 1.15) => id.startsWith('data:image/') ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${Math.round(w * ratio)}&q=75`
