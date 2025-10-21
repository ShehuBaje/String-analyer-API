function parseNaturalQuery(raw) {
  if (!raw || typeof raw !== 'string') return null;
  const q = decodeURIComponent(raw).toLowerCase();
  const parsed = {};

  if (/\bsingle word\b/.test(q) || /\bone word\b/.test(q) || /\b1 word\b/.test(q)) {
    parsed.word_count = 1;
  }

  if (/\bpalindrom/.test(q) || /\bpalindrome\b/.test(q)) {
    parsed.is_palindrome = true;
  }

  let m = q.match(/longer than (\d+)/);
  if (m) {
    const n = parseInt(m[1], 10);
    if (!Number.isNaN(n)) parsed.min_length = n + 1;
  }

  m = q.match(/longer than (\d+)\s*characters/);
  if (m) {
    const n = parseInt(m[1], 10);
    if (!Number.isNaN(n)) parsed.min_length = n + 1;
  }

  if (/\bfirst vowel\b/.test(q)) parsed.contains_character = 'a';

  m = q.match(/containing (?:the )?letter ['"]?([a-z0-9])['"]?/);
  if (!m) m = q.match(/containing ['"]?([a-z0-9])['"]?/);
  if (!m) m = q.match(/contain(?:s|ing)? ['"]?([a-z0-9])['"]?/);
  if (m) parsed.contains_character = m[1];

  if (Object.keys(parsed).length === 0) return null;
  return parsed;
}

module.exports = { parseNaturalQuery };