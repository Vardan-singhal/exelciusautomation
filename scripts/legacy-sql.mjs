export function sqlParse(s) {
  const tables = {};
  const re = /INSERT INTO `([^`]+)` \(([^;]+?)\) VALUES\s*/g;
  let m;
  while ((m = re.exec(s))) {
    const cols = [...m[2].matchAll(/`([^`]+)`/g)].map((x) => x[1]);
    let i = re.lastIndex,
      quoted = false,
      token = "",
      row = [],
      rows = [];
    for (; i < s.length; i++) {
      let c = s[i];
      if (quoted) {
        if (c === "\\") {
          const n = s[++i];
          token += { n: "\n", r: "\r", t: "\t", 0: "\0" }[n] ?? n;
        } else if (c === "'") quoted = false;
        else token += c;
      } else if (c === "'") quoted = true;
      else if (c === "(") {
        row = [];
        token = "";
      } else if (c === "," || c === ")") {
        row.push(token.trim() === "NULL" ? null : token.trim());
        token = "";
        if (c === ")") {
          rows.push(Object.fromEntries(cols.map((k, j) => [k, row[j]])));
          row = [];
        }
      } else if (c === ";") break;
      else token += c;
    }
    re.lastIndex = i + 1;
    (tables[m[1]] ??= []).push(...rows);
  }
  return tables;
}
