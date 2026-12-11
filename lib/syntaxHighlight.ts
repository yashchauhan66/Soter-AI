export type TokenType =
  | "keyword"
  | "string"
  | "type"
  | "var"
  | "fn"
  | "prop"
  | "jprop"
  | "num"
  | "flag"
  | "comment"
  | "punct"
  | "plain";

export interface HighlightToken {
  type: TokenType;
  text: string;
}

const CODE_KEYWORDS = new Set([
  // JS / TS
  "import", "type", "from", "export", "default", "const", "let", "var", "function",
  "async", "await", "return", "if", "else", "elif", "switch", "case", "break",
  "continue", "for", "while", "do", "in", "of", "try", "catch", "except", "finally",
  "throw", "raise", "new", "class", "interface", "extends", "implements", "enum",
  "typeof", "instanceof", "as", "is", "satisfies", "readonly", "keyof",
  // Python / Ruby
  "def", "lambda", "with", "yield", "pass", "assert", "del", "global", "nonlocal",
  "and", "or", "not", "None", "True", "False", "end", "puts", "require", "module",
  // Go / Rust / Java / C# / PHP
  "package", "func", "go", "defer", "chan", "select", "range", "struct", "map",
  "fn", "pub", "impl", "use", "mod", "match", "mut", "let", "crate", "where",
  "public", "private", "protected", "static", "final", "void", "using", "namespace",
  "echo", "foreach", "true", "false", "null", "undefined", "nil",
  // SQL
  "SELECT", "FROM", "WHERE", "INSERT", "INTO", "VALUES", "UPDATE", "SET", "DELETE",
  "CREATE", "TABLE", "INDEX", "AND", "OR", "NOT", "NULL", "ORDER", "BY", "LIMIT",
]);

const DECL_KEYWORDS = new Set(["const", "let", "var", "function", "def", "fn", "func"]);

const BUILTIN_VARS = new Set([
  "process", "console", "window", "document", "fetch", "Response", "Request",
  "Headers", "URL", "JSON", "Math", "Object", "Array", "Promise", "Error",
  "Buffer", "env", "os", "sys", "self", "this", "super", "req", "res", "app",
]);

const BASH_COMMANDS = new Set([
  "curl", "npm", "npx", "pnpm", "yarn", "bun", "pip", "pip3", "python", "python3",
  "node", "tsx", "git", "docker", "soterai", "code", "cursor", "windsurf", "kiro",
  "antigravity", "codium", "export", "cd", "echo", "cat", "sudo", "chmod", "mkdir",
  "ls", "rm", "cp", "mv", "uv", "poetry", "go", "cargo", "php", "ruby", "java",
  "dotnet", "mvn", "gradle",
]);

const BASH_SUBCOMMANDS = new Set([
  "install", "add", "run", "exec", "build", "dev", "start", "test", "package",
  "init", "login", "check", "scan", "guard", "GET", "POST", "PUT", "PATCH", "DELETE",
]);

function normalizeLang(lang?: string): string {
  const l = (lang ?? "").trim().toLowerCase();
  if (["ts", "tsx", "typescript", "js", "jsx", "javascript", "mjs", "cjs"].includes(l)) return "cstyle";
  if (["py", "python"].includes(l)) return "python";
  if (["bash", "sh", "shell", "zsh", "env", "dotenv", "terminal"].includes(l)) return "bash";
  if (l === "json" || l === "jsonc") return "json";
  if (["html", "xml", "svg"].includes(l)) return "html";
  if (["yaml", "yml"].includes(l)) return "yaml";
  if (["go", "java", "php", "csharp", "c#", "cs", "ruby", "rb", "rust", "rs", "sql"].includes(l)) return "cstyle";
  return "text";
}

function pushToken(out: HighlightToken[], type: TokenType, text: string) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.type === type) {
    last.text += text;
  } else {
    out.push({ type, text });
  }
}

function splitTokensIntoLines(tokens: HighlightToken[]): HighlightToken[][] {
  const lines: HighlightToken[][] = [[]];
  for (const tok of tokens) {
    if (!tok.text.includes("\n")) {
      pushToken(lines[lines.length - 1], tok.type, tok.text);
      continue;
    }
    const parts = tok.text.split("\n");
    for (let i = 0; i < parts.length; i++) {
      if (parts[i]) pushToken(lines[lines.length - 1], tok.type, parts[i]);
      if (i < parts.length - 1) lines.push([]);
    }
  }
  return lines;
}

function readQuoted(src: string, start: number, quote: string): number {
  let i = start + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\") {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i++;
  }
  return src.length;
}

