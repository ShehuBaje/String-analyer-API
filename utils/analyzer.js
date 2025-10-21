const crypto = require('crypto');

function sha256(input) {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

function isPalindrome(str) {
  if (typeof str !== 'string') return false;
  const normalized = str.toLowerCase();
  const reversed = normalized.split('').reverse().join('');
  return normalized === reversed;
}

function uniqueCharactersCount(str) {
  if (typeof str !== 'string') return 0;
  const set = new Set(str.split(''));
  return set.size;
}

function wordCount(str) {
  if (typeof str !== 'string') return 0;
  if (!str.trim()) return 0;
  return str.trim().split(/\s+/).length;
}

function characterFrequencyMap(str) {
  const map = {};
  for (const ch of str) {
    map[ch] = (map[ch] || 0) + 1;
  }
  return map;
}

function computeProperties(str) {
  const hash = sha256(str);
  return {
    length: str.length,
    is_palindrome: isPalindrome(str),
    unique_characters: uniqueCharactersCount(str),
    word_count: wordCount(str),
    sha256_hash: hash,
    character_frequency_map: characterFrequencyMap(str)
  };
}

module.exports = { computeProperties, sha256 };