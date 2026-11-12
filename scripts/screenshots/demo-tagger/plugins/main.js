// 撮影用タガー: フォルダ名から写真向けのタグを返す（推論はしない）
var TAGGER_ID = 'demo';
var BY_FOLDER = {
  Animals: [['no_humans', 0.98], ['animal', 0.97], ['squirrel', 0.94], ['outdoors', 0.91], ['grass', 0.88], ['animal_focus', 0.86], ['realistic', 0.84], ['day', 0.79], ['blurry_background', 0.72], ['looking_at_viewer', 0.63], ['holding', 0.57], ['sunlight', 0.49], ['depth_of_field', 0.44], ['nature', 0.41], ['photo_(medium)', 0.38], ['acorn', 0.31], ['closed_mouth', 0.27]],
  Food: [['food', 0.99], ['no_humans', 0.97], ['food_focus', 0.95], ['plate', 0.93], ['realistic', 0.9], ['still_life', 0.86], ['table', 0.84], ['dessert', 0.81], ['from_above', 0.77], ['fruit', 0.69], ['bowl', 0.63], ['strawberry', 0.58], ['cake', 0.52], ['indoors', 0.47], ['pastry', 0.42], ['flower', 0.36], ['spoon', 0.3]],
  City: [['no_humans', 0.96], ['scenery', 0.95], ['city', 0.94], ['building', 0.93], ['outdoors', 0.92], ['night', 0.9], ['realistic', 0.88], ['cityscape', 0.86], ['road', 0.8], ['street', 0.77], ['city_lights', 0.73], ['neon_lights', 0.66], ['rain', 0.58], ['reflection', 0.55], ['sign', 0.47], ['car', 0.41], ['skyscraper', 0.36], ['power_lines', 0.29]],
  People: [['1girl', 0.98], ['solo', 0.97], ['realistic', 0.95], ['looking_at_viewer', 0.9], ['long_hair', 0.88], ['photo_(medium)', 0.86], ['upper_body', 0.82], ['brown_hair', 0.78], ['portrait', 0.75], ['smile', 0.7], ['blurry_background', 0.66], ['shirt', 0.6], ['outdoors', 0.52], ['lips', 0.45], ['earrings', 0.38], ['jewelry', 0.33]],
};
var DEFAULT = [['no_humans', 0.95], ['scenery', 0.94], ['outdoors', 0.93], ['realistic', 0.9], ['sky', 0.86], ['cloud', 0.8], ['nature', 0.77], ['landscape', 0.74], ['day', 0.7], ['tree', 0.63], ['mountain', 0.55], ['water', 0.46], ['sunlight', 0.4], ['blue_sky', 0.35], ['horizon', 0.3]];
var RATING = [['general', 0.93], ['sensitive', 0.06], ['questionable', 0.01], ['explicit', 0.0]];
var MODELS = [
  { id: 'wd-vit-tagger-v3', label: 'WD ViT Tagger v3', downloaded: true },
  { id: 'wd-swinv2-tagger-v3', label: 'WD SwinV2 Tagger v3', downloaded: true },
  { id: 'wd-convnext-tagger-v3', label: 'WD ConvNeXt Tagger v3', downloaded: true },
  { id: 'wd-eva02-large-tagger-v3', label: 'WD EVA02 Large Tagger v3', downloaded: false },
];
function vocabFor(p) {
  var s = String(p || '').split(String.fromCharCode(92)).join('/');
  for (var k in BY_FOLDER) { if (s.indexOf('/' + k + '/') >= 0) return BY_FOLDER[k]; }
  return DEFAULT;
}
app.ext.provide('tagger:' + TAGGER_ID + '.info', function () {
  return { id: TAGGER_ID, label: 'WD Tagger v3', ready: true, models: MODELS, defaultThresholds: { general: 0.35, character: 0.85 } };
});
app.ext.provide('tagger:' + TAGGER_ID + '.tag', function (params) {
  params = params || {};
  var th = params.thresholds || {};
  var general = typeof th.general === 'number' ? th.general : 0.35;
  var tags = [];
  vocabFor(params.imagePath).forEach(function (v) { if (v[1] >= general) tags.push({ name: v[0], confidence: v[1], category: 'general' }); });
  RATING.forEach(function (v) { tags.push({ name: v[0], confidence: v[1], category: 'rating' }); });
  return { tags: tags, caption: '', model: params.model || 'wd-vit-tagger-v3' };
});
