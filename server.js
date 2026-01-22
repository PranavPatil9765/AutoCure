const express = require("express");
const parser = require("@babel/parser");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

app.post("/ast", (req, res) => {
  const { code, errorLine } = req.body;

  if (!code) {
    return res.status(400).json({ error: "Code is required" });
  }

  try {
    const ast = parser.parse(code, {
      sourceType: "module",
      plugins: ["jsx"]
    });

    let highlightPath = [];

    if (typeof errorLine === "number") {
      highlightPath = findPathForLine(ast.program, errorLine);
    }
const simplifiedAst = simplifyAst(ast.program);
    res.json({
  ast: simplifiedAst,
  highlightPath
});

  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * Finds AST path from root to deepest node covering errorLine
 */
function findPathForLine(node, errorLine) {
  if (!node || !node.loc) return null;

  const { start, end } = node.loc;
  if (errorLine < start.line || errorLine > end.line) {
    return null;
  }

  const current = simplifyNode(node);

  for (const key in node) {
    const value = node[key];

    if (Array.isArray(value)) {
      for (const child of value) {
        if (child?.type) {
          const childPath = findPathForLine(child, errorLine);
          if (childPath) {
            return [current, ...childPath];
          }
        }
      }
    } else if (value?.type) {
      const childPath = findPathForLine(value, errorLine);
      if (childPath) {
        return [current, ...childPath];
      }
    }
  }

  return [current];
}

function simplifyNode(node) {
  const result = {
    type: node.type,
    loc: node.loc
  };

  if (node.id?.name) result.name = node.id.name;
  if (node.key?.name) result.name = node.key.name;

  return result;
}

function simplifyAst(node) {
  if (!node || typeof node !== "object") return null;

  const result = {
    type: node.type,
    loc: node.loc
  };

  if (node.id?.name) result.name = node.id.name;
  if (node.key?.name) result.name = node.key.name;

  const children = [];

  for (const key in node) {
    const value = node[key];

    if (Array.isArray(value)) {
      value.forEach(v => {
        if (v?.type) {
          const child = simplifyAst(v);
          if (child) children.push(child);
        }
      });
    } else if (value?.type) {
      const child = simplifyAst(value);
      if (child) children.push(child);
    }
  }

  if (children.length) result.children = children;

  return result;
}


app.listen(3000, () => {
  console.log("AST server running on port 3000");
});
