// 军团档案校验与视觉流派：同名 JSON 字段合法，正文按军团志模板。校验函数不读盘，CLI 在 check-corps.mjs。
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const ZONE_KEYS = ['high', 'low', 'null', 'wh', 'pochven'];
const https = value => /^https:\/\//.test(value ?? '');

// 只控制军团页公司卡的配色与轮廓；目录卡片按区域呈现，不看流派。
export const CORP_STYLES = ['tycoon', 'warlord', 'syndicate', 'neon', 'dynasty', 'phantom', 'forge', 'abyss', 'academy', 'corsair', 'nebula'];

export function validateCorpArchive(archive, slug) {
  const errors = [];
  const fail = message => errors.push(`${slug}：${message}`);
  const { corp, esi, zkb, recruitment, pilots } = archive ?? {};
  if (!Number.isInteger(corp?.id)) fail('corp.id 必须是军团 ID');
  if (!corp?.cn_name) fail('缺 corp.cn_name');
  if (!corp?.epithet) fail('缺 corp.epithet');
  else if (/[！!]/.test(corp.epithet)) fail('corp.epithet 不用感叹号');
  if (!CORP_STYLES.includes(corp?.style)) fail(`corp.style 只能是 ${CORP_STYLES.join('、')}`);
  if (corp?.ratings !== undefined) fail('corp.ratings（武德、含神量、声望）已取消，删掉该字段；月度活跃由 corps:monthly 统计');
  if (corp?.zones?.some(zone => !ZONE_KEYS.includes(zone))) fail(`corp.zones 只能是 ${ZONE_KEYS.join('、')}`);
  if (corp?.recruitment_closed !== undefined && typeof corp.recruitment_closed !== 'boolean') fail('corp.recruitment_closed 必须是布尔值');
  if (!esi?.name || !esi?.ticker) fail('缺 ESI 快照，先运行 corp-snapshot');
  if (!DATE.test(esi?.as_of ?? '')) fail('esi.as_of 必须是 YYYY-MM-DD');
  if (!DATE.test(zkb?.as_of ?? '')) fail('zkb.as_of 必须是 YYYY-MM-DD');
  if (!/^(\d{4}-\d{2})?$/.test(zkb?.last_active ?? 'x')) fail('zkb.last_active 必须是 YYYY-MM 或空');
  if (recruitment) {
    if (!DATE.test(recruitment.last_seen ?? '')) fail('recruitment.last_seen 必须是 YYYY-MM-DD');
    if (!https(recruitment.source)) fail('recruitment.source 必须是 https 链接');
    if (recruitment.qq !== undefined && !/^[1-9]\d{5,10}$/.test(recruitment.qq)) fail('recruitment.qq 必须是群号字符串');
  }
  if (pilots && (!Number.isInteger(pilots.year) || !Number.isInteger(pilots.peak))) fail('pilots 只由 corps:pilots 写入');
  return errors;
}

export function validateCorpBody(raw, slug) {
  const errors = [];
  if (/^:::\s*(?:红料|黑料|评)/m.test(raw)) errors.push(`${slug}：军团志不用列传的料块和朱批，见 docs/corp-template.md`);
  if (!raw.trim()) errors.push(`${slug}：正文不能为空`);
  return errors;
}
