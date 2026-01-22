import React, { useState } from "react";
import ASTTree from "./components/AstTree";

function App() {
  const [code, setCode] = useState(
    "function add(a, b) {\n  return a + b;\n}"
  );
  const [ast, setAst] = useState(null);
  const [highlightPath, setHighlightPath] = useState([]);

  const generateAST = async () => {
    const res = await fetch("http://localhost:3000/ast", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code,
        errorLine: 5
      })
    });

    const data = await res.json();
    setAst(data.ast);
    setHighlightPath(data.highlightPath || []);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">

        <h1 className="text-3xl font-bold text-blue-400">
          AST Visualizer
        </h1>

        <textarea
          className="w-full bg-slate-800 font-mono text-green-300 p-4 rounded-lg border border-slate-700"
          rows={6}
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />

        <button
          onClick={generateAST}
          className="px-5 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg font-semibold"
        >
          Generate AST
        </button>

        <div className="h-[750px] bg-slate-800 rounded-xl p-4">
          <ASTTree ast={ast} highlightPath={highlightPath} />
        </div>

      </div>
    </div>
  );
}

export default App;