function tokenizeJson(src: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];

    // Comments (for jsonc)
    if (ch === "/" && src[i + 1] === "/") {
      const end = src.indexOf("\n", i);
      const next = end === -1 ? src.length : end;
      pushToken(out, "comment", src.slice(i, next));
      i = next;
      continue;
    }

    // String (check if followed by optional whitespace + `:` -> key)
    if (ch === '"') {
      const end = readQuoted(src, i, '"');
      let look = end;
      while (look < src.length && (src[look] === " " || src[look] === "\t")) look++;
      const isKey = src[look] === ":";
      pushToken(out, isKey ? "jprop" : "string", src.slice(i, end));
      i = end;
      continue;
    }

    // Numbers
    if (/[0-9-]/.test(ch) && (ch !== "-" || /[0-9]/.test(src[i + 1] ?? ""))) {
      const m = /^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(src.slice(i));
      if (m) {
        pushToken(out, "num", m[0]);
        i += m[0].length;
        continue;
      }
    }

    // Booleans / null
    if (/[a-zA-Z]/.test(ch)) {
      const m = /^[a-zA-Z_][a-zA-Z0-9_]*/.exec(src.slice(i));
      if (m) {
        const word = m[0];
        pushToken(out, word === "true" || word === "false" || word === "null" ? "keyword" : "plain", word);
        i += word.length;
        continue;
      }
    }

    if (/[{}[\]:,]/.test(ch)) {
      pushToken(out, "punct", ch);
      i++;
      continue;
    }

    pushToken(out, "plain", ch);
    i++;
  }
  return out;
}

