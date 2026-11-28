'use strict';

// Multiple sources can describe the same person with different date precision.
window.reviewedPeople = function reviewedPeople() {
  const known = new Set();
  const result = [];
  const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  for (const name of Object.keys(window)) {
    if (!name.endsWith('Breakthroughs')) continue;
    for (const person of window[name]) {
      const birthYear = person.birth.match(/\d{3,4}/)?.[0];
      const keys = ['id:' + person.id, person.qid || person.wikidata];
      if (birthYear) keys.push(normalize(person.en) + '@' + birthYear, normalize(person.name) + '@' + birthYear);
      const duplicate = keys.some(key => key && known.has(key));
      for (const key of keys) if (key) known.add(key);
      if (!duplicate) result.push(person);
    }
  }
  return result;
};