function tokenizeBash(src: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  const lines = src.split("\n");

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    let i = 0;
    let atCmdStart = true;

    while (i < line.length) {
      const ch = line[i];

      if (ch === " " || ch === "\t") {
        let j = i;
        while (j < line.length && (line[j] === " " || line[j] === "\t")) j++;
        pushToken(out, "plain", line.slice(i, j));
        i = j;
        continue;
      }

      // Comment
      if (ch === "#") {
        pushToken(out, "comment", line.slice(i));
        break;
      }

      // Line continuation
      if (ch === "\\" && i === line.length - 1) {
        pushToken(out, "punct", "\\");
        i++;
        continue;
      }

      // Strings
      if (ch === "'" || ch === '"') {
        const end = readQuoted(line, i, ch);
        pushToken(out, "string", line.slice(i, end));
        i = end;
        atCmdStart = false;
        continue;
      }

      // Env assignment KEY=VALUE at start
      if (atCmdStart) {
        const envMatch = /^([A-Za-z_][A-Za-z0-9_]*)(=)(.*)$/.exec(line.slice(i));
        if (envMatch) {
          pushToken(out, "var", envMatch[1]);
          pushToken(out, "punct", "=");
          const val = envMatch[3];
          const hashIdx = val.indexOf(" #");
          if (hashIdx !== -1) {
            pushToken(out, "string", val.slice(0, hashIdx));
            pushToken(out, "comment", val.slice(hashIdx));
          } else if (val) {
            pushToken(out, "string", val);
          }
          break;
        }
      }

      // Shell variables $VAR / ${VAR}
      if (ch === "$") {
        const vm = /^\$(?:\{[A-Za-z0-9_]+\}|[A-Za-z0-9_]+)/.exec(line.slice(i));
        if (vm) {
          pushToken(out, "var", vm[0]);
          i += vm[0].length;
          atCmdStart = false;
          continue;
        }
      }

      // Pipes / chain operators
      if (ch === "|" || ch === "&" || ch === ";") {
        const pm = /^(?:\|\||&&|[|&;])/.exec(line.slice(i));
        if (pm) {
          pushToken(out, "punct", pm[0]);
          i += pm[0].length;
          atCmdStart = true;
          continue;
        }
      }

      // URL
      if (line.slice(i).startsWith("http://") || line.slice(i).startsWith("https://")) {
        const um = /^https?:\/\/[^\s'"]+/.exec(line.slice(i));
        if (um) {
          pushToken(out, "string", um[0]);
          i += um[0].length;
          atCmdStart = false;
          continue;
        }
      }

      // Word token
      const wm = /^[^\s'"]+/.exec(line.slice(i));
      if (wm) {
        const word = wm[0];
        if (word.startsWith("-")) {
          pushToken(out, "flag", word);
        } else if (atCmdStart && BASH_COMMANDS.has(word)) {
          pushToken(out, "keyword", word);
        } else if (BASH_SUBCOMMANDS.has(word)) {
          pushToken(out, "type", word);
        } else if (/^\d+$/.test(word)) {
          pushToken(out, "num", word);
        } else {
          pushToken(out, "plain", word);
        }
        i += word.length;
        atCmdStart = false;
        continue;
      }

      pushToken(out, "plain", ch);
      i++;
    }

    if (li < lines.length - 1) pushToken(out, "plain", "\n");
  }

  return out;
}

function tokenizeHtml(src: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  while (i < src.length) {
    if (src.startsWith("<!--", i)) {
      const end = src.indexOf("-->", i + 4);
      const next = end === -1 ? src.length : end + 3;
      pushToken(out, "comment", src.slice(i, next));
      i = next;
      continue;
    }

    if (src[i] === "<") {
      const tagMatch = /^<\/?([A-Za-z][A-Za-z0-9-]*)/.exec(src.slice(i));
      if (tagMatch) {
        const prefixLen = tagMatch[0].startsWith("</") ? 2 : 1;
        pushToken(out, "punct", src.slice(i, i + prefixLen));
        pushToken(out, "keyword", tagMatch[1]);
        i += tagMatch[0].length;
        // Scan attributes until `>`
        while (i < src.length && src[i] !== ">") {
          if (src[i] === "/" && src[i + 1] === ">") {
            pushToken(out, "punct", "/>");
            i += 2;
            break;
          }
          if (src[i] === '"' || src[i] === "'") {
            const end = readQuoted(src, i, src[i]);
            pushToken(out, "string", src.slice(i, end));
            i = end;
            continue;
          }
          const attr = /^[A-Za-z_:][A-Za-z0-9_.:-]*/.exec(src.slice(i));
          if (attr) {
            pushToken(out, "type", attr[0]);
            i += attr[0].length;
            continue;
          }
          pushToken(out, src[i] === "=" ? "punct" : "plain", src[i]);
          i++;
        }
        if (i < src.length && src[i] === ">") {
          pushToken(out, "punct", ">");
          i++;
        }
        continue;
      }
    }

    pushToken(out, "plain", src[i]);
    i++;
  }
  return out;
}

function tokenizeYaml(src: string): HighlightToken[] {
  const out: HighlightToken[] = [];
  const lines = src.split("\n");
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const trimmed = line.trimStart();
    const indent = line.slice(0, line.length - trimmed.length);
    if (indent) pushToken(out, "plain", indent);

    if (trimmed.startsWith("#")) {
      pushToken(out, "comment", trimmed);
    } else {
      const kv = /^(-?\s*)([A-Za-z0-9_.-]+)(:\s*)(.*)$/.exec(trimmed);
      if (kv) {
        if (kv[1]) pushToken(out, "punct", kv[1]);
        pushToken(out, "jprop", kv[2]);
        pushToken(out, "punct", kv[3]);
        const val = kv[4];
        if (val === "true" || val === "false" || val === "null") {
          pushToken(out, "keyword", val);
        } else if (/^-?\d+(?:\.\d+)?$/.test(val)) {
          pushToken(out, "num", val);
        } else if (val) {
          pushToken(out, "string", val);
        }
      } else {
        pushToken(out, "plain", trimmed);
      }
    }

    if (li < lines.length - 1) pushToken(out, "plain", "\n");
  }
  return out;
}

function tokenizeCStyleOrPython(src: string, isPython: boolean): HighlightToken[] {
  const out: HighlightToken[] = [];
  let i = 0;
  let prevKeyword = "";

  while (i < src.length) {
    const ch = src[i];

    // Whitespace
    if (ch === " " || ch === "\t" || ch === "\n" || ch === "\r") {
      let j = i;
      while (j < src.length && (src[j] === " " || src[j] === "\t" || src[j] === "\n" || src[j] === "\r")) j++;
      pushToken(out, "plain", src.slice(i, j));
      i = j;
      continue;
    }

    // Comments
    if (!isPython && ch === "/" && src[i + 1] === "/") {
      const end = src.indexOf("\n", i);
      const next = end === -1 ? src.length : end;
      pushToken(out, "comment", src.slice(i, next));
      i = next;
      prevKeyword = "";
      continue;
    }
    if (!isPython && ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      const next = end === -1 ? src.length : end + 2;
      pushToken(out, "comment", src.slice(i, next));
      i = next;
      prevKeyword = "";
      continue;
    }
    if (isPython && ch === "#") {
      const end = src.indexOf("\n", i);
      const next = end === -1 ? src.length : end;
      pushToken(out, "comment", src.slice(i, next));
      i = next;
      prevKeyword = "";
      continue;
    }

    // Python triple-quoted strings
    if (isPython && (src.startsWith('"""', i) || src.startsWith("'''", i))) {
      const delim = src.slice(i, i + 3);
      const end = src.indexOf(delim, i + 3);
      const next = end === -1 ? src.length : end + 3;
      pushToken(out, "string", src.slice(i, next));
      i = next;
      prevKeyword = "";
      continue;
    }

    // Python f-string / r-string prefix
    if (isPython && (ch === "f" || ch === "r" || ch === "b") && (src[i + 1] === '"' || src[i + 1] === "'")) {
      const end = readQuoted(src, i + 1, src[i + 1]);
      pushToken(out, "string", src.slice(i, end));
      i = end;
      prevKeyword = "";
      continue;
    }

    // Strings
    if (ch === '"' || ch === "'" || ch === "`") {
      const end = readQuoted(src, i, ch);
      // In JS/TS object literal, quoted key before `:`
      let look = end;
      while (look < src.length && (src[look] === " " || src[look] === "\t")) look++;
      const isObjKey = src[look] === ":" && (src[i - 1] !== ":");
      pushToken(out, isObjKey ? "string" : "string", src.slice(i, end));
      i = end;
      prevKeyword = "";
      continue;
    }

    // PHP $var
    if (ch === "$") {
      const vm = /^\$[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      if (vm) {
        pushToken(out, "var", vm[0]);
        i += vm[0].length;
        prevKeyword = "";
        continue;
      }
    }

    // Decorators / Attributes @name
    if (ch === "@") {
      const dm = /^@[A-Za-z_][A-Za-z0-9_.]*/.exec(src.slice(i));
      if (dm) {
        pushToken(out, "type", dm[0]);
        i += dm[0].length;
        prevKeyword = "";
        continue;
      }
    }

    // Numbers (hex / int / float)
    if (/[0-9]/.test(ch)) {
      const nm = /^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
      if (nm) {
        pushToken(out, "num", nm[0]);
        i += nm[0].length;
        prevKeyword = "";
        continue;
      }
    }

    // Identifiers & Keywords
    if (/[A-Za-z_]/.test(ch)) {
      const im = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      if (im) {
        const word = im[0];
        let look = i + word.length;
        while (look < src.length && (src[look] === " " || src[look] === "\t")) look++;
        const nextChar = src[look];

        if (CODE_KEYWORDS.has(word)) {
          pushToken(out, "keyword", word);
          prevKeyword = word;
        } else if (DECL_KEYWORDS.has(prevKeyword)) {
          pushToken(out, "var", word);
          prevKeyword = "";
        } else if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && word.length > 1) {
          pushToken(out, /^[A-Z0-9_]+$/.test(word) ? "num" : "type", word);
          prevKeyword = "";
        } else if (nextChar === "(") {
          pushToken(out, "fn", word);
          prevKeyword = "";
        } else if (nextChar === ":" && src[look + 1] !== ":") {
          pushToken(out, "prop", word);
          prevKeyword = "";
        } else if (BUILTIN_VARS.has(word)) {
          pushToken(out, "var", word);
          prevKeyword = "";
        } else {
          pushToken(out, "plain", word);
          prevKeyword = "";
        }

        i += word.length;
        continue;
      }
    }

    // Multi-char operators & punctuation
    const op = /^(?:=>|->|===|!==|==|!=|<=|>=|&&|\|\||\.\.\.|::|[{}()[\].,:;?+\-*/%<>!=&|^~])/.exec(src.slice(i));
    if (op) {
      pushToken(out, "punct", op[0]);
      i += op[0].length;
      if (op[0] !== ",") prevKeyword = "";
      continue;
    }

    pushToken(out, "plain", ch);
    i++;
    prevKeyword = "";
  }

  return out;
}

export function tokenizeCode(code: string, language?: string): HighlightToken[][] {
  const family = normalizeLang(language);
  let tokens: HighlightToken[];

  switch (family) {
    case "json":
      tokens = tokenizeJson(code);
      break;
    case "bash":
      tokens = tokenizeBash(code);
      break;
    case "html":
      tokens = tokenizeHtml(code);
      break;
    case "yaml":
      tokens = tokenizeYaml(code);
      break;
    case "python":
      tokens = tokenizeCStyleOrPython(code, true);
      break;
    case "cstyle":
      tokens = tokenizeCStyleOrPython(code, false);
      break;
    default:
      tokens = [{ type: "plain", text: code }];
      break;
  }

  const lines = splitTokensIntoLines(tokens);
  if (lines.length > 1 && lines[lines.length - 1].length === 0) {
    lines.pop();
  }
  return lines;
}
